import type { FeedResult, NewsProvider } from "./model";

export function cacheNewsProvider(provider: NewsProvider, ttl = 120_000, now = Date.now): NewsProvider {
  const results = new Map<string, { feed: FeedResult; expires: number }>();
  const pending = new Map<string, Promise<FeedResult>>();

  return {
    ...provider,
    load(feedId) {
      const cached = results.get(feedId);
      if (cached && cached.expires > now()) return Promise.resolve(cached.feed);
      const existing = pending.get(feedId);
      if (existing) return existing;

      const request = provider.load(feedId).then((feed) => {
        if (!feed.partial) results.set(feedId, { feed, expires: now() + ttl });
        return feed;
      }).finally(() => pending.delete(feedId));
      pending.set(feedId, request);
      return request;
    },
  };
}
