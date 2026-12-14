import { createContext, useContext } from "react";

type ToastKind = "success" | "error";

export const ToastContext = createContext<{
  notify: (text: string, kind: ToastKind) => void;
  setTarget: (target: HTMLElement | null) => void;
} | null>(null);

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error("ToastProvider is missing.");
  return value;
}
