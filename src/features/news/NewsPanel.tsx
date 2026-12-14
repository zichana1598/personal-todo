import { useEffect, useRef, useState, type ReactNode } from "react";
import { newsProviders, providerName } from "./catalog";
import type { Article, NewsProvider } from "./model";
import { FeedSession, type FeedListing } from "./feedSession";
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

export default function NewsPanel({ bookmarkAction }: { bookmarkAction: (article: Article) => ReactNode }) {
  const [provider, setProvider] = useState(newsProviders[0]);
  return (
    <section className="todo-panel news-panel" aria-labelledby="news-title">
      <h2 id="news-title">News</h2>
      <ProviderFeed key={provider.id} provider={provider} bookmarkAction={bookmarkAction} onSelectProvider={setProvider} />
    </section>
  );
}

function ProviderFeed({ provider, bookmarkAction, onSelectProvider }: {
  provider: NewsProvider;
  bookmarkAction: (article: Article) => ReactNode;
  onSelectProvider: (provider: NewsProvider) => void;
}) {
  const [feedId, setFeedId] = useState(provider.feeds[0].id);
  return (
    <>
      <div className="news-toolbar">
        <label>Provider
          <select value={provider.id} onChange={(event) => {
            const next = newsProviders.find((candidate) => candidate.id === event.target.value);
            if (next) onSelectProvider(next);
          }}>
            {newsProviders.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
          </select>
        </label>
        <label>Feed
          <select value={feedId} onChange={(event) => setFeedId(event.target.value)}>
            {provider.feeds.map((feed) => <option key={feed.id} value={feed.id}>{feed.label}</option>)}
          </select>
        </label>
      </div>
      <FeedArticles key={feedId} provider={provider} feedId={feedId} bookmarkAction={bookmarkAction} />
    </>
  );
}

function FeedArticles({ provider, feedId, bookmarkAction }: {
  provider: NewsProvider; feedId: string; bookmarkAction: (article: Article) => ReactNode;
}) {
  const [listing, setListing] = useState<FeedListing>({ status: "loading" });
  const activeSession = useRef<FeedSession | null>(null);

  useEffect(() => {
    const session = new FeedSession(() => provider.load(feedId), setListing);
    activeSession.current = session;
    void session.start();
    return () => {
      activeSession.current = null;
      session.stop();
    };
  }, [provider, feedId]);

  const retry = () => { void activeSession.current?.retry(); };

  if (listing.status === "loading") return <p role="status">Loading articles…</p>;
  if (listing.status === "failed") return (
    <div>
      <p role="alert">Could not load {provider.name}. Try again.</p>
      <button type="button" className="app-button" onClick={retry}>Retry</button>
    </div>
  );

  return (
    <>
      {listing.feed.partial && <div>
        <p role="status">Some articles could not be loaded.</p>
        <button type="button" className="app-button" onClick={retry}>Retry</button>
      </div>}
      {listing.feed.articles.length ? (
        <ul className="news-list">
          {listing.feed.articles.map((article) => (
            <li key={JSON.stringify([article.providerId, article.externalId])}>
              <div className="news-item-copy"><ArticleDetails article={article} /></div>
              {bookmarkAction(article)}
            </li>
          ))}
        </ul>
      ) : <p>No articles in this feed.</p>}
    </>
  );
}
