import { expect, it, vi } from "vitest";
import { FeedSession } from "../src/features/news/feedSession";
import { cacheNewsProvider } from "../src/features/news/cache";
import type { FeedResult, NewsProvider } from "../src/features/news/model";

const full = { articles: [], partial: false };
const partial = { articles: [], partial: true };

it("dispatches start and retry through idle, loading, failed, partial and complete states", async () => {
  const load = vi.fn<() => Promise<FeedResult>>().mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(partial).mockResolvedValueOnce(full);
  const publish = vi.fn();
  const session = new FeedSession(load, publish);

  expect(session.retry()).toBeUndefined();
  const first = session.start();
  expect(session.start()).toBeUndefined();
  expect(session.retry()).toBeUndefined();
  await first;
  expect(publish).toHaveBeenLastCalledWith({ status: "failed" });
  await session.retry();
  expect(publish).toHaveBeenLastCalledWith({ status: "ready", feed: partial });
  await session.retry();
  expect(publish).toHaveBeenLastCalledWith({ status: "ready", feed: full });
  expect(session.retry()).toBeUndefined();
  expect(load).toHaveBeenCalledTimes(3);
});

it("discards a late result from the feed the user left", async () => {
  let finish!: (feed: FeedResult) => void;
  const publish = vi.fn();
  const old = new FeedSession(() => new Promise((resolve) => { finish = resolve; }), publish);
  const request = old.start();
  old.stop();
  const current = new FeedSession(async () => partial, publish);
  await current.start();
  finish(full);
  await request;

  expect(old.retry()).toBeUndefined();
  expect(publish.mock.calls.map(([listing]) => listing)).toEqual([
    { status: "loading" }, { status: "loading" }, { status: "ready", feed: partial },
  ]);
});

it("can serve a cached feed during outage, then reports failure after expiry", async () => {
  let now = 0;
  const load = vi.fn<NewsProvider["load"]>().mockResolvedValueOnce(full)
    .mockRejectedValue(new Error("relay stopped"));
  const provider = cacheNewsProvider({ id: "gn", name: "GeekNews", feeds: [], load }, 10, () => now);
  const publish = vi.fn();
  await new FeedSession(() => provider.load("latest"), publish).start();
  now = 9;
  await new FeedSession(() => provider.load("latest"), publish).start();
  expect(load).toHaveBeenCalledTimes(1);
  expect(publish).toHaveBeenLastCalledWith({ status: "ready", feed: full });
  now = 10;
  await new FeedSession(() => provider.load("latest"), publish).start();
  expect(load).toHaveBeenCalledTimes(2);
  expect(publish).toHaveBeenLastCalledWith({ status: "failed" });
});
