import { SaxesParser } from "saxes";

const officialFeed = "https://news.hada.io/rss/news";
const allowedFeeds = new Set([officialFeed, "https://feeds.feedburner.com/geeknews-feed"]);
const maxBytes = 512 * 1024;

export function parseGeekNews(xml) {
  const parser = new SaxesParser({ xmlns: true });
  const atom = "http://www.w3.org/2005/Atom";
  const entries = [];
  const path = [];
  let format;
  let item;
  let itemDepth;
  let field;
  const fields = { title: "title", id: "id", guid: "id", link: "link", published: "publishedAt", pubDate: "publishedAt" };

  parser.on("doctype", () => { throw new Error("Unexpected document type"); });
  parser.on("opentag", (tag) => {
    path.push(tag.local);
    if (path.length === 1) {
      if (tag.local === "feed" && tag.uri === atom) format = "atom";
      if (tag.local === "rss" && !tag.uri) format = "rss";
    }
    if ((format === "atom" && path.join("/") === "feed/entry" && tag.uri === atom)
      || (format === "rss" && path.join("/") === "rss/channel/item" && !tag.uri)) {
      item = { title: "", link: "", id: "", publishedAt: "" };
      itemDepth = path.length;
    } else if (item && path.length === itemDepth + 1 && tag.uri === (format === "atom" ? atom : "")) {
      if (format === "atom" && tag.local === "link") {
        const rel = tag.attributes.rel?.value ?? "alternate";
        if (rel === "alternate" && !item.link) item.link = tag.attributes.href?.value ?? "";
      } else if (Object.hasOwn(fields, tag.local)) {
        field = fields[tag.local];
      }
    }
  });
  const append = (value) => { if (item && field) item[field] += value; };
  parser.on("text", append);
  parser.on("cdata", append);
  parser.on("closetag", () => {
    if (item && path.length === itemDepth + 1) field = undefined;
    if (item && path.length === itemDepth) {
      if (item.title.trim() && item.link.trim() && entries.length < 20) entries.push(item);
      item = undefined;
    }
    path.pop();
  });
  parser.write(xml).close();
  if (!format) throw new Error("Unexpected feed format");
  return entries;
}

async function boundedXml(response) {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Feed response has no body");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let xml = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return xml + decoder.decode();
      bytes += value.byteLength;
      if (bytes > maxBytes) throw new Error("Feed response exceeds size limit");
      xml += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel();
  }
}

export async function fetchGeekNews(fetcher = fetch) {
  const signal = AbortSignal.timeout(7000);
  let url = officialFeed;
  for (let count = 0; count < 3; count++) {
    const response = await fetcher(url, {
      redirect: "manual",
      signal,
      headers: { Accept: "application/atom+xml, application/rss+xml, text/xml" },
    });
    if (response.status >= 300 && response.status < 400) {
      await response.body?.cancel();
      const location = response.headers.get("location");
      if (!location) throw new Error("Missing feed redirect");
      url = new URL(location, url).href;
      if (!allowedFeeds.has(url)) throw new Error("Unapproved feed redirect");
      continue;
    }
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error("Feed upstream failed");
    }
    return parseGeekNews(await boundedXml(response));
  }
  throw new Error("Too many feed redirects");
}
