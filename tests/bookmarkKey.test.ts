import { webcrypto } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { bookmarkKey } from "../src/features/bookmarks/store";
import { articleUrl } from "../src/features/news/model";

afterEach(() => vi.unstubAllGlobals());

it.each([
  ["https://example.com/story?utm_source=feed#part", "https://example.com/story"],
  ["https://example.com/뉴스?id=42&fbclid=tracking", "https://example.com/%EB%89%B4%EC%8A%A4?id=42"],
])("matches the previous document ID without crypto.subtle (%s)", async (url, normalizedUrl) => {
  vi.stubGlobal("crypto", {});
  expect(globalThis.crypto.subtle).toBeUndefined();
  expect(articleUrl(url)).toBe(normalizedUrl);

  const previousHash = await webcrypto.subtle.digest("SHA-256", new TextEncoder().encode(normalizedUrl));
  const previousKey = Buffer.from(previousHash).toString("hex").toUpperCase();
  const key = bookmarkKey(normalizedUrl);
  expect(key).toMatch(/^[0-9A-F]{64}$/);
  expect(key).toBe(previousKey);
});
