import type { FeedResult } from "./model";

export type FeedListing =
  | { status: "loading" }
  | { status: "failed" }
  | { status: "ready"; feed: FeedResult };

type FeedState = {
  start?: () => Promise<void>;
  retry?: () => Promise<void>;
};

export class FeedSession {
  #state: FeedState;
  #load: () => Promise<FeedResult>;
  #receive: (listing: FeedListing) => void;

  constructor(load: () => Promise<FeedResult>, receive: (listing: FeedListing) => void) {
    this.#load = load;
    this.#receive = receive;
    this.#state = { start: () => this.#fetch() };
  }

  start() {
    return this.#state.start?.();
  }

  retry() {
    return this.#state.retry?.();
  }

  stop() {
    this.#state = {};
  }

  async #fetch() {
    // The active loading state owns its response. Stopping or replacing it invalidates that response.
    const loading: FeedState = {};
    this.#state = loading;
    this.#receive({ status: "loading" });
    let listing: FeedListing;
    try {
      listing = { status: "ready", feed: await this.#load() };
    } catch {
      listing = { status: "failed" };
    }
    if (this.#state !== loading) return;
    this.#state = listing.status === "failed" || listing.feed.partial
      ? { retry: () => this.#fetch() }
      : {};
    this.#receive(listing);
  }
}
