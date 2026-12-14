import { completeTodo, createTodo, editTodo, removeTodo, TodoCommandExecutor } from "./commands";
import type { Todo, TodoInput, TodoStore } from "./model";
import { validateTodo } from "./validation";

export class TodoService {
  #executor = new TodoCommandExecutor();
  #store: TodoStore;

  constructor(store: TodoStore) {
    this.#store = store;
  }

  watch(receive: (todos: Todo[]) => void, fail: () => void) {
    return this.#store.watch(receive, fail);
  }

  async save(input: TodoInput, current?: Todo) {
    const validation = validateTodo(input, current);
    if ("error" in validation) return { status: "invalid" as const, message: validation.error };
    const command = current ? editTodo(current.id, validation.content) : createTodo(validation.content);
    return this.#executor.execute(command, this.#store);
  }

  setCompleted(todo: Todo, completed: boolean) {
    return this.#executor.execute(completeTodo(todo.id, completed), this.#store);
  }

  remove(todo: Todo) {
    return this.#executor.execute(removeTodo(todo.id), this.#store);
  }
}
