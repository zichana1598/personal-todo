import { articleUrl, type Article, type NewsProvider } from "./model";

export type Fetcher = typeof fetch;

async function json(fetcher: Fetcher, url: string): Promise<unknown> {
  const response = await fetcher(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("News request failed.");
  return response.json();
}

function object(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

function makeArticle(providerId: string, externalId: unknown, title: unknown, link: unknown, time: number): Article | undefined {
  const url = articleUrl(link);
  if (!url || typeof title !== "string" || !title.trim()
    || typeof externalId !== "string" || !externalId.trim() || externalId.length > 256) return;
  return {
    providerId, externalId, title: Array.from(title.trim()).slice(0, 300).join(""), url,
    ...(Number.isSafeInteger(time) && time > 0 && time < Date.UTC(10000, 0, 1) && { publishedAt: time }),
  };
}

const hnBase = "https://hacker-news.firebaseio.com/v0";

export function hackerNewsProvider(fetcher: Fetcher = fetch): NewsProvider {
  return {
    id: "hacker-news",
    name: "Hacker News",
    feeds: [{ id: "top", label: "Top" }, { id: "new", label: "New" }],
    async load(feedId) {
      if (feedId !== "top" && feedId !== "new") throw new Error("Unknown Hacker News feed.");
      const payload = await json(fetcher, `${hnBase}/${feedId}stories.json`);
      if (!Array.isArray(payload) || !payload.every((id) => Number.isSafeInteger(id) && id > 0)) {
        throw new Error("Invalid Hacker News feed.");
      }
      const ids = [...new Set(payload as number[])].slice(0, 18);
      const articles: Article[] = [];
      let failures = 0;
      // Bound concurrency without reordering the provider's ranking.
      for (let offset = 0; offset < ids.length; offset += 4) {
        const batch = await Promise.allSettled(ids.slice(offset, offset + 4).map(async (id) => {
          const item = object(await json(fetcher, `${hnBase}/item/${id}.json`));
          if (!item || item.id !== id || typeof item.type !== "string") throw new Error("Invalid Hacker News item.");
          if (item.type !== "story" || item.dead || item.deleted || !item.url) return;
          return makeArticle("hacker-news", String(id), item.title, item.url,
            typeof item.time === "number" ? item.time * 1000 : NaN);
        }));
        for (const result of batch) {
          if (result.status === "rejected") failures++;
          else if (result.value) articles.push(result.value);
        }
      }
      if (failures && !articles.length) throw new Error("Could not load Hacker News articles.");
      return { articles, partial: failures > 0 };
    },
  };
}

export function geekNewsProvider(fetcher: Fetcher = fetch): NewsProvider {
  return {
    id: "geeknews",
    name: "GeekNews",
    feeds: [{ id: "latest", label: "Latest" }],
    async load(feedId) {
      if (feedId !== "latest") throw new Error("Unknown GeekNews feed.");
      const payload = await json(fetcher, "/api/news/geeknews");
      if (!Array.isArray(payload)) throw new Error("Invalid GeekNews feed.");
      const articles = new Map<string, Article>();
      let failures = 0;
      for (const value of payload) {
        const entry = object(value);
        const link = articleUrl(entry?.link);
        const topic = link && new URL(link);
        const id = topic && topic.origin === "https://news.hada.io" && topic.pathname === "/topic"
          ? topic.searchParams.get("id") : null;
        const article = id && /^\d+$/.test(id)
          ? makeArticle("geeknews", id, entry?.title, link,
            typeof entry?.publishedAt === "string" ? Date.parse(entry.publishedAt) : NaN)
          : undefined;
        if (article) articles.set(article.externalId, article);
        else failures++;
      }
      if (failures && !articles.size) throw new Error("Could not read GeekNews articles.");
      return { articles: [...articles.values()], partial: failures > 0 };
    },
  };
}
