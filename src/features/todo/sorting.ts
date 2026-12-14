import type { Todo } from "./model";

export type SortOrder = "created" | "due" | "priority";
export type TodoFilter = "all" | "open" | "completed";
type SortStrategy = (left: Todo, right: Todo) => number;

const newestFirst: SortStrategy = (left, right) =>
  right.createdAt - left.createdAt || left.id.localeCompare(right.id);

const dueFirst: SortStrategy = (left, right) => {
  if (!left.dueDate && right.dueDate) return 1;
  if (left.dueDate && !right.dueDate) return -1;
  return (left.dueDate ?? "").localeCompare(right.dueDate ?? "") || newestFirst(left, right);
};

const rank = { high: 0, medium: 1, low: 2 };
const priorityFirst: SortStrategy = (left, right) =>
  rank[left.priority] - rank[right.priority] || newestFirst(left, right);

const strategies: Record<SortOrder, SortStrategy> = {
  created: newestFirst,
  due: dueFirst,
  priority: priorityFirst,
};

export function visibleTodos(todos: Todo[], order: SortOrder, filter: TodoFilter) {
  return todos.filter((todo) => filter === "all" || todo.completed === (filter === "completed"))
    .sort(strategies[order]);
}
