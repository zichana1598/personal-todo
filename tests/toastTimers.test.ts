import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createToastTimers } from "../src/components/toastTimers";

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

it("expires success sooner than error and removes each notification once", () => {
  const expire = vi.fn();
  const timers = createToastTimers(expire);
  timers.schedule(1, "success");
  timers.schedule(2, "error");
  vi.advanceTimersByTime(4500);
  expect(expire.mock.calls).toEqual([[1]]);
  vi.advanceTimersByTime(2500);
  expect(expire.mock.calls).toEqual([[1], [2]]);
});

it("evicts the oldest toast, supports dismissal, and cleans up on unmount", () => {
  const expire = vi.fn();
  const timers = createToastTimers(expire);
  timers.schedule(1, "error");
  timers.schedule(2, "success");
  timers.schedule(3, "success");
  expect(expire.mock.calls).toEqual([[1]]);
  timers.cancel(2);
  timers.clear();
  vi.advanceTimersByTime(7000);
  expect(expire.mock.calls).toEqual([[1]]);
});
