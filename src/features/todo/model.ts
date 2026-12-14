export const priorities = ["low", "medium", "high"] as const;
export type Priority = (typeof priorities)[number];

export type TodoInput = {
  title: string;
  description: string;
  priority: string;
  dueDate: string;
};

export type TodoContent = {
  title: string;
  description?: string;
  priority: Priority;
  dueDate?: string;
};

export type Todo = TodoContent & {
  id: string;
  completed: boolean;
  createdAt: number;
  updatedAt: number;
};

export type TodoStore = {
  watch: (receive: (todos: Todo[]) => void, fail: () => void) => () => void;
  create: (content: TodoContent) => Promise<void>;
  edit: (id: string, content: TodoContent) => Promise<void>;
  setCompleted: (id: string, completed: boolean) => Promise<void>;
  remove: (id: string) => Promise<void>;
};
