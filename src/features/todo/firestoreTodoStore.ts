import {
  collection, deleteField, doc, onSnapshot, runTransaction, serverTimestamp,
  type Firestore, type Timestamp,
} from "firebase/firestore";
import type { Todo, TodoContent, TodoStore } from "./model";

export function firestoreTodoStore(db: Firestore, uid: string): TodoStore {
  const todos = collection(db, "users", uid, "todos");
  return {
    watch(receive, fail) {
      return onSnapshot(todos, { includeMetadataChanges: true }, (snapshot) => {
        // Show server-acknowledged changes only. Metadata events also arrive on acknowledgment.
        if (snapshot.metadata.hasPendingWrites) return;
        receive(snapshot.docs.map((item) => {
          const data = item.data() as TodoContent & {
            completed: boolean;
            createdAt: Timestamp;
            updatedAt: Timestamp;
          };
          return {
            ...data,
            id: item.id,
            createdAt: data.createdAt.toMillis(),
            updatedAt: data.updatedAt.toMillis(),
          } satisfies Todo;
        }));
      }, fail);
    },
    create(content) {
      const reference = doc(todos);
      return runTransaction(db, async (transaction) => {
        transaction.set(reference, {
          ...content, completed: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
        });
      });
    },
    edit(id, content) {
      const reference = doc(todos, id);
      return runTransaction(db, async (transaction) => {
        const existing = await transaction.get(reference);
        if (!existing.exists() || existing.data().completed) {
          throw new Error("The to-do is missing or completed.");
        }
        transaction.update(reference, {
          ...content,
          description: content.description ?? deleteField(),
          dueDate: content.dueDate ?? deleteField(),
          updatedAt: serverTimestamp(),
        });
      });
    },
    setCompleted(id, completed) {
      return runTransaction(db, async (transaction) => {
        transaction.update(doc(todos, id), { completed, updatedAt: serverTimestamp() });
      });
    },
    remove(id) {
      return runTransaction(db, async (transaction) => {
        transaction.delete(doc(todos, id));
      });
    },
  };
}
