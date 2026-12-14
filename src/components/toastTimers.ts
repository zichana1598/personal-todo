export function createToastTimers(expire: (id: number) => void) {
  const timers = new Map<number, ReturnType<typeof setTimeout>>();

  function cancel(id: number) {
    const timer = timers.get(id);
    if (timer !== undefined) clearTimeout(timer);
    timers.delete(id);
  }

  function remove(id: number) {
    cancel(id);
    expire(id);
  }

  return {
    schedule(id: number, kind: "success" | "error") {
      const oldest = timers.keys().next().value;
      if (timers.size >= 2 && oldest !== undefined) remove(oldest);
      timers.set(id, setTimeout(() => remove(id), kind === "error" ? 7000 : 4500));
    },
    cancel,
    clear() {
      for (const id of timers.keys()) cancel(id);
    },
  };
}
