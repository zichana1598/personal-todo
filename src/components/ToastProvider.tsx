import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ToastContext } from "./toastContext";
import { createToastTimers } from "./toastTimers";

type Toast = { id: number; text: string; kind: "success" | "error" };

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const nextId = useRef(0);
  const [timers] = useState(() => createToastTimers((id) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  }));
  const active = useRef(false);

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      timers.clear();
    };
  }, [timers]);

  const dismiss = (id: number) => {
    timers.cancel(id);
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  };

  const notify = useCallback((text: string, kind: Toast["kind"]) => {
    if (!active.current) return;
    const id = ++nextId.current;
    timers.schedule(id, kind);
    setToasts((previous) => [...previous, { id, text, kind }]);
  }, [timers]);

  const context = useMemo(() => ({ notify, setTarget }), [notify]);

  return (
    <ToastContext value={context}>
      {children}
      {createPortal(
        <div className="toast-stack" aria-label="Notifications">
          {toasts.map(({ id, text, kind }) => (
            <div className="toast" data-kind={kind} key={id}>
              <span role={kind === "error" ? "alert" : "status"}>{text}</span>
              <button type="button" className="app-button icon-button" aria-label="Dismiss notification"
                onClick={() => dismiss(id)}>×</button>
            </div>
          ))}
        </div>,
        target ?? document.body,
      )}
    </ToastContext>
  );
}
