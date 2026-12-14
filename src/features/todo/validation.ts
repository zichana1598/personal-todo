import { priorities, type Priority, type Todo, type TodoContent, type TodoInput } from "./model";

type EditRequest = { input: TodoInput; current?: Todo };
type Rule = (request: EditRequest) => string | undefined;
export type Validation = { content: TodoContent } | { error: string };

class ValidationHandler {
  #rule: Rule;
  #next?: ValidationHandler;

  constructor(rule: Rule, next?: ValidationHandler) {
    this.#rule = rule;
    this.#next = next;
  }

  handle(request: EditRequest): string | undefined {
    return this.#rule(request) ?? this.#next?.handle(request);
  }
}

function validDate(value: string) {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const dateRule = new ValidationHandler(({ input }) =>
  input.dueDate && !validDate(input.dueDate) ? "Enter a valid due date." : undefined);
const priorityRule = new ValidationHandler(({ input }) =>
  priorities.some((value) => value === input.priority) ? undefined : "Select a valid priority.", dateRule);
const descriptionRule = new ValidationHandler(({ input }) =>
  Array.from(input.description).length > 1000 ? "Details must be at most 1,000 characters." : undefined, priorityRule);
const titleRule = new ValidationHandler(({ input }) => {
  if (!input.title) return "Enter a title.";
  if (Array.from(input.title).length > 120) return "The title must be at most 120 characters.";
}, descriptionRule);
const editRule = new ValidationHandler(({ current }) =>
  current?.completed ? "Reopen this to-do before editing it." : undefined, titleRule);

export function validateTodo(input: TodoInput, current?: Todo): Validation {
  const normalized = { ...input, title: input.title.trim(), description: input.description.trim() };
  const error = (current ? editRule : titleRule).handle({ input: normalized, current });
  if (error) return { error };
  return { content: {
    title: normalized.title,
    priority: normalized.priority as Priority,
    ...(normalized.description && { description: normalized.description }),
    ...(normalized.dueDate && { dueDate: normalized.dueDate }),
  } };
}
