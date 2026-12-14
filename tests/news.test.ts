import { expect, it, vi } from "vitest";
import { cacheNewsProvider } from "../src/features/news/cache";
import { articleUrl, type NewsProvider } from "../src/features/news/model";
import { geekNewsProvider, hackerNewsProvider } from "../src/features/news/providers";
import { fetchGeekNews, parseGeekNews } from "../server/geeknews.mjs";

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status });

it("parses Atom and RSS, decoding titles without returning bodies", () => {
  const atom = '<feed xmlns="http://www.w3.org/2005/Atom"><entry><id>1</id><title>A &amp; B</title>'
    + '<link rel="self" href="https://example.com/feed"/><link href="https://news.hada.io/topic?id=1"/>'
    + '<summary>Do not expose</summary><published>2026-12-14T00:00:00Z</published></entry></feed>';
  expect(parseGeekNews(atom)).toEqual([{
    id: "1", title: "A & B", link: "https://news.hada.io/topic?id=1", publishedAt: "2026-12-14T00:00:00Z",
  }]);
  expect(parseGeekNews('<rss><channel><item><title><![CDATA[Example]]></title><link>https://news.hada.io/topic?id=2</link></item></channel></rss>')[0].title).toBe("Example");
  expect(() => parseGeekNews('<!DOCTYPE rss [<!ENTITY test "text">]><rss/>')).toThrow();
  expect(() => parseGeekNews("<html/>")).toThrow();
});

it("restricts the relay to the documented redirect and rejects HTTP errors and oversized XML", async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(null, {
    status: 302, headers: { Location: "https://feeds.feedburner.com/geeknews-feed" },
  })).mockResolvedValueOnce(new Response("<rss><channel/></rss>"));
  expect(await fetchGeekNews(fetcher)).toEqual([]);
  expect(fetcher.mock.calls.map(([url]) => url)).toEqual([
    "https://news.hada.io/rss/news", "https://feeds.feedburner.com/geeknews-feed",
  ]);
  expect(fetcher.mock.calls[0][1]).toMatchObject({ redirect: "manual", signal: expect.any(AbortSignal) });
  fetcher.mockResolvedValueOnce(new Response(null, { status: 302, headers: { Location: "https://example.com/" } }));
  await expect(fetchGeekNews(fetcher)).rejects.toThrow("Unapproved");
  fetcher.mockResolvedValueOnce(new Response(null, { status: 503 }));
  await expect(fetchGeekNews(fetcher)).rejects.toThrow("upstream");
  fetcher.mockResolvedValueOnce(new Response(" ".repeat(512 * 1024 + 1)));
  await expect(fetchGeekNews(fetcher)).rejects.toThrow("size limit");
});

it("maps GeekNews topic metadata and validates the selected feed", async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(json([
    { id: "untrusted", title: " Topic ", link: "https://news.hada.io/topic?id=42&utm_source=rss#top", publishedAt: "2026-12-14" },
    { title: "Invalid", link: "https://another.example/topic?id=42" },
  ]));
  const provider = geekNewsProvider(fetcher);
  expect(provider.feeds.map(({ id }) => id)).toEqual(["latest"]);
  const result = await provider.load("latest");
  expect(result).toEqual({ partial: true, articles: [{
    providerId: "geeknews", externalId: "42", title: "Topic", url: "https://news.hada.io/topic?id=42",
    publishedAt: Date.parse("2026-12-14"),
  }] });
  await expect(provider.load("top")).rejects.toThrow("Unknown");
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it("keeps Hacker News rank, bounds concurrency and treats individual failures as partial", async () => {
  let active = 0;
  let peak = 0;
  const fetcher = vi.fn<typeof fetch>(async (input) => {
    const url = String(input);
    if (url.endsWith("stories.json")) return json(Array.from({ length: 25 }, (_, i) => i + 1));
    const id = Number(url.match(/item\/(\d+)/)?.[1]);
    peak = Math.max(peak, ++active);
    await new Promise((resolve) => setTimeout(resolve, id % 4));
    active--;
    if (id === 2) return json(null, 503);
    return json({ id, type: "story", title: `Article ${id}`, url: `https://example.com/${id}`, time: 300 });
  });
  const provider = hackerNewsProvider(fetcher);
  expect(provider.feeds.map(({ id }) => id)).toEqual(["top", "new"]);
  const result = await provider.load("new");
  expect(fetcher.mock.calls[0][0]).toMatch(/newstories/);
  expect(fetcher).toHaveBeenCalledTimes(19);
  expect(peak).toBeLessThanOrEqual(4);
  expect(result.partial).toBe(true);
  expect(result.articles.slice(0, 2).map(({ externalId }) => externalId)).toEqual(["1", "3"]);
  expect(result.articles[0]).toMatchObject({ providerId: "hacker-news", publishedAt: 300_000 });
});

it("rejects malformed feeds, full request failures and unsafe URLs", async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(json({ items: [] }))
    .mockRejectedValueOnce(new TypeError("network"));
  await expect(hackerNewsProvider(fetcher).load("top")).rejects.toThrow("Invalid");
  await expect(geekNewsProvider(fetcher).load("latest")).rejects.toThrow("network");
  expect(articleUrl("javascript:alert(1)")).toBeUndefined();
  expect(articleUrl("https://name:pass@example.com/")).toBeUndefined();
  expect(articleUrl("https://example.com/a?q=a%20b&utm_source=feed#section")).toBe("https://example.com/a?q=a%20b");
});

it("decorates each provider and feed separately, coalesces requests, expires and retries", async () => {
  let now = 0;
  const base = { articles: [], partial: false };
  const provider: NewsProvider = {
    id: "fixture", name: "Fixture", feeds: [], load: vi.fn().mockResolvedValue(base),
  };
  const first = cacheNewsProvider(provider, 10, () => now);
  const second = cacheNewsProvider({ ...provider, id: "another" }, 10, () => now);
  const pending = first.load("top");
  expect(first.load("top")).toBe(pending);
  await pending;
  await first.load("top");
  await first.load("new");
  await second.load("top");
  expect(provider.load).toHaveBeenCalledTimes(3);
  now = 10;
  vi.mocked(provider.load).mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({ ...base, partial: true });
  await expect(first.load("top")).rejects.toThrow("offline");
  expect((await first.load("top")).partial).toBe(true);
  expect(await first.load("top")).toEqual(base);
  expect(provider.load).toHaveBeenCalledTimes(6);
});
