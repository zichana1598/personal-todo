export type Article = {
  providerId: string;
  externalId: string;
  title: string;
  url: string;
  publishedAt?: number;
};

export type FeedResult = { articles: Article[]; partial: boolean };

export type NewsProvider = {
  id: string;
  name: string;
  feeds: readonly { id: string; label: string }[];
  load: (feedId: string) => Promise<FeedResult>;
};

export function articleUrl(value: unknown): string | undefined {
  if (typeof value !== "string") return;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.href.length > 2048) return;
    const tracking = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"];
    if (url.search) {
      const retained = url.search.slice(1).split("&").filter((part) => {
        const names = new URLSearchParams(part).keys();
        return !tracking.includes(names.next().value ?? "");
      });
      url.search = retained.join("&");
    }
    url.hash = "";
    return url.href;
  } catch {
    return;
  }
}
