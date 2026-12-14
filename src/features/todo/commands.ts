import type { TodoContent, TodoStore } from "./model";

type TodoCommand = {
  run: (store: TodoStore) => Promise<void>;
  failure: string;
};

export const createTodo = (content: TodoContent): TodoCommand => ({
  run: (store) => store.create(content),
  failure: "Could not add the to-do. Try again.",
});

export const editTodo = (id: string, content: TodoContent): TodoCommand => ({
  run: (store) => store.edit(id, content),
  failure: "Could not save the changes. Refresh the list or try again.",
});

export const completeTodo = (id: string, completed: boolean): TodoCommand => ({
  run: (store) => store.setCompleted(id, completed),
  failure: "Could not change the status. Try again.",
});

export const removeTodo = (id: string): TodoCommand => ({
  run: (store) => store.remove(id),
  failure: "Could not delete the to-do. Try again.",
});

export type TodoResult =
  | { status: "saved" | "busy" }
  | { status: "invalid" | "failed"; message: string };

export class TodoCommandExecutor {
  private pending = false;

  async execute(command: TodoCommand, store: TodoStore): Promise<TodoResult> {
    if (this.pending) return { status: "busy" };
    this.pending = true;
    try {
      await command.run(store);
      return { status: "saved" };
    } catch {
      return { status: "failed", message: command.failure };
    } finally {
      this.pending = false;
    }
  }
}
