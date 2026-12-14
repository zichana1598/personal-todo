import { createServer } from "node:http";
import { fetchGeekNews } from "./geeknews.mjs";

let cached;
let pending;

function getFeed() {
  if (cached && cached.expires > Date.now()) return Promise.resolve(cached.entries);
  pending ??= fetchGeekNews().then((entries) => {
    cached = { entries, expires: Date.now() + 120_000 };
    return entries;
  }).finally(() => { pending = undefined; });
  return pending;
}

const host = process.env.NEWS_HOST || "127.0.0.1";
const port = Number(process.env.NEWS_PORT || "8787");

createServer(async (request, response) => {
  if (request.url !== "/api/news/geeknews") {
    response.writeHead(404).end();
    return;
  }
  if (request.method !== "GET") {
    response.writeHead(405, { Allow: "GET" }).end();
    return;
  }
  const headers = { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff" };
  try {
    const entries = await getFeed();
    response.writeHead(200, { ...headers, "Cache-Control": "public, max-age=60" })
      .end(JSON.stringify(entries));
  } catch (error) {
    const status = error instanceof Error && error.name === "TimeoutError" ? 504 : 502;
    response.writeHead(status, { ...headers, "Cache-Control": "no-store" })
      .end(JSON.stringify({ error: "GeekNews feed is unavailable." }));
  }
}).listen(port, host, () => console.info(`GeekNews relay listening on http://${host}:${port}`));
