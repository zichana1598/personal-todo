import type { Bookmark } from "./store";

export type BookmarkSnapshot =
  | { status: "loading" | "failed" }
  | { status: "ready"; entries: Bookmark[] };

type Watch = (receive: (entries: Bookmark[]) => void, fail: () => void) => () => void;
const loading: BookmarkSnapshot = { status: "loading" };

export function createBookmarkFeed(watch: Watch) {
  const observers = new Set<() => void>();
  let snapshot = loading;
  let connection: { stop?: () => void } | undefined;

  function publish(next: BookmarkSnapshot) {
    snapshot = next;
    for (const notify of [...observers]) notify();
  }

  function disconnect() {
    const previous = connection;
    connection = undefined;
    previous?.stop?.();
  }

  function connect() {
    const current: NonNullable<typeof connection> = {};
    connection = current;
    const fail = () => { if (connection === current) publish({ status: "failed" }); };
    try {
      const stop = watch((entries) => {
        if (connection === current) publish({ status: "ready", entries });
      }, fail);
      if (connection === current) current.stop = stop;
      else stop();
    } catch {
      fail();
    }
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(notify: () => void) {
      observers.add(notify);
      if (observers.size === 1) connect();
      return () => {
        if (!observers.delete(notify) || observers.size > 0) return;
        disconnect();
        snapshot = loading;
      };
    },
    retry() {
      if (!observers.size || snapshot.status !== "failed") return;
      disconnect();
      publish(loading);
      if (observers.size) connect();
    },
  };
}

export type BookmarkFeed = ReturnType<typeof createBookmarkFeed>;
