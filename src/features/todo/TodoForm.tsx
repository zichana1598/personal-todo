import { useId, type FormEvent } from "react";
import { priorities, type Todo, type TodoInput } from "./model";

type TodoFormProps = {
  todo?: Todo;
  pending: boolean;
  error: string | null;
  onSave: (input: TodoInput) => Promise<boolean>;
  onCancel: () => void;
};

export default function TodoForm({ todo, pending, error, onSave, onCancel }: TodoFormProps) {
  const errorId = useId();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    if (await onSave({
      title: String(fields.get("title") ?? ""),
      description: String(fields.get("description") ?? ""),
      priority: String(fields.get("priority") ?? ""),
      dueDate: String(fields.get("dueDate") ?? ""),
    })) form.reset();
  }

  return (
    <form className="todo-form" onSubmit={submit} aria-describedby={error ? errorId : undefined}>
      <h3>{todo ? "Edit to-do" : "Add a to-do"}</h3>
      <fieldset disabled={pending}>
        <label>Title <input name="title" defaultValue={todo?.title} required /></label>
        <label>Details <textarea name="description" defaultValue={todo?.description} rows={3} /></label>
        <div className="todo-fields">
          <label>Priority
            <select name="priority" defaultValue={todo?.priority ?? "medium"}>
              {priorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
            </select>
          </label>
          <label>Due date <input name="dueDate" type="date" defaultValue={todo?.dueDate} /></label>
        </div>
        <div className="todo-actions">
          <button className="home-login" type="submit">{todo ? "Save changes" : "Add to-do"}</button>
          {todo && <button className="home-login" type="button" onClick={onCancel}>Cancel</button>}
        </div>
      </fieldset>
      {error && <p id={errorId} role="alert">{error}</p>}
    </form>
  );
}
