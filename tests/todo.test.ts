import { describe, expect, it, vi } from "vitest";
import type { Todo, TodoInput, TodoStore } from "../src/features/todo/model";
import { TodoService } from "../src/features/todo/service";
import { visibleTodos } from "../src/features/todo/sorting";

const draft: TodoInput = { title: "  Read docs  ", description: "", priority: "medium", dueDate: "" };
const initial: Todo = {
  id: "a", title: "Read docs", priority: "medium", completed: false, createdAt: 2, updatedAt: 2,
};

function setup() {
  const store = {
    watch: vi.fn(() => () => undefined),
    create: vi.fn<TodoStore["create"]>().mockResolvedValue(undefined),
    edit: vi.fn<TodoStore["edit"]>().mockResolvedValue(undefined),
    setCompleted: vi.fn<TodoStore["setCompleted"]>().mockResolvedValue(undefined),
    remove: vi.fn<TodoStore["remove"]>().mockResolvedValue(undefined),
  };
  return { store, service: new TodoService(store) };
}

describe("Todo Facade and commands", () => {
  it("normalizes input and dispatches separate commands to their receiver", async () => {
    const { store, service } = setup();
    expect(await service.save(draft)).toEqual({ status: "saved" });
    expect(store.create).toHaveBeenCalledWith({ title: "Read docs", priority: "medium" });
    await service.save({ ...draft, title: "Write notes", dueDate: "2028-02-29", description: " Notes " }, initial);
    expect(store.edit).toHaveBeenCalledWith("a", {
      title: "Write notes", priority: "medium", dueDate: "2028-02-29", description: "Notes",
    });
    await service.setCompleted(initial, true);
    await service.setCompleted({ ...initial, completed: true }, false);
    expect(store.setCompleted.mock.calls).toEqual([["a", true], ["a", false]]);
    await service.remove(initial);
    expect(store.remove).toHaveBeenCalledWith("a");
  });

  it("serializes writes, reports failure and allows retry", async () => {
    const { store, service } = setup();
    let rejectWrite!: (error: Error) => void;
    store.create.mockImplementationOnce(() => new Promise((_, reject) => { rejectWrite = reject; }));
    const first = service.save(draft);
    expect(await service.remove(initial)).toEqual({ status: "busy" });
    expect(store.remove).not.toHaveBeenCalled();
    rejectWrite(new Error("offline"));
    expect(await first).toMatchObject({ status: "failed", message: expect.stringContaining("Could not add") });
    expect(await service.save(draft)).toEqual({ status: "saved" });
  });
});

describe("Todo validation chain", () => {
  it.each([
    [{ title: "  " , priority: "unknown" }, "Enter a title."],
    [{ title: "a".repeat(121) }, "120 characters"],
    [{ description: "a".repeat(1001) }, "1,000 characters"],
    [{ priority: "unknown" }, "valid priority"],
    [{ dueDate: "2027-02-29" }, "valid due date"],
  ])("stops invalid input before storage (%j)", async (invalid, message) => {
    const { store, service } = setup();
    expect(await service.save({ ...draft, ...invalid })).toMatchObject({
      status: "invalid", message: expect.stringContaining(message),
    });
    expect(store.create).not.toHaveBeenCalled();
  });

  it("stops completed edits at the first handler and accepts edits after reopening", async () => {
    const { service, store } = setup();
    const done = { ...initial, completed: true };
    expect(await service.save({ ...draft, title: "" }, done)).toMatchObject({
      status: "invalid", message: expect.stringContaining("Reopen"),
    });
    expect(store.edit).not.toHaveBeenCalled();
    await service.setCompleted(done, false);
    expect(await service.save(draft, initial)).toEqual({ status: "saved" });
    expect(store.edit).toHaveBeenCalledOnce();
  });
});

describe("Todo sort strategies", () => {
  const rows: Todo[] = [
    initial,
    { ...initial, id: "b", completed: true, priority: "high", createdAt: 1, dueDate: "2026-12-16" },
    { ...initial, id: "c", priority: "low", createdAt: 3, dueDate: "2026-12-15" },
    { ...initial, id: "d" },
  ];
  it("selects independent sort policies, with stable ties and no-date last", () => {
    expect(visibleTodos(rows, "created", "all").map((todo) => todo.id)).toEqual(["c", "a", "d", "b"]);
    expect(visibleTodos(rows, "due", "all").map((todo) => todo.id)).toEqual(["c", "b", "a", "d"]);
    expect(visibleTodos(rows, "priority", "all").map((todo) => todo.id)).toEqual(["b", "a", "d", "c"]);
    expect(rows.map((todo) => todo.id)).toEqual(["a", "b", "c", "d"]);
  });
  it("filters independently of the selected strategy", () => {
    expect(visibleTodos(rows, "due", "completed").map((todo) => todo.id)).toEqual(["b"]);
    expect(visibleTodos(rows, "due", "open").map((todo) => todo.id)).toEqual(["c", "a", "d"]);
  });
});
