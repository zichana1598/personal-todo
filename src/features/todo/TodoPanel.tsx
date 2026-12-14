import { useEffect, useRef, useState } from "react";
import { getFirestore } from "firebase/firestore";
import { getFirebaseApp } from "../../firebase";
import type { TodoResult } from "./commands";
import { firestoreTodoStore } from "./firestoreTodoStore";
import type { Todo, TodoInput } from "./model";
import { TodoService } from "./service";
import { visibleTodos, type SortOrder, type TodoFilter } from "./sorting";
import TodoForm from "./TodoForm";
import "./todo.css";

type Listing = { status: "loading" | "failed" } | { status: "ready"; todos: Todo[] };

export default function TodoPanel({ uid }: { uid: string }) {
  const service = useRef<TodoService | null>(null);
  const inFlight = useRef(false);
  const [list, setList] = useState<Listing>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState<Todo | undefined>();
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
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

  async function run(
    task: (current: TodoService) => Promise<TodoResult>,
    setError: (message: string | null) => void,
  ) {
    if (!service.current || inFlight.current) return false;
    inFlight.current = true;
    setPending(true);
    setError(null);
    try {
      const result = await task(service.current);
      if ("message" in result) setError(result.message);
      return result.status === "saved";
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  function selectForEdit(todo?: Todo) {
    setFormError(null);
    setEditing(todo);
  }

  async function save(input: TodoInput) {
    const current = editing && list.status === "ready"
      ? list.todos.find((todo) => todo.id === editing.id)
      : editing;
    if (editing && !current) {
      setFormError("This to-do no longer exists.");
      return false;
    }
    const saved = await run((currentService) => currentService.save(input, current), setFormError);
    if (saved) selectForEdit();
    return saved;
  }

  async function remove(todo: Todo) {
    if (!window.confirm("Delete this to-do?")) return;
    const removed = await run((currentService) => currentService.remove(todo), setActionError);
    if (removed && editing?.id === todo.id) selectForEdit();
  }

  return (
    <section className="todo-panel" aria-labelledby="todos-title">
      <h2 id="todos-title">To-dos</h2>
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
          <TodoForm key={editing?.id ?? "new"} todo={editing} pending={pending}
            error={formError} onSave={save} onCancel={() => selectForEdit()} />
          <div className="todo-fields">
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
          {pending && <p role="status">Saving changes…</p>}
          {actionError && <p role="alert">{actionError}</p>}
          <TodoList todos={visibleTodos(list.todos, order, filter)} pending={pending}
            onEdit={selectForEdit} onDelete={remove} onToggle={(todo) => {
              void run((current) => current.setCompleted(todo, !todo.completed), setActionError);
            }} />
        </>
      )}
    </section>
  );
}

type TodoListProps = {
  todos: Todo[];
  pending: boolean;
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  onToggle: (todo: Todo) => void;
};

function TodoList({ todos, pending, onEdit, onDelete, onToggle }: TodoListProps) {
  if (!todos.length) return <p>No to-dos match this view.</p>;
  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <li key={todo.id}>
          <h3>{todo.title}</h3>
          {todo.description && <p className="todo-description">{todo.description}</p>}
          <p>{todo.completed ? "Completed" : "Incomplete"} · {todo.priority} priority
            {todo.dueDate && <> · Due <time dateTime={todo.dueDate}>{todo.dueDate}</time></>}
          </p>
          <div className="todo-actions">
            <button type="button" className="home-login" disabled={pending} onClick={() => onToggle(todo)}>
              {todo.completed ? "Reopen" : "Mark complete"}
            </button>
            <button type="button" className="home-login" disabled={pending || todo.completed} onClick={() => onEdit(todo)}>Edit</button>
            <button type="button" className="home-login" disabled={pending} onClick={() => onDelete(todo)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
