import { useEffect, useState, type ReactNode } from "react";
import { newsProviders, providerName } from "./catalog";
import type { Article, FeedResult, NewsProvider } from "./model";
import "./news.css";

export function ArticleDetails({ article }: { article: Article }) {
  return (
    <>
      <h3><a href={article.url} target="_blank" rel="noopener noreferrer">{article.title}</a></h3>
      <p className="news-meta">
        {providerName(article.providerId)} · {article.providerId === "geeknews" ? "Topic" : new URL(article.url).hostname}
        {article.publishedAt !== undefined && <> · <time dateTime={new Date(article.publishedAt).toISOString()}>
          {new Date(article.publishedAt).toLocaleDateString()}
        </time></>}
      </p>
    </>
  );
}

type Listing = { status: "loading" | "failed" } | { status: "ready"; feed: FeedResult };

export default function NewsPanel({ bookmarkAction }: { bookmarkAction: (article: Article) => ReactNode }) {
  const [provider, setProvider] = useState(newsProviders[0]);
  return (
    <section className="todo-panel news-panel" aria-labelledby="news-title">
      <h2 id="news-title">News</h2>
      <label>Provider
        <select value={provider.id} onChange={(event) => {
          const next = newsProviders.find((candidate) => candidate.id === event.target.value);
          if (next) setProvider(next);
        }}>
          {newsProviders.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
        </select>
      </label>
      <ProviderFeed key={provider.id} provider={provider} bookmarkAction={bookmarkAction} />
    </section>
  );
}

function ProviderFeed({ provider, bookmarkAction }: {
  provider: NewsProvider; bookmarkAction: (article: Article) => ReactNode;
}) {
  const [feedId, setFeedId] = useState(provider.feeds[0].id);
  return (
    <>
      <label>Feed
        <select value={feedId} onChange={(event) => setFeedId(event.target.value)}>
          {provider.feeds.map((feed) => <option key={feed.id} value={feed.id}>{feed.label}</option>)}
        </select>
      </label>
      <FeedArticles key={feedId} provider={provider} feedId={feedId} bookmarkAction={bookmarkAction} />
    </>
  );
}

function FeedArticles({ provider, feedId, bookmarkAction }: {
  provider: NewsProvider; feedId: string; bookmarkAction: (article: Article) => ReactNode;
}) {
  const [listing, setListing] = useState<Listing>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void provider.load(feedId).then(
      (feed) => { if (active) setListing({ status: "ready", feed }); },
      () => { if (active) setListing({ status: "failed" }); },
    );
    return () => { active = false; };
  }, [provider, feedId, attempt]);

  const retry = () => {
    setListing({ status: "loading" });
    setAttempt((previous) => previous + 1);
  };

  if (listing.status === "loading") return <p role="status">Loading articles…</p>;
  if (listing.status === "failed") return (
    <div>
      <p role="alert">Could not load {provider.name}. Try again.</p>
      <button type="button" className="home-login" onClick={retry}>Retry</button>
    </div>
  );
  if (listing.status !== "ready") return null;

  return (
    <>
      {listing.feed.partial && <div>
        <p role="status">Some articles could not be loaded.</p>
        <button type="button" className="home-login" onClick={retry}>Retry</button>
      </div>}
      {listing.feed.articles.length ? (
        <ul className="todo-list">
          {listing.feed.articles.map((article) => (
            <li key={JSON.stringify([article.providerId, article.externalId])}>
              <ArticleDetails article={article} />
              {bookmarkAction(article)}
            </li>
          ))}
        </ul>
      ) : <p>No articles in this feed.</p>}
    </>
  );
}
