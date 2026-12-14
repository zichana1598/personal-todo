import { readFileSync } from "node:fs";
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { firestoreTodoStore } from "../src/features/todo/firestoreTodoStore";
import type { Todo } from "../src/features/todo/model";

const projectId = "demo-personal-todo";
let env: RulesTestEnvironment;
const payload = () => ({
  title: "Plan tomorrow", priority: "medium", completed: false,
  createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
});
const alice = () => env.authenticatedContext("alice").firestore();
const todoRef = (db: ReturnType<typeof alice>, uid = "alice") => doc(db, "users", uid, "todos", "one");
const todoList = (db: ReturnType<typeof alice>, uid = "alice") => collection(db, "users", uid, "todos");

beforeAll(async () => {
  // Refuse to run unless the CLI has started the local demo emulator.
  if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080") {
    throw new Error("Start the local demo emulator with npm run test:rules.");
  }
  env = await initializeTestEnvironment({
    projectId,
    firestore: { host: "127.0.0.1", port: 8080, rules: readFileSync("firestore.rules", "utf8") },
  });
});
beforeEach(async () => { await env.clearFirestore(); });
afterAll(async () => { await env?.cleanup(); });

describe("private Todo Rules", () => {
  it("allows the owner to create, read, list, edit and delete", async () => {
    const database = alice();
    const ref = todoRef(database);
    await assertSucceeds(setDoc(ref, payload()));
    await assertSucceeds(getDoc(ref));
    await assertSucceeds(getDocs(todoList(database)));
    await assertSucceeds(updateDoc(ref, { title: "Changed", updatedAt: serverTimestamp() }));
    await assertSucceeds(deleteDoc(ref));
  });

  it.each(["anonymous", "bob"])("denies read, list, create, update and delete to %s", async (actor) => {
    const own = todoRef(alice());
    await setDoc(own, payload());
    const database = actor === "anonymous" ? env.unauthenticatedContext().firestore()
      : env.authenticatedContext(actor).firestore();
    const foreign = todoRef(database);
    await assertFails(getDoc(foreign));
    await assertFails(getDocs(todoList(database)));
    await assertFails(setDoc(doc(todoList(database), "new"), payload()));
    await assertFails(updateDoc(foreign, { title: "Changed", updatedAt: serverTimestamp() }));
    await assertFails(deleteDoc(foreign));
  });

  it.each([
    { title: "" }, { title: "    " }, { title: 42 }, { title: "x".repeat(121) }, { priority: "urgent" },
    { owner: "alice" }, { completed: true }, { dueDate: "tomorrow" }, { dueDate: "2027-02-29" }, { dueDate: "2026-04-31" }, { description: null },
    { description: "x".repeat(1001) }, { createdAt: new Date(0) },
  ])("rejects malformed inserts (%j)", async (data) => {
    await assertFails(setDoc(todoRef(alice()), { ...payload(), ...data }));
  });

  it("rejects missing fields, changed creation time and access to bookmarks", async () => {
    const db = alice();
    const ref = todoRef(db);
    await assertFails(setDoc(ref, { title: "Missing required fields" }));
    await setDoc(ref, payload());
    await assertFails(updateDoc(ref, { createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
    await assertFails(setDoc(doc(db, "users/alice/bookmarks/story"), { title: "Story" }));
  });

  it("prevents combined edits on completion and reopening", async () => {
    const ref = todoRef(alice());
    await setDoc(ref, payload());
    const changes = { title: "Changed", updatedAt: serverTimestamp() };
    await assertFails(updateDoc(ref, { ...changes, completed: true }));
    await assertSucceeds(updateDoc(ref, { completed: true, updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(ref, changes));
    await assertFails(updateDoc(ref, { ...changes, completed: false }));
    await assertFails(updateDoc(ref, { dueDate: "2026-12-15", updatedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(ref, { completed: false, updatedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(ref, changes));
  });

  it("exercises the app adapter against the emulator and restores saved data in a new client", async () => {
    const db = alice();
    const store = firestoreTodoStore(db, "alice");
    await store.create({ title: "From the adapter", description: "Details", priority: "high", dueDate: "2028-02-29" });
    const restoredStore = firestoreTodoStore(alice(), "alice");
    const restored = await new Promise<Todo[]>((resolve, reject) => {
      const stop = restoredStore.watch((todos) => {
        if (!todos.length) return;
        stop();
        resolve(todos);
      }, () => {
        stop();
        reject(new Error("Could not restore from the emulator."));
      });
    });
    const [{ id }] = restored;
    expect(restored[0]).toMatchObject({ title: "From the adapter", completed: false });
    expect(restored[0].createdAt).toBeGreaterThan(0);
    await store.setCompleted(id, true);
    await expect(store.edit(id, { title: "Blocked", priority: "medium" })).rejects.toThrow();
    await store.setCompleted(id, false);
    await store.edit(id, { title: "Changed", priority: "medium" });
    const edited = await getDoc(doc(todoList(alice()), id));
    expect(edited.data()).toMatchObject({ title: "Changed", priority: "medium", completed: false });
    expect(edited.data()).not.toHaveProperty("description");
    expect(edited.data()).not.toHaveProperty("dueDate");
    await store.remove(id);
    expect((await getDocs(todoList(alice()))).empty).toBe(true);
  });
});
