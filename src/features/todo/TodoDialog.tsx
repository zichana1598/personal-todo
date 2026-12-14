import { useId, useLayoutEffect, useRef, type MouseEvent, type RefObject } from "react";
import { useToast } from "../../components/toastContext";
import type { Todo, TodoInput } from "./model";
import TodoForm from "./TodoForm";

type Props = {
  todo?: Todo;
  pending: boolean;
  error: string | null;
  onSave: (input: TodoInput) => Promise<void>;
  onDismiss: () => void;
  returnFocus: HTMLElement | null;
  fallbackFocus: RefObject<HTMLButtonElement | null>;
};

export default function TodoDialog({ todo, pending, error, onSave, onDismiss, returnFocus, fallbackFocus }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const toastTarget = useRef<HTMLDivElement>(null);
  const pressedBackdrop = useRef(false);
  const titleId = useId();
  const { setTarget } = useToast();

  useLayoutEffect(() => {
    const element = dialog.current!;
    const fallback = fallbackFocus.current;
    element.showModal();
    element.querySelector<HTMLInputElement>('input[name="title"]')?.focus();
    setTarget(toastTarget.current);
    return () => {
      element.close();
      setTarget(null);
      const trigger = returnFocus?.isConnected && !returnFocus.matches(":disabled") ? returnFocus : fallback;
      if (trigger?.isConnected) trigger.focus();
    };
  }, [fallbackFocus, returnFocus, setTarget]);

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (!pending && pressedBackdrop.current && event.target === event.currentTarget) onDismiss();
    pressedBackdrop.current = false;
  }

  return (
    <dialog ref={dialog} className="todo-dialog" aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onDismiss();
      }}
      onPointerDown={(event) => { pressedBackdrop.current = event.target === event.currentTarget; }}
      onClick={closeOnBackdrop}
    >
      <div className="todo-dialog-card">
        <header className="todo-heading">
          <h3 id={titleId}>{todo ? "Edit to-do" : "Add a to-do"}</h3>
          <button type="button" className="app-button icon-button" aria-label="Close" disabled={pending}
            onClick={onDismiss}>×</button>
        </header>
        <TodoForm todo={todo} pending={pending} error={error} onSave={onSave} onCancel={onDismiss} />
        {pending && <p role="status">Saving changes…</p>}
      </div>
      <div ref={toastTarget} />
    </dialog>
  );
}
