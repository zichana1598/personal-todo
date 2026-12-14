import { useEffect, useRef, useState } from "react";
import { getFirestore } from "firebase/firestore";
import { getFirebaseApp } from "../../firebase";
import type { TodoResult } from "./commands";
import { firestoreTodoStore } from "./firestoreTodoStore";
import type { Todo, TodoInput } from "./model";
import { TodoService } from "./service";
import { visibleTodos, type SortOrder, type TodoFilter } from "./sorting";
import TodoDialog from "./TodoDialog";
import { useToast } from "../../components/toastContext";
import "./todo.css";

type Listing = { status: "loading" | "failed" } | { status: "ready"; todos: Todo[] };

export default function TodoPanel({ uid }: { uid: string }) {
  const service = useRef<TodoService | null>(null);
  const inFlight = useRef(false);
  const [list, setList] = useState<Listing>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [editor, setEditor] = useState<{ todo?: Todo; trigger: HTMLElement } | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const { notify } = useToast();
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [order, setOrder] = useState<SortOrder>("created");
  const [filter, setFilter] = useState<TodoFilter>("all");

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    const fail = () => { if (active) setList({ status: "failed" }); };
    try {
      service.current = new TodoService(firestoreTodoStore(getFirestore(getFirebaseApp()), uid));
      unsubscribe = service.current.watch((todos) => {
        if (active) setList({ status: "ready", todos });
      }, fail);
    } catch {
      queueMicrotask(fail);
    }
    return () => {
      active = false;
      service.current = null;
      unsubscribe?.();
    };
  }, [uid, attempt]);

  async function run(task: (current: TodoService) => Promise<TodoResult>) {
    if (!service.current || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    try {
      return await task(service.current);
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  function openEditor(trigger: HTMLElement, todo?: Todo) {
    setFormError(null);
    setEditor({ todo, trigger });
  }

  async function save(input: TodoInput) {
    if (!editor || inFlight.current) return;
    setFormError(null);
    const editing = editor.todo;
    const current = editing && list.status === "ready"
      ? list.todos.find((todo) => todo.id === editing.id)
      : undefined;
    if (editing && !current) {
      setFormError("This to-do no longer exists.");
      return;
    }
    const result = await run((currentService) => currentService.save(input, current));
    if (result?.status === "invalid") setFormError(result.message);
    if (result?.status === "failed") notify(result.message, "error");
    if (result?.status === "saved") {
      setEditor(null);
      notify(editing ? "To-do updated." : "To-do added.", "success");
    }
  }

  async function remove(todo: Todo) {
    if (!window.confirm("Delete this to-do?")) return;
    const result = await run((current) => current.remove(todo));
    if (result?.status === "failed") notify(result.message, "error");
    if (result?.status === "saved") notify("To-do deleted.", "success");
  }

  async function toggle(todo: Todo) {
    const result = await run((current) => current.setCompleted(todo, !todo.completed));
    if (result?.status === "failed") notify(result.message, "error");
  }

  return (
    <section className="todo-panel" aria-labelledby="todos-title">
      <header className="todo-heading">
        <h2 id="todos-title">To-dos</h2>
        <button ref={addButton} type="button" className="app-button app-button-primary"
          disabled={list.status !== "ready" || pending}
          onClick={(event) => openEditor(event.currentTarget)}>Add to-do</button>
      </header>
      {list.status === "loading" && <p role="status">Loading your to-dos…</p>}
      {list.status === "failed" && (
        <>
          <p role="alert">Could not load your to-dos. Check your connection and access.</p>
          <button type="button" className="home-login" disabled={pending} onClick={() => {
            setList({ status: "loading" });
            setAttempt((value) => value + 1);
          }}>Retry</button>
        </>
      )}
      {list.status === "ready" && (
        <>
          <div className="todo-fields todo-toolbar">
            <label>Sort by <select value={order} onChange={(event) => setOrder(event.target.value as SortOrder)}>
              <option value="created">Newest first</option>
              <option value="due">Due date</option>
              <option value="priority">Priority</option>
            </select></label>
            <label>Show <select value={filter} onChange={(event) => setFilter(event.target.value as TodoFilter)}>
              <option value="all">All</option>
              <option value="open">Incomplete</option>
              <option value="completed">Completed</option>
            </select></label>
          </div>
          {pending && !editor && <p role="status">Saving changes…</p>}
          <TodoList todos={visibleTodos(list.todos, order, filter)} pending={pending}
            onEdit={(todo, trigger) => openEditor(trigger, todo)} onDelete={remove} onToggle={toggle} />
        </>
      )}
      {editor && <TodoDialog
        todo={editor.todo} pending={pending} error={formError} onSave={save}
        onDismiss={() => setEditor(null)} returnFocus={editor.trigger} fallbackFocus={addButton}
      />}
    </section>
  );
}

type TodoListProps = {
  todos: Todo[];
  pending: boolean;
  onEdit: (todo: Todo, trigger: HTMLElement) => void;
  onDelete: (todo: Todo) => void;
  onToggle: (todo: Todo) => void;
};

function TodoList({ todos, pending, onEdit, onDelete, onToggle }: TodoListProps) {
  if (!todos.length) return <p>No to-dos match this view.</p>;
  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <li key={todo.id} className="todo-row" data-completed={todo.completed}>
          <div className="todo-row-content">
            <h3>{todo.title}</h3>
            {todo.description && <p className="todo-description">{todo.description}</p>}
            <p className="todo-meta">
              <span className="todo-status">{todo.completed ? "Completed" : "Incomplete"}</span>
              <span data-priority={todo.priority}>{todo.priority} priority</span>
              {todo.dueDate && <span>Due <time dateTime={todo.dueDate}>{todo.dueDate}</time></span>}
            </p>
          </div>
          <div className="todo-actions">
            <button type="button" className="app-button app-button-primary" disabled={pending} onClick={() => onToggle(todo)}>
              {todo.completed ? "Reopen" : "Mark complete"}
            </button>
            <button type="button" className="app-button" disabled={pending || todo.completed} onClick={(event) => onEdit(todo, event.currentTarget)}>Edit</button>
            <button type="button" className="app-button app-button-danger" disabled={pending} onClick={() => onDelete(todo)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
