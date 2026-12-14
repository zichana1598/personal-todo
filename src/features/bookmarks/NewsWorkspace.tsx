import { useRef, useState, useSyncExternalStore } from "react";
import { getFirestore } from "firebase/firestore";
import { getFirebaseApp } from "../../firebase";
import type { Article } from "../news/model";
import NewsPanel, { ArticleDetails } from "../news/NewsPanel";
import "../todo/todo.css";
import { createBookmarkFeed, type BookmarkFeed } from "./bookmarkFeed";
import { bookmarkStore } from "./store";

type Store = ReturnType<typeof bookmarkStore>;
type Run = (task: (store: Store) => Promise<string>, failure: string) => Promise<void>;
type SubscriberProps = { feed: BookmarkFeed; pending: boolean };

export default function NewsWorkspace({ uid, view }: { uid: string; view: "news" | "bookmarks" }) {
  const [{ feed, getStore }] = useState(() => {
    let store: Store | undefined;
    const getStore = () => store ??= bookmarkStore(getFirestore(getFirebaseApp()), uid);
    return {
      getStore,
      feed: createBookmarkFeed((receive, fail) => getStore().watch(receive, fail)),
    };
  });
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean }>();
  const inFlight = useRef(false);

  async function run(task: (store: Store) => Promise<string>, failure: string) {
    if (inFlight.current || feed.getSnapshot().status !== "ready") return;
    inFlight.current = true;
    setPending(true);
    setMessage(undefined);
    try {
      setMessage({ text: await task(getStore()), error: false });
    } catch {
      setMessage({ text: failure, error: true });
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <>
      <BookmarkStatus feed={feed} pending={pending} />
      {pending && <p role="status">Saving bookmark changes…</p>}
      {message && <p role={message.error ? "alert" : "status"}>{message.text}</p>}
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
      <button type="button" className="home-login" disabled={pending} onClick={feed.retry}>Retry bookmarks</button>
    </div>
  );
}

function NewsWithBookmarks({ feed, pending, run }: SubscriberProps & { run: Run }) {
  const listing = useSyncExternalStore(feed.subscribe, feed.getSnapshot);
  const savedUrls = new Set(listing.status === "ready" ? listing.entries.map((entry) => entry.url) : []);

  function bookmarkAction(article: Article) {
    const saved = savedUrls.has(article.url);
    return <button type="button" className="home-login"
      disabled={saved || pending || listing.status !== "ready"}
      onClick={() => void run(
        async (store) => await store.save(article) ? "Article saved." : "Already saved.",
        "Could not save the article. Try again.",
      )}>{saved ? "Saved" : "Save article"}</button>;
  }

  return <NewsPanel bookmarkAction={bookmarkAction} />;
}

function BookmarkList({ feed, pending, run }: SubscriberProps & { run: Run }) {
  const listing = useSyncExternalStore(feed.subscribe, feed.getSnapshot);
  return (
    <section className="todo-panel news-panel" aria-labelledby="bookmarks-title">
      <h2 id="bookmarks-title">Bookmarks</h2>
      {listing.status === "ready" && (listing.entries.length ? (
        <ul className="todo-list">
          {listing.entries.map((entry) => (
            <li key={entry.id}>
              <ArticleDetails article={entry} />
              <button type="button" className="home-login" disabled={pending}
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
