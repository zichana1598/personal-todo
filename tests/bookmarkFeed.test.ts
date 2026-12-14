import { expect, it, vi } from "vitest";
import { createBookmarkFeed } from "../src/features/bookmarks/bookmarkFeed";
import type { Bookmark } from "../src/features/bookmarks/store";

const article: Bookmark = {
  id: "db-key", providerId: "geeknews", externalId: "1", title: "Example", url: "https://news.hada.io/topic?id=1",
};

function source() {
  const stops = vi.fn();
  const watch = vi.fn<(receive: (entries: Bookmark[]) => void, fail: () => void) => () => void>()
    .mockReturnValue(stops);
  return { watch, stops, feed: createBookmarkFeed(watch) };
}

it("fans out save and deletion snapshots to independent views from one subscription", () => {
  const { watch, stops, feed } = source();
  const status = vi.fn();
  const actions = vi.fn();
  const unsubscribeStatus = feed.subscribe(() => status(feed.getSnapshot().status));
  const unsubscribeActions = feed.subscribe(() => {
    const snapshot = feed.getSnapshot();
    actions(snapshot.status === "ready" && snapshot.entries.some((entry) => entry.url === article.url));
  });

  expect(watch).toHaveBeenCalledOnce();
  const [receive] = watch.mock.calls[0];
  receive([article]);
  expect(status).toHaveBeenCalledWith("ready");
  expect(actions).toHaveBeenLastCalledWith(true);
  unsubscribeStatus();
  receive([]);
  expect(actions).toHaveBeenLastCalledWith(false);
  expect(status).toHaveBeenCalledOnce();
  expect(stops).not.toHaveBeenCalled();
  unsubscribeActions();
  expect(stops).toHaveBeenCalledOnce();
  receive([article]);
  expect(feed.getSnapshot()).toEqual({ status: "loading" });
});

it("retries a failed source once and ignores notifications from the old connection", () => {
  const { watch, stops, feed } = source();
  const notify = vi.fn();
  const unsubscribe = feed.subscribe(notify);
  const [firstReceive, fail] = watch.mock.calls[0];
  feed.retry();
  expect(watch).toHaveBeenCalledOnce();
  fail();
  expect(feed.getSnapshot()).toEqual({ status: "failed" });
  feed.retry();
  feed.retry();
  expect(stops).toHaveBeenCalledOnce();
  expect(watch).toHaveBeenCalledTimes(2);

  firstReceive([article]);
  fail();
  expect(feed.getSnapshot()).toEqual({ status: "loading" });
  watch.mock.calls[1][0]([article]);
  expect(feed.getSnapshot()).toEqual({ status: "ready", entries: [article] });
  expect(notify).toHaveBeenCalledTimes(3);
  unsubscribe();
});

it("does not publish the released account's bookmarks to a different UID feed", () => {
  const first = source();
  const second = source();
  const stop = first.feed.subscribe(vi.fn());
  const otherAccount = vi.fn();
  const stopSecond = second.feed.subscribe(otherAccount);
  stop();
  first.watch.mock.calls[0][0]([article]);
  expect(otherAccount).not.toHaveBeenCalled();
  expect(second.feed.getSnapshot()).toEqual({ status: "loading" });
  second.watch.mock.calls[0][0]([]);
  expect(second.feed.getSnapshot()).toEqual({ status: "ready", entries: [] });
  stopSecond();
});
