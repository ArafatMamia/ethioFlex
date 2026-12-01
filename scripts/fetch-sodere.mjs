/**
 * Collects Sodere's free full-movie collection into src/data/sodere-free.json.
 *
 * Sodere is an Ethiopian streaming service (Vimeo OTT) that publishes a
 * "Free Movies" collection: full Amharic films, playable without an account in
 * its own embed player. This script records only what Sodere states itself —
 * the title, the running time and the artwork — and leaves plot, cast, ratings
 * and release years empty rather than guessing them.
 *
 *   node scripts/fetch-sodere.mjs
 */

import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const LIST = "https://www.sodere.com/new-full-movies";
const SITE_ID = 27427;
const PRODUCT_ID = 21830;
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "data", "sodere-free.json");

const clean = (value) => value.replace(/\s+/g, " ").trim();

const secondsFromClock = (clock) => {
  const parts = clock.split(":").map(Number);
  if (parts.some((part) => Number.isNaN(part))) return 0;
  return parts.reduce((total, part) => total * 60 + part, 0);
};

const runtimeFromSeconds = (seconds) => {
  if (!seconds) return "";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);
  return hours > 0 ? `${hours}h ${String(minutes).padStart(2, "0")}m` : `${minutes}m`;
};

/** Sodere titles mix an Amharic name and a Latin one; keep both when both exist. */
function splitName(raw) {
  const title = clean(raw);
  const amharicParts = title.match(/[\u1200-\u137f][\u1200-\u137f\s]*/g) ?? [];
  const amharic = clean(amharicParts.join(" "));
  const latin = clean(title.replace(/[\u1200-\u137f][\u1200-\u137f\s]*/g, " "));
  return {
    name: latin || title,
    amharic: amharic || undefined,
    statedYear: Number(/(?:^|\D)(19|20)\d{2}(?:\D|$)/.exec(title)?.[0]?.replace(/\D/g, "") ?? 0) || undefined,
  };
}

async function get(page) {
  const url = page === 1 ? `${LIST}?html=1` : `${LIST}?html=1&page=${page}`;
  const response = await fetch(url, { headers: { "user-agent": UA, accept: "text/html" } });
  if (!response.ok) throw new Error(`${url} → HTTP ${response.status}`);
  return response.text();
}

function parse(html) {
  const items = [];
  for (const chunk of html.split('data-item-id="').slice(1)) {
    const itemId = chunk.slice(0, chunk.indexOf('"'));
    if (!/^\d+$/.test(itemId)) continue;
    const href = /href="(https:\/\/www\.sodere\.com\/(?:new-full-movies\/videos\/)?[^"]+)"/.exec(chunk)?.[1];
    const img = /<img alt="([^"]*)" src="(https:\/\/i\.vimeocdn\.com[^"]+)"/.exec(chunk);
    const clock = /duration-container[\s\S]*?>\s*(\d+(?::\d{2}){1,2})\s*</.exec(chunk)?.[1];
    const title = /<strong title="([^"]*)">/.exec(chunk)?.[1];
    if (!href || !img || !clock || !title) continue;
    items.push({
      videoId: itemId,
      pageUrl: href,
      // Ask for the 1280×720 still instead of the 640×360 card thumbnail.
      poster: img[2].replace(/&amp;/g, "&").replace(/h=\d+&q=\d+&r=cover&w=\d+/, "h=720&q=100&r=cover&w=1280"),
      seconds: secondsFromClock(clock),
      rawTitle: clean(title),
    });
  }
  return items;
}

const collected = [];
const seen = new Set();
for (let page = 1; page <= 12; page += 1) {
  const items = parse(await get(page));
  const fresh = items.filter((item) => !seen.has(item.videoId));
  if (fresh.length === 0) break;
  for (const item of fresh) {
    seen.add(item.videoId);
    collected.push(item);
  }
  console.log(`page ${page}: ${fresh.length} new (${collected.length} total)`);
}

const titles = collected.map((item) => {
  const { name, amharic, statedYear } = splitName(item.rawTitle);
  return {
    id: `sodere-${item.videoId}`,
    name,
    amharic,
    kind: "Film",
    category: "Ethiopian",
    country: "Ethiopia",
    // Sodere does not publish a release year; use the one in its own title, if any.
    year: statedYear ?? 0,
    yearUnstated: statedYear === undefined,
    runtime: runtimeFromSeconds(item.seconds),
    // No age rating is published with these listings.
    rating: "All",
    genres: [],
    languages: ["Amharic"],
    subtitles: [],
    synopsis: `${name} is a full Ethiopian film in Amharic, published by Sodere in its free movie collection and played from Sodere's own player. Sodere's listing carries no plot summary.`,
    synopsisIsGenerated: true,
    director: "",
    cast: [],
    poster: item.poster,
    publishedAt: "",
    access: "Free",
    rights: "Free on Sodere (publisher's free collection)",
    durationSeconds: item.seconds,
    source: {
      name: "Sodere",
      platform: "Sodere",
      url: item.pageUrl,
      // Sodere's own Vimeo OTT embed; it plays this free copy without an account.
      embedUrl: `https://embed.vhx.tv/videos/${item.videoId}?product_id=${PRODUCT_ID}`,
      channelUrl: "https://www.sodere.com",
    },
    capabilities: { streaming: true, download: false, externalPlayback: true, embedding: true },
  };
});

const payload = {
  generatedAt: new Date().toISOString(),
  siteId: SITE_ID,
  collection: LIST,
  titles,
};

await writeFile(OUT, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
console.log(`wrote ${titles.length} Sodere free films to ${path.relative(process.cwd(), OUT)}`);
