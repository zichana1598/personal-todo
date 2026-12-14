import { readFileSync } from "node:fs";
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { bookmarkKey, bookmarkStore, type Bookmark } from "../src/features/bookmarks/store";

const projectId = "demo-personal-todo";
let env: RulesTestEnvironment;
const alice = () => env.authenticatedContext("alice").firestore();
const article = { providerId: "hacker-news", externalId: "42", title: "Example", url: "https://example.com/story" };
const bookmarks = (db: ReturnType<typeof alice>) => collection(db, "users", "alice", "bookmarks");

beforeAll(async () => {
  if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080") throw new Error("Start the local demo emulator with npm run test:rules.");
  env = await initializeTestEnvironment({
    projectId,
    firestore: { host: "127.0.0.1", port: 8080, rules: readFileSync("firestore.rules", "utf8") },
  });
});
beforeEach(async () => { await env.clearFirestore(); });
afterAll(async () => { await env?.cleanup(); });

it("stores once under concurrent requests, restores through a new client, and deletes", async () => {
  const first = bookmarkStore(alice(), "alice");
  const second = bookmarkStore(alice(), "alice");
  const results = await Promise.all([
    first.save(article),
    second.save({ ...article, providerId: "other", externalId: "different", url: article.url + "?utm_source=feed#fragment" }),
  ]);
  expect(results.filter(Boolean)).toHaveLength(1);
  const restored = await new Promise<Bookmark[]>((resolve, reject) => {
    const stop = second.watch((entries) => {
      if (!entries.length) return;
      stop();
      resolve(entries);
    }, () => { stop(); reject(new Error("Read failed")); });
  });
  expect(restored).toHaveLength(1);
  expect(restored[0].url).toBe(article.url);
  expect(await first.save({ ...article, providerId: "geeknews", url: "https://news.hada.io/topic?id=42" })).toBe(true);
  await second.remove(restored[0].id);
  expect((await getDocs(bookmarks(alice()))).size).toBe(1);
});

it.each(["anonymous", "bob"])("rejects another session's list, read, create and delete (%s)", async (who) => {
  const id = await bookmarkKey(article.url);
  await bookmarkStore(alice(), "alice").save(article);
  const context = who === "bob" ? env.authenticatedContext(who) : env.unauthenticatedContext();
  const list = bookmarks(context.firestore());
  const other = { ...article, url: article.url + "2" };
  await assertFails(getDocs(list));
  await assertFails(getDoc(doc(list, id)));
  await assertFails(setDoc(doc(list, await bookmarkKey(other.url)), { ...other, savedAt: serverTimestamp() }));
  await assertFails(deleteDoc(doc(list, id)));
});

it("rejects invalid fields, URL, timestamp and mismatching document keys", async () => {
  const list = bookmarks(alice());
  const data = { ...article, savedAt: serverTimestamp() };
  const ref = doc(list, await bookmarkKey(article.url));
  const unsafe = "https://user:pass@example.com/story";
  await assertFails(setDoc(ref, { ...data, url: article.url + "2" }));
  await assertFails(setDoc(doc(list, await bookmarkKey(unsafe)), { ...data, url: unsafe }));
  await assertFails(setDoc(ref, { ...data, sourceBody: "body" }));
  await assertFails(setDoc(ref, { ...data, externalId: 42 }));
  await assertFails(setDoc(ref, { ...data, providerId: "../unsafe" }));
  await assertFails(setDoc(ref, { ...data, publishedAt: 0 }));
  await assertFails(setDoc(ref, { ...data, savedAt: new Date(0) }));
  await assertFails(setDoc(ref, { title: data.title }));
  await assertSucceeds(setDoc(ref, data));
  await assertFails(updateDoc(ref, { title: "Change" }));
});
