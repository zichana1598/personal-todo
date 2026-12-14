import { useEffect, useRef, useState } from "react";
import { getFirestore } from "firebase/firestore";
import { getFirebaseApp } from "../../firebase";
import type { Article } from "../news/model";
import NewsPanel, { ArticleDetails } from "../news/NewsPanel";
import "../todo/todo.css";
import { bookmarkStore, type Bookmark } from "./store";

type Listing = { status: "loading" | "failed" } | { status: "ready"; entries: Bookmark[] };

export default function NewsWorkspace({ uid, view }: { uid: string; view: "news" | "bookmarks" }) {
  const [listing, setListing] = useState<Listing>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean }>();
  const store = useRef<ReturnType<typeof bookmarkStore> | null>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    let active = true;
    let stop: (() => void) | undefined;
    const fail = () => { if (active) setListing({ status: "failed" }); };
    try {
      store.current = bookmarkStore(getFirestore(getFirebaseApp()), uid);
      stop = store.current.watch((entries) => {
        if (active) setListing({ status: "ready", entries });
      }, fail);
    } catch {
      queueMicrotask(fail);
    }
    return () => {
      active = false;
      store.current = null;
      stop?.();
    };
  }, [uid, attempt]);

  async function run(task: (current: ReturnType<typeof bookmarkStore>) => Promise<string>, failure: string) {
    if (!store.current || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setMessage(undefined);
    try {
      setMessage({ text: await task(store.current), error: false });
    } catch {
      setMessage({ text: failure, error: true });
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  const entries = listing.status === "ready" ? listing.entries : [];
  const savedUrls = new Set(entries.map((entry) => entry.url));

  function bookmarkAction(article: Article) {
    const saved = savedUrls.has(article.url);
    return <button type="button" className="home-login"
      disabled={saved || pending || listing.status !== "ready"}
      onClick={() => void run(
        async (current) => await current.save(article) ? "Article saved." : "Already saved.",
        "Could not save the article. Try again.",
      )}>{saved ? "Saved" : "Save article"}</button>;
  }

  function retry() {
    setListing({ status: "loading" });
    setAttempt((previous) => previous + 1);
  }

  return (
    <>
      {listing.status === "loading" && <p role="status">Loading bookmarks…</p>}
      {listing.status === "failed" && <div>
        <p role="alert">Could not load your bookmarks.</p>
        <button type="button" className="home-login" disabled={pending} onClick={retry}>Retry bookmarks</button>
      </div>}
      {pending && <p role="status">Saving bookmark changes…</p>}
      {message && <p role={message.error ? "alert" : "status"}>{message.text}</p>}
      {view === "news" ? <NewsPanel bookmarkAction={bookmarkAction} /> : (
        <section className="todo-panel news-panel" aria-labelledby="bookmarks-title">
          <h2 id="bookmarks-title">Bookmarks</h2>
          {listing.status === "ready" && (entries.length ? (
            <ul className="todo-list">
              {entries.map((entry) => (
                <li key={entry.id}>
                  <ArticleDetails article={entry} />
                  <button type="button" className="home-login" disabled={pending}
                    onClick={() => void run(async (current) => {
                      await current.remove(entry.id);
                      return "Bookmark removed.";
                    }, "Could not remove the bookmark. Try again.")}>Remove bookmark</button>
                </li>
              ))}
            </ul>
          ) : <p>No saved articles yet.</p>)}
        </section>
      )}
    </>
  );
}
