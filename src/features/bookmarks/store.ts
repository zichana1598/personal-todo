import {
  collection, doc, onSnapshot, orderBy, query, runTransaction, serverTimestamp, Timestamp, type Firestore,
} from "firebase/firestore";
import { articleUrl, type Article } from "../news/model";

export type Bookmark = Article & { id: string };

export async function bookmarkKey(url: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(url));
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
}

export function bookmarkStore(db: Firestore, uid: string) {
  const bookmarks = collection(db, "users", uid, "bookmarks");
  return {
    watch(receive: (entries: Bookmark[]) => void, fail: () => void) {
      return onSnapshot(query(bookmarks, orderBy("savedAt", "desc")), (snapshot) => {
        const entries = snapshot.docs.flatMap((item) => {
          const { providerId, externalId, title, url, publishedAt } = item.data();
          const safeUrl = articleUrl(url);
          if (!safeUrl || typeof providerId !== "string" || typeof externalId !== "string" || typeof title !== "string") return [];
          return [{ id: item.id, providerId, externalId, title, url: safeUrl,
            ...(publishedAt instanceof Timestamp && { publishedAt: publishedAt.toMillis() }),
          }];
        });
        receive(entries);
      }, fail);
    },
    async save(article: Article) {
      const url = articleUrl(article.url);
      if (!url) throw new Error("Invalid article link.");
      const ref = doc(bookmarks, await bookmarkKey(url));
      return runTransaction(db, async (transaction) => {
        if ((await transaction.get(ref)).exists()) return false;
        transaction.set(ref, {
          providerId: article.providerId,
          externalId: article.externalId,
          title: article.title,
          url,
          ...(article.publishedAt !== undefined && { publishedAt: Timestamp.fromMillis(article.publishedAt) }),
          savedAt: serverTimestamp(),
        });
        return true;
      });
    },
    async remove(id: string) {
      await runTransaction(db, async (transaction) => {
        transaction.delete(doc(bookmarks, id));
      });
    },
  };
}
