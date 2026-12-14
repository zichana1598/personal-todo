import { useRef, useState, useSyncExternalStore } from "react";
import { getFirestore } from "firebase/firestore";
import { getFirebaseApp } from "../../firebase";
import { useToast } from "../../components/toastContext";
import type { Article } from "../news/model";
import NewsPanel, { ArticleDetails } from "../news/NewsPanel";
import "../todo/todo.css";
import { createBookmarkFeed, type BookmarkFeed } from "./bookmarkFeed";
import { bookmarkStore } from "./store";

type Store = ReturnType<typeof bookmarkStore>;
type Run = (task: (store: Store) => Promise<string>, failure: string) => Promise<void>;
type SubscriberProps = { feed: BookmarkFeed; pending: boolean };

export default function NewsWorkspace({ uid }: { uid: string }) {
  const [view, setView] = useState<"news" | "bookmarks">("news");
  const { notify } = useToast();
  const [{ feed, getStore }] = useState(() => {
    let store: Store | undefined;
    const getStore = () => store ??= bookmarkStore(getFirestore(getFirebaseApp()), uid);
    return {
      getStore,
      feed: createBookmarkFeed((receive, fail) => getStore().watch(receive, fail)),
    };
  });
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);

  async function run(task: (store: Store) => Promise<string>, failure: string) {
    if (inFlight.current || feed.getSnapshot().status !== "ready") return;
    inFlight.current = true;
    setPending(true);
    try {
      notify(await task(getStore()), "success");
    } catch {
      notify(failure, "error");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <>
      <div className="dashboard-tabs news-tabs" role="group" aria-label="News sections">
        <button type="button" className="app-button" aria-pressed={view === "news"} onClick={() => setView("news")}>Feed</button>
        <button type="button" className="app-button" aria-pressed={view === "bookmarks"}
          onClick={() => setView("bookmarks")}>Bookmarks</button>
      </div>
      <BookmarkStatus feed={feed} pending={pending} />
      {pending && <p role="status">Saving bookmark changes…</p>}
      {view === "news" ? <NewsWithBookmarks feed={feed} pending={pending} run={run} />
        : <BookmarkList feed={feed} pending={pending} run={run} />}
    </>
  );
}

function BookmarkStatus({ feed, pending }: SubscriberProps) {
  const listing = useSyncExternalStore(feed.subscribe, feed.getSnapshot);
  if (listing.status === "loading") return <p role="status">Loading bookmarks…</p>;
  if (listing.status !== "failed") return null;
  return (
    <div>
      <p role="alert">Could not load your bookmarks.</p>
      <button type="button" className="app-button" disabled={pending} onClick={feed.retry}>Retry bookmarks</button>
    </div>
  );
}

function NewsWithBookmarks({ feed, pending, run }: SubscriberProps & { run: Run }) {
  const listing = useSyncExternalStore(feed.subscribe, feed.getSnapshot);
  const savedUrls = new Set(listing.status === "ready" ? listing.entries.map((entry) => entry.url) : []);

  function bookmarkAction(article: Article) {
    const saved = savedUrls.has(article.url);
    return <button type="button" className="app-button icon-button bookmark-toggle"
      aria-label={saved ? `Saved: ${article.title}` : `Save article: ${article.title}`}
      aria-pressed={saved}
      disabled={saved || pending || listing.status !== "ready"}
      onClick={() => void run(
        async (store) => await store.save(article) ? "Article saved." : "Already saved.",
        "Could not save the article. Try again.",
      )}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill={saved ? "currentColor" : "none"}
        stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M6 4h12v16l-6-4-6 4z" />
      </svg>
    </button>;
  }

  return <NewsPanel bookmarkAction={bookmarkAction} />;
}

function BookmarkList({ feed, pending, run }: SubscriberProps & { run: Run }) {
  const listing = useSyncExternalStore(feed.subscribe, feed.getSnapshot);
  return (
    <section className="todo-panel news-panel" aria-labelledby="bookmarks-title">
      <h2 id="bookmarks-title">Bookmarks</h2>
      {listing.status === "ready" && (listing.entries.length ? (
        <ul className="news-list">
          {listing.entries.map((entry) => (
            <li key={entry.id}>
              <div className="news-item-copy"><ArticleDetails article={entry} /></div>
              <button type="button" className="app-button app-button-danger" disabled={pending}
                onClick={() => void run(async (store) => {
                  await store.remove(entry.id);
                  return "Bookmark removed.";
                }, "Could not remove the bookmark. Try again.")}>Remove bookmark</button>
            </li>
          ))}
        </ul>
      ) : <p>No saved articles yet.</p>)}
    </section>
  );
}
