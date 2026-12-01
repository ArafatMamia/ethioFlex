#!/usr/bin/env node
/**
 * EthioFlex catalog aggregator.
 *
 * Pulls real, publicly listed films from channels and archives that publish
 * their own titles for free, normalises them, and writes src/data/aggregated.json.
 * EthioFlex never hosts a film: every entry keeps its source page, embed URL and
 * a link back to the original platform.
 *
 * Run with:  npm run aggregate
 *
 * Sources are YouTube channels that publish full films for free (public RSS
 * feed, no API key and no scraping of search results). The Internet Archive is
 * deliberately not used: its `feature_films` collection mixes public-domain
 * titles with unauthorised uploads of copyrighted films.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = resolve(ROOT, "src/data/aggregated.json");

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

/**
 * channelId is the canonical UC… id; `user` covers legacy channel names whose
 * channel page is not resolvable without a session.
 */
const SOURCES = [
  {
    platform: "YouTube",
    name: "Addis Movies",
    channelId: "UCbx5RZUPNXdQ5_PAIOGoe0Q",
    url: "https://www.youtube.com/@addismoviesethiopia",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
    rights: "Official publisher upload",
  },
  {
    platform: "YouTube",
    name: "Addis Films",
    channelId: "UCXjOPiUis9mk5SndgPn1qzA",
    url: "https://www.youtube.com/channel/UCXjOPiUis9mk5SndgPn1qzA",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
    rights: "Official publisher upload",
  },
  {
    platform: "YouTube",
    name: "ebs cinema",
    channelId: "UCStExYm_0fiJXgLZwDjqrvQ",
    url: "https://www.youtube.com/channel/UCStExYm_0fiJXgLZwDjqrvQ",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Diskur Tube",
    channelId: "UCLJOJdQLs6yboF2kH3-BSmQ",
    url: "https://www.youtube.com/channel/UCLJOJdQLs6yboF2kH3-BSmQ",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Negus Film",
    channelId: "UCdEbwGA03c8rum00Izvp3eA",
    url: "https://www.youtube.com/channel/UCdEbwGA03c8rum00Izvp3eA",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  // Verified production and distribution channels: each describes itself as a film
  // producer or distributor, unlike TV networks and archive-style re-upload channels.
  {
    platform: "YouTube",
    name: "Arada Movies",
    channelId: "UClE5X8V_7GJykqzYDARQjwg",
    url: "https://www.youtube.com/channel/UClE5X8V_7GJykqzYDARQjwg",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Tadias Film",
    channelId: "UCCxhXl3d_gdevIoGk681lJg",
    url: "https://www.youtube.com/channel/UCCxhXl3d_gdevIoGk681lJg",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
    rights: "Official distributor upload",
  },
  {
    platform: "YouTube",
    name: "Zenbaba Film",
    channelId: "UCSobISNWx21Ya3PmSYSXh5w",
    url: "https://www.youtube.com/channel/UCSobISNWx21Ya3PmSYSXh5w",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Habesha Trill",
    channelId: "UCh19JT68BWozmPFr4TeRcvw",
    url: "https://www.youtube.com/channel/UCh19JT68BWozmPFr4TeRcvw",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Maya Film Production",
    channelId: "UCINp2J7JKd6tSxkAhbZu6mQ",
    url: "https://www.youtube.com/channel/UCINp2J7JKd6tSxkAhbZu6mQ",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Nahom Multimedia",
    channelId: "UCTI6Yhxq82WdV0ALk-tbrbg",
    url: "https://www.youtube.com/channel/UCTI6Yhxq82WdV0ALk-tbrbg",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Majete Entertainment",
    channelId: "UCs1wpROcUaFPZtTcbyQmzew",
    url: "https://www.youtube.com/channel/UCs1wpROcUaFPZtTcbyQmzew",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Haya Hulet Cinema",
    channelId: "UC_fraA-5QsKzx6ODoc9c4aQ",
    url: "https://www.youtube.com/channel/UC_fraA-5QsKzx6ODoc9c4aQ",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
    rights: "Official distributor upload",
  },
  {
    platform: "YouTube",
    name: "Eliana Entertainment",
    channelId: "UCruv9OaFDfgfFyTnA2P5PhQ",
    url: "https://www.youtube.com/channel/UCruv9OaFDfgfFyTnA2P5PhQ",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Elias Workneh Studio",
    channelId: "UCl7VWOVvR_gRGXg6QPLEDQw",
    url: "https://www.youtube.com/channel/UCl7VWOVvR_gRGXg6QPLEDQw",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Eskis Films",
    channelId: "UCLVw1ToxVaZo9cdoYNN-fhA",
    url: "https://www.youtube.com/channel/UCLVw1ToxVaZo9cdoYNN-fhA",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Fikat Films",
    channelId: "UCB56WFSB478sh5-kxPkoVnw",
    url: "https://www.youtube.com/channel/UCB56WFSB478sh5-kxPkoVnw",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Fikreselassie Entertainment",
    channelId: "UC_eXbXlF09A9FzY5_a-VYAA",
    url: "https://www.youtube.com/channel/UC_eXbXlF09A9FzY5_a-VYAA",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Marza Cinema",
    channelId: "UCc3mzWVzaZzkh7W21erfnNA",
    url: "https://www.youtube.com/channel/UCc3mzWVzaZzkh7W21erfnNA",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Mlikit Media",
    channelId: "UClYehgGvOC8nPWbYjATCOug",
    url: "https://www.youtube.com/channel/UClYehgGvOC8nPWbYjATCOug",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "MAMA Media",
    channelId: "UC1Ym1udSHTNc1yK-93YfO4A",
    url: "https://www.youtube.com/channel/UC1Ym1udSHTNc1yK-93YfO4A",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Lalibela Entertainment",
    channelId: "UCPlsvDIKPbA46k8GsuipA_w",
    url: "https://www.youtube.com/channel/UCPlsvDIKPbA46k8GsuipA_w",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Taza Cinema",
    channelId: "UCZ2RLf5PU-QvzW6UWIBeQPA",
    url: "https://www.youtube.com/channel/UCZ2RLf5PU-QvzW6UWIBeQPA",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Bsola Entertainment",
    channelId: "UCiKuBjyKIBdeoA9kKSoQrtQ",
    url: "https://www.youtube.com/channel/UCiKuBjyKIBdeoA9kKSoQrtQ",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Ardi Entertainment",
    channelId: "UCoFXlZbEXhpah58i3xFgMeQ",
    url: "https://www.youtube.com/channel/UCoFXlZbEXhpah58i3xFgMeQ",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Nolawicinema",
    channelId: "UCPI86S4qKbmixh44REXlQqA",
    url: "https://www.youtube.com/channel/UCPI86S4qKbmixh44REXlQqA",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Betayoo Cinema",
    channelId: "UCz2IIYOBJ-xg0nETkL99wgw",
    url: "https://www.youtube.com/channel/UCz2IIYOBJ-xg0nETkL99wgw",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Marken Entertainment",
    channelId: "UCKPDFZFMU70XKaiMn3uM6rQ",
    url: "https://www.youtube.com/channel/UCKPDFZFMU70XKaiMn3uM6rQ",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Wez Wez Movies",
    channelId: "UCQJAklW97_vWe1IcU37UQ0Q",
    url: "https://www.youtube.com/channel/UCQJAklW97_vWe1IcU37UQ0Q",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "EPHREM MULTIMEDIA",
    channelId: "UCS_mX_UVBv6oDMPyTZZ0tLA",
    url: "https://www.youtube.com/channel/UCS_mX_UVBv6oDMPyTZZ0tLA",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Netsebraq Media",
    channelId: "UCsgwJqcvme0NsrVJl7bfsVg",
    url: "https://www.youtube.com/channel/UCsgwJqcvme0NsrVJl7bfsVg",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Piyasa Cinema",
    channelId: "UCxskRAKmeh_v5zBBibdHLZA",
    url: "https://www.youtube.com/channel/UCxskRAKmeh_v5zBBibdHLZA",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "TEWANAY TV",
    channelId: "UCoeRZ263DamR9q51t6vLyxA",
    url: "https://www.youtube.com/channel/UCoeRZ263DamR9q51t6vLyxA",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Sodere TV",
    channelId: "UCCTKQkoq2QGvozo-z8RJ_WQ",
    url: "https://www.youtube.com/channel/UCCTKQkoq2QGvozo-z8RJ_WQ",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Old Amharic Movies",
    channelId: "UC8Gshp7MMc_fyC5Cv6_ABSQ",
    url: "https://www.youtube.com/channel/UC8Gshp7MMc_fyC5Cv6_ABSQ",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
    rights: "Channel upload",
  },
  {
    platform: "YouTube",
    name: "Amharic movies",
    channelId: "UCh6FNxYrwGv8X2Yg4qMkkHA",
    url: "https://www.youtube.com/channel/UCh6FNxYrwGv8X2Yg4qMkkHA",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
    rights: "Channel upload",
  },
  {
    platform: "YouTube",
    name: "Sunshine Media",
    channelId: "UC2jGngYzA-CK4Ibm3Sa8g8A",
    url: "https://www.youtube.com/channel/UC2jGngYzA-CK4Ibm3Sa8g8A",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Afran Studio",
    channelId: "UC4MHylGQ7dDF6_tuhrjxdWA",
    url: "https://www.youtube.com/channel/UC4MHylGQ7dDF6_tuhrjxdWA",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Habesha Films",
    channelId: "UC9QSqupJD4EfGbVFrziBXiw",
    url: "https://www.youtube.com/channel/UC9QSqupJD4EfGbVFrziBXiw",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
    rights: "Channel upload",
  },
  {
    platform: "YouTube",
    name: "AmharicTV",
    channelId: "UCKD57855QRn9Zebj58Elqrw",
    url: "https://www.youtube.com/channel/UCKD57855QRn9Zebj58Elqrw",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
    rights: "Channel upload",
  },
  {
    platform: "YouTube",
    name: "Salkan Tube",
    channelId: "UCeSfsWwgOmCg7AjR_0SEOuw",
    url: "https://www.youtube.com/channel/UCeSfsWwgOmCg7AjR_0SEOuw",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Coffee Cinema",
    channelId: "UC7aXiC0OldY2YCXd_i-RJpg",
    url: "https://www.youtube.com/channel/UC7aXiC0OldY2YCXd_i-RJpg",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Engocha cinema",
    channelId: "UC82vhmtk4WS9Ed_6FQkqTbA",
    url: "https://www.youtube.com/@Engochacinema",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Libe Cinema",
    channelId: "UCfsrIelpyNIJsuZz6ZStuBQ",
    url: "https://www.youtube.com/@Libe_Cinema",
    category: "Ethiopian",
    country: "Ethiopia",
    language: "Amharic",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Shemaroo Movies",
    channelId: "UCBOmfqgTZi7yDp4-3Lr_3lA",
    url: "https://www.youtube.com/@ShemarooMovies",
    category: "Bollywood",
    country: "India",
    language: "Hindi",
    limit: 500,
    maxPages: 60,
  },
  {
    platform: "YouTube",
    name: "Ultra Action Hits",
    channelId: "UCkl4PpjvRdCYThDPDlfzcQQ",
    url: "https://www.youtube.com/channel/UCkl4PpjvRdCYThDPDlfzcQQ",
    category: "Bollywood",
    country: "India",
    language: "Hindi",
    limit: 500,
    maxPages: 60,
  },
];

/**
 * Silent-era films (pre-1929) from the Internet Archive. They are public domain
 * by age, which is why the query stops at 1928. Later decades in `feature_films`
 * are a mix of public-domain titles and unauthorised uploads, so they are skipped.
 */
const ARCHIVE_SOURCES = [
  {
    name: "Internet Archive",
    category: "Hollywood",
    country: "United States",
    language: "English",
    // Pre-1929 films are public domain by age, so the uploader's rights do not matter.
    query:
      "collection:feature_films AND mediatype:movies AND year:[1900 TO 1928] AND downloads:[25000 TO *]",
    limit: 500,
  },
];

/** A title must look like a complete film, not an episode, clip or trailer. */
const FILM_SIGNAL = /full\b.*\b(movie|film)|ሙሉ\s*ፊልም|feature\s*film|documentary|\b(movie|film|ፊልም)\b/i;
const REJECT =
  /\b(trailer|teaser|promo|clip|scene|song|music video|shorts?|reaction|interview|behind the scenes|making of|highlights|recap|compilation|podcast)\b|ክፍል|\bpart\s*\d+|episode\s*\d+|E\d{1,3}\b|[▶►]\s*\d+\s*$/i;
/** Keeps the catalog family-friendly. */
const BLOCK =
  /\b(sex|nude|naked|erotic|porn|xxx|adult|seduce|mistress|escort|strip|virgin|rape|lust)\b/i;

const GENRE_HINTS = [
  ["Comedy", /\b(comedy|comic|funny|አስቂኝ)\b/i],
  ["Drama", /\b(drama|ድራማ)\b/i],
  ["Romance", /\b(romance|romantic|love story|ፍቅር)\b/i],
  ["Action", /\b(action|fight|war|ድርጊት)\b/i],
  ["Thriller", /\b(thriller|suspense|crime)\b/i],
  ["Family", /\b(family|kids|children|ልጆች)\b/i],
  ["Documentary", /\b(documentary|docu|ዘጋቢ)\b/i],
  ["History", /\b(history|historical|ታሪክ)\b/i],
  ["Faith", /\b(gospel|church|orthodox|መንፈሳዊ|ወንጌል)\b/i],
  ["Music", /\b(music|concert|album)\b/i],
];

const ETHIOPIC = /[\u1200-\u137f]/;

/** Prefer a year in brackets ("Death Race 2000 (1975)") over a title number. */
function yearFromTitle(title) {
  const bracketed = title.match(/\(\s*(19[2-9]\d|20[0-2]\d)\s*\)/);
  if (bracketed) return Number(bracketed[1]);
  const years = title.match(/\b(19[2-9]\d|20[0-2]\d)\b/g);
  return years ? Number(years[years.length - 1]) : undefined;
}

const decode = (value) =>
  value
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const clean = (value) =>
  decode(value ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/#[\p{L}\p{N}_]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const slug = (value) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

function synopsis(description, name, source) {
  const text = clean(description)
    .replace(/unauthori[sz]ed.*$/i, "")
    .replace(/copyright\s*©.*$/i, "")
    .replace(/welcome to [^.!?]*?(channel|youtube)[^.!?]*[.!?]?/gi, " ")
    .replace(/we (deliver|bring|share)[^.!?]*[.!?]?/gi, " ")
    .replace(/\b(watch|subscribe|like|share)\b.*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
  const repeatsTitle = text.toLowerCase().startsWith(name.toLowerCase().slice(0, 24));
  if (text.length < 40 || repeatsTitle) {
    return {
      text: `${name} — a free full-length Amharic film published by its original Ethiopian channel.`,
      generated: true,
    };
  }
  if (text.length <= 280) return { text, generated: false };
  const cut = text.slice(0, 280);
  return {
    text: `${cut.slice(0, Math.max(cut.lastIndexOf(".") + 1, cut.lastIndexOf(" "))).trim()}…`,
    generated: false,
  };
}

function tidyTitle(raw, source) {
  let title = clean(raw);
  const channel = new RegExp(`\\s*[-–|]\\s*${source.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "i");
  title = title
    .replace(channel, "")
    .replace(/\s*[|·]\s*(official\s+)?full\s+(film|movie)\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
  return title;
}

function nativeTitle(title) {
  if (!ETHIOPIC.test(title)) return undefined;
  const leading = title.match(/^([\u1200-\u137f][\u1200-\u137f\s,.'’!?0-9]*)/);
  if (!leading) return undefined;
  const ethiopic = leading[1]
    .replace(/ሙሉ\s*ፊልም/g, "")
    .replace(/[\s,]+/g, " ")
    .trim();
  return ethiopic.length > 1 ? ethiopic : undefined;
}

function parseEntries(xml) {
  const entries = [];
  const blocks = xml.split("<entry>").slice(1);
  for (const block of blocks) {
    const videoId = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
    const title = block.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    const published = block.match(/<published>([^<]+)<\/published>/)?.[1];
    const description = block.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1];
    if (!videoId || !title) continue;
    entries.push({
      videoId,
      title: clean(title),
      description: description ?? "",
      published: published ?? "",
    });
  }
  return entries;
}

async function withRetry(task, attempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, attempt * 1200));
    }
  }
  throw lastError;
}

async function feedUrl(source) {
  const param = source.channelId ? `channel_id=${source.channelId}` : `user=${source.user}`;
  return withRetry(async () => {
    const response = await fetch(`https://www.youtube.com/feeds/videos.xml?${param}`, {
      headers: { "user-agent": UA, "accept-language": "en" },
    });
    if (!response.ok) throw new Error(`feed ${source.name}: HTTP ${response.status}`);
    const xml = await response.text();
    if (!xml.includes("<entry>")) throw new Error(`feed ${source.name}: no entries`);
    return parseEntries(xml);
  });
}

/** Strict fetching rules: only popular, long, embeddable publisher uploads. */
const MIN_VIEWS = 50_000;
const MIN_SECONDS = 30 * 60;
const MIN_LIKES = 100;
/** Archive measures downloads, not views: every pre-1929 feature is under 100k (The Ten Commandments has 78k). */
const MIN_ARCHIVE_DOWNLOADS = 25_000;

const STATS_CACHE_PATH = resolve(ROOT, ".yt-stats.json");
const LISTING_CACHE_PATH = resolve(ROOT, ".yt-listing.json");
const STATS_TTL = 14 * 24 * 60 * 60 * 1000;
const LISTING_TTL = 3 * 24 * 60 * 60 * 1000;
let statsCache = {};
let listingCache = {};
let watchFailures = 0;
let watchBlocked = false;

async function loadStatsCache() {
  try {
    statsCache = JSON.parse(await readFile(STATS_CACHE_PATH, "utf8"));
  } catch {
    statsCache = {};
  }
}

async function saveStatsCache() {
  try {
    await writeFile(STATS_CACHE_PATH, JSON.stringify(statsCache));
  } catch {
    // A missing cache only costs extra requests next run.
  }
}

async function loadListingCache() {
  try {
    listingCache = JSON.parse(await readFile(LISTING_CACHE_PATH, "utf8"));
  } catch {
    listingCache = {};
  }
}

async function saveListingCache() {
  try {
    await writeFile(LISTING_CACHE_PATH, JSON.stringify(listingCache));
  } catch {
    // A missing cache only costs extra requests next run.
  }
}

const isFresh = (entry) =>
  Boolean(entry) &&
  Date.now() - (entry.at ?? 0) < STATS_TTL &&
  entry.views !== undefined &&
  entry.seconds !== undefined;

/** oEmbed answers 200 for public, embeddable videos and 401 when embedding is disabled. */
async function oembedState(videoId) {
  const target = encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`);
  const response = await fetch(`https://www.youtube.com/oembed?url=${target}&format=json`, {
    headers: { "user-agent": UA, "accept-language": "en" },
  });
  if (response.status === 200) return "embeddable";
  if (response.status === 401 || response.status === 403) return "no-embed";
  return "unavailable";
}

/** Likes and exact counters live on the watch page, which YouTube throttles on bulk runs. */
async function watchStats(videoId) {
  const response = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
    headers: { "user-agent": UA, "accept-language": "en" },
  });
  if (!response.ok) throw new Error(`watch ${videoId}: HTTP ${response.status}`);
  const html = await response.text();
  const number = (pattern) => {
    const match = html.match(pattern);
    return match ? Number(match[1]) : undefined;
  };
  const seconds = number(/"lengthSeconds":"(\d+)"/);
  const views = number(/"viewCount":"(\d+)"/);
  // Consent or bot-check pages carry none of these, so they must not be read as "unavailable".
  if (seconds === undefined && views === undefined) return null;
  return {
    playable: /"playabilityStatus":\{"status":"([A-Z_]+)"/.exec(html)?.[1] === "OK",
    embeddable: /"playableInEmbed":(true|false)/.exec(html)?.[1] === "true",
    familySafe: /"isFamilySafe":(true|false)/.exec(html)?.[1] !== "false",
    seconds,
    views,
    likes: number(/"likeCount":"?(\d+)/),
  };
}

/** Cached, rate-limit tolerant check of one candidate. */
async function inspectVideo(entry) {
  const cached = statsCache[entry.videoId];
  if (isFresh(cached)) return cached;

  const state = await oembedState(entry.videoId);
  const stats = {
    playable: state !== "unavailable",
    embeddable: state === "embeddable",
    familySafe: true,
    seconds: entry.seconds,
    views: entry.views,
    likes: undefined,
    at: Date.now(),
  };

  if (stats.playable && stats.embeddable && !watchBlocked) {
    try {
      await new Promise((resolveDelay) => setTimeout(resolveDelay, 250));
      const watch = await watchStats(entry.videoId);
      watchFailures = 0;
      if (watch) {
        stats.seconds = watch.seconds ?? stats.seconds;
        stats.views = watch.views ?? stats.views;
        stats.likes = watch.likes;
        stats.familySafe = watch.familySafe;
      }
    } catch {
      watchFailures += 1;
      if (watchFailures >= 5) watchBlocked = true;
    }
  }

  statsCache[entry.videoId] = stats;
  return stats;
}

function formatRuntime(seconds) {
  if (!seconds) return "";
  const totalMinutes = Math.round(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

/** Archive metadata stores runtime as "1:23:45", "83 min" or a file length in seconds. */
function archiveRuntime(info, files) {
  const fromFiles = (files ?? [])
    .filter((file) => /(mp4|mpeg|ogv|mkv|webm)$/i.test(file.name ?? ""))
    .map((file) => Number(file.length))
    .filter((value) => Number.isFinite(value) && value > 0);
  if (fromFiles.length > 0) return Math.max(...fromFiles);
  const raw = String(info.runtime ?? "");
  const clock = raw.match(/(\d+):(\d{2})(?::(\d{2}))?/);
  if (clock) {
    return clock[3]
      ? Number(clock[1]) * 3600 + Number(clock[2]) * 60 + Number(clock[3])
      : Number(clock[1]) * 60 + Number(clock[2]);
  }
  const minutes = raw.match(/(\d+)\s*(min|minute)/i);
  return minutes ? Number(minutes[1]) * 60 : undefined;
}

async function posterFor(videoId) {
  const maxres = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
  try {
    const head = await fetch(maxres, { method: "HEAD" });
    if (head.ok) return maxres;
  } catch {
    // fall through to the thumbnail YouTube always renders
  }
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

async function mapConcurrent(items, limit, task) {
  const results = [];
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await task(items[index], index);
    }
  });
  await Promise.all(workers);
  return results;
}

async function collectArchive(source) {
  const params = new URLSearchParams({
    q: source.query,
    rows: "400",
    page: "1",
    output: "json",
    "sort[]": "downloads desc",
  });
  for (const field of ["identifier", "title", "year", "language", "downloads"]) params.append("fl[]", field);

  const data = await withRetry(async () => {
    const response = await fetch(`https://archive.org/advancedsearch.php?${params}`, {
      headers: { "user-agent": UA },
    });
    if (!response.ok) throw new Error(`archive search ${source.country}: HTTP ${response.status}`);
    return response.json();
  });
  const docs = (data.response?.docs ?? []).filter(
    (doc) => doc.title && !BLOCK.test(doc.title) && !REJECT.test(doc.title)
  );

  const dropped = { duration: 0, views: 0 };
  const mapped = await mapConcurrent(docs.slice(0, 400), 4, async (doc, index) => {
    const meta = await fetch(`https://archive.org/metadata/${doc.identifier}`, {
      headers: { "user-agent": UA },
    })
      .then((res) => (res.ok ? res.json() : {}))
      .catch(() => ({}));
    const info = meta.metadata ?? {};
    const rawDescription = Array.isArray(info.description)
      ? info.description.join(" ")
      : info.description;
    const name = clean(doc.title).replace(/\s*\(\s*(19|20)\d{2}\s*\)\s*$/, "").trim();
    const year = Number(info.year ?? doc.year) || 1920;
    const views = Number(doc.downloads ?? 0);
    const seconds = archiveRuntime(info, meta.files);
    if (!seconds || seconds < MIN_SECONDS) {
      dropped.duration += 1;
      return null;
    }
    if (views < MIN_ARCHIVE_DOWNLOADS) {
      dropped.views += 1;
      return null;
    }
    const subjects = Array.isArray(info.subject) ? info.subject : [info.subject ?? ""];
    const genres = GENRE_HINTS.filter(([, hint]) => hint.test(name) || subjects.some((subject) => hint.test(subject)))
      .map(([genre]) => genre)
      .slice(0, 3);
    const synopsisText = clean(rawDescription ?? "");
    const downloadAllowed = String(info["access-restricted-item"] ?? "").toLowerCase() !== "true";

    return {
      id: `ia-${slug(name) || "film"}-${year}`,
      name,
      amharic: undefined,
      kind: "Film",
      category: source.category,
      country: source.country,
      year,
      runtime: formatRuntime(seconds),
      durationSeconds: seconds,
      views,
      rating: "Public domain",
      genres,
      languages: [source.language],
      subtitles: [],
      access: "Free",
      rights: "Public domain by age (pre-1929)",
      synopsis:
        synopsisText.length > 60
          ? synopsisText.slice(0, 280)
          : `${name} (${year}) — a silent-era film held by the Internet Archive and free to watch in the public domain.`,
      synopsisIsGenerated: synopsisText.length <= 60,
      yearIsUpload: false,
      director: typeof info.director === "string" ? clean(info.director) : "",
      cast: [],
      poster: `https://archive.org/services/img/${doc.identifier}`,
      landscape: true,
      publishedAt: info.publicdate ?? "",
      order: index,
      source: {
        name: source.name,
        platform: source.name,
        url: `https://archive.org/details/${doc.identifier}`,
        embedUrl: `https://archive.org/embed/${doc.identifier}`,
        channelUrl: "https://archive.org",
      },
      // The Archive hosts the files itself; public-domain items can be downloaded unless restricted.
      capabilities: {
        streaming: true,
        download: downloadAllowed,
        externalPlayback: true,
        embedding: true,
      },
      downloadUrl: downloadAllowed ? `https://archive.org/download/${doc.identifier}` : undefined,
    };
  });

  const titles = mapped.filter(Boolean).slice(0, source.limit);
  return { titles, dropped };
}

function parseInitialData(html) {
  const start = html.indexOf("{", html.indexOf("ytInitialData"));
  if (start < 0) return null;
  const end = html.indexOf("</script>", start);
  if (end < 0) return null;
  try {
    return JSON.parse(html.slice(start, end).trim().replace(/;$/, ""));
  } catch {
    return null;
  }
}

function collectLockups(node, out) {
  if (!node || typeof node !== "object") return;
  if (node.lockupViewModel) out.push(node.lockupViewModel);
  for (const value of Object.values(node)) collectLockups(value, out);
}

function continuationToken(node) {
  let token;
  const walk = (value) => {
    if (token || !value || typeof value !== "object") return;
    if (value.continuationCommand?.token) {
      token = value.continuationCommand.token;
      return;
    }
    for (const child of Object.values(value)) walk(child);
  };
  walk(node);
  return token;
}

/** First grid page uses an accessibilityLabel; continuation pages only say "156K views". */
function viewsFromLabel(label, text) {
  for (const raw of [String(label ?? ""), String(text ?? "")]) {
    const spelled = raw.match(/([\d.]+)\s*(thousand|million|billion)\s*views/i);
    if (spelled) {
      const scale = { thousand: 1e3, million: 1e6, billion: 1e9 }[spelled[2].toLowerCase()] ?? 1;
      return Math.round(Number(spelled[1]) * scale);
    }
    const compact = raw.match(/([\d.,]+)\s*([KMB])\s*views?/i);
    if (compact) {
      const scale = compact[2].toUpperCase() === "M" ? 1e6 : compact[2].toUpperCase() === "K" ? 1e3 : 1e9;
      return Math.round(Number(compact[1].replace(/,/g, "")) * scale);
    }
    const plain = raw.match(/([\d,]+)\s*view/i);
    if (plain) return Number(plain[1].replace(/,/g, ""));
  }
  return undefined;
}

function secondsFromClock(clock) {
  const parts = String(clock ?? "").split(":").map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return undefined;
}

/** Grid rows say "1 month ago" / "2d ago"; convert to an approximate ISO date. */
function publishedFromAgo(text) {
  const value = String(text ?? "");
  const match =
    value.match(/(\d+)\s*(minute|hour|day|week|month|year)s?\s+ago/i) ??
    value.match(/^(\d+)\s*([hdwmy])\s+ago$/i);
  if (!match) return "";
  const unit = match[2].toLowerCase();
  const days = { minute: 1 / 1440, hour: 1 / 24, day: 1, week: 7, month: 30, year: 365, h: 1 / 24, d: 1, w: 7, m: 30, y: 365 }[unit];
  if (!days) return "";
  return new Date(Date.now() - Number(match[1]) * days * 86_400_000).toISOString();
}

function listingFromLockup(lock) {
  const title = lock.metadata?.lockupMetadataViewModel?.title?.content ?? "";
  const parts = (lock.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows ?? [])
    .flatMap((row) => row.metadataParts ?? []);
  const viewPart = parts.find((part) => /view/i.test(part.accessibilityLabel ?? "")) ?? parts[0];
  const badge = (lock.contentImage?.thumbnailViewModel?.overlays ?? [])
    .flatMap((overlay) => overlay.thumbnailBottomOverlayViewModel?.badges ?? [])
    .map((item) => item.thumbnailBadgeViewModel?.text)
    .find((text) => text && /^\d+(:\d+)+$/.test(text));
  const datePart = parts.find((part) => /ago/i.test(part.text?.content ?? part.accessibilityLabel ?? ""));
  return {
    videoId: lock.contentId,
    title,
    views: viewsFromLabel(viewPart?.accessibilityLabel, viewPart?.text?.content),
    seconds: secondsFromClock(badge),
    published: publishedFromAgo(datePart?.text?.content ?? datePart?.accessibilityLabel),
  };
}

/** The channel's /videos grid, paged through YouTube's own continuation endpoint. */
async function channelListing(source) {
  if (!source.channelId) return [];
  const cachedListing = listingCache[source.channelId];
  if (cachedListing && Date.now() - cachedListing.at < LISTING_TTL && cachedListing.items?.length) {
    return cachedListing.items;
  }

  const headers = { "user-agent": UA, "accept-language": "en" };
  const response = await fetch(`https://www.youtube.com/channel/${source.channelId}/videos?hl=en`, { headers });
  if (!response.ok) return [];
  const html = await response.text();
  const version = html.match(/"INNERTUBE_CLIENT_VERSION":"([\d.]+)"/)?.[1];
  const key = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/)?.[1];
  let data = parseInitialData(html);
  if (!data) return [];

  const locks = [];
  collectLockups(data, locks);
  let token = continuationToken(data);
  const usedTokens = new Set();
  let partial = false;

  for (let page = 1; page < (source.maxPages ?? 1) && token && !usedTokens.has(token); page += 1) {
    usedTokens.add(token);
    try {
      await new Promise((resolveDelay) => setTimeout(resolveDelay, 400));
      const next = await fetch(
        `https://www.youtube.com/youtubei/v1/browse?prettyPrint=false${key ? `&key=${key}` : ""}`,
        {
          method: "POST",
          headers: { ...headers, "content-type": "application/json" },
          body: JSON.stringify({
            context: { client: { clientName: "WEB", clientVersion: version, hl: "en", gl: "US" } },
            continuation: token,
          }),
        }
      );
      if (!next.ok) {
        partial = true;
        break;
      }
      const before = locks.length;
      data = await next.json();
      collectLockups(data, locks);
      if (locks.length === before) {
        // A page that returns nothing means the crawl was cut short, not that the channel ended.
        partial = true;
        break;
      }
      token = continuationToken(data);
    } catch {
      partial = true;
      break;
    }
  }

  const seen = new Set();
  const items = locks.map(listingFromLockup).filter((item) => {
    if (!item.videoId || !item.title || seen.has(item.videoId)) return false;
    seen.add(item.videoId);
    return true;
  });

  // Only remember a complete crawl; a throttled run must be retried next time.
  if (!partial && items.length > 0) {
    listingCache[source.channelId] = { at: Date.now(), items };
  }
  return items;
}

async function collect(source) {
  const [entries, listed] = await Promise.all([
    feedUrl(source),
    channelListing(source).catch(() => []),
  ]);

  const merged = new Map();
  for (const entry of entries) merged.set(entry.videoId, entry);
  for (const item of listed) {
    const existing = merged.get(item.videoId);
    if (existing) {
      // The feed has the description; the listing has the views and duration.
      existing.views ??= item.views;
      existing.seconds ??= item.seconds;
      existing.published ||= item.published;
      continue;
    }
    merged.set(item.videoId, {
      videoId: item.videoId,
      title: item.title,
      description: "",
      published: item.published ?? "",
      views: item.views,
      seconds: item.seconds,
    });
  }

  const dropped = { availability: 0, embed: 0, duration: 0, views: 0, likes: 0 };
  const candidates = [...merged.values()]
    .filter((entry) => {
      if (!FILM_SIGNAL.test(entry.title)) return false;
      if (REJECT.test(entry.title)) return false;
      if (BLOCK.test(entry.title) || BLOCK.test(entry.description)) return false;
      return true;
    })
    .filter((entry) => {
      if (entry.seconds !== undefined && entry.seconds < MIN_SECONDS) {
        dropped.duration += 1;
        return false;
      }
      if (entry.views !== undefined && entry.views < MIN_VIEWS) {
        dropped.views += 1;
        return false;
      }
      return true;
    });

  const inspected = await mapConcurrent(candidates, 4, async (entry) => {
    try {
      return { entry, stats: await inspectVideo(entry) };
    } catch {
      return { entry, stats: null };
    }
  });

  const films = inspected
    .filter(({ stats }) => {
      if (!stats || !stats.playable || !stats.familySafe) {
        dropped.availability += 1;
        return false;
      }
      if (!stats.embeddable) {
        dropped.embed += 1;
        return false;
      }
      if (!stats.seconds || stats.seconds < MIN_SECONDS) {
        dropped.duration += 1;
        return false;
      }
      if (!stats.views || stats.views < MIN_VIEWS) {
        dropped.views += 1;
        return false;
      }
      // Engagement is a soft signal, but a 100k-view film with almost no likes is not a real audience.
      if (stats.likes !== undefined && stats.likes < MIN_LIKES) {
        dropped.likes += 1;
        return false;
      }
      return true;
    })
    .slice(0, source.limit);

  const titles = await mapConcurrent(films, 4, async ({ entry, stats }, index) => {
    const name = tidyTitle(entry.title, source);
    const titleYear = yearFromTitle(entry.title);
    const uploadYear = entry.published ? Number(entry.published.slice(0, 4)) : undefined;
    const year = titleYear ?? uploadYear ?? new Date().getFullYear();
    const genreText = `${entry.title} ${clean(entry.description ?? "")}`;
    const genres = GENRE_HINTS.filter(([, hint]) => hint.test(genreText)).map(([genre]) => genre);
    if (genres.length === 0 && source.category === "Bollywood") genres.push("Drama");
    const summary = synopsis(entry.description, name, source);

    const published = entry.published || "";
    return {
      id: `${slug(name) || "film"}-${entry.videoId.toLowerCase()}`,
      name,
      amharic: nativeTitle(name),
      kind: /documentary|docu\b|ዘጋቢ/i.test(entry.title) ? "Documentary" : "Film",
      category: source.category,
      country: source.country,
      year,
      runtime: formatRuntime(stats.seconds),
      durationSeconds: stats.seconds,
      views: stats.views,
      likes: stats.likes,
      rating: "Not rated",
      genres,
      languages: [source.language],
      subtitles: [],
      access: "Free",
      rights: source.rights ?? "Official publisher upload",
      synopsis: summary.text,
      synopsisIsGenerated: summary.generated,
      yearIsUpload: titleYear === undefined,
      director: "",
      cast: [],
      poster: await posterFor(entry.videoId),
      landscape: true,
      publishedAt: published,
      order: index,
      source: {
        name: source.name,
        platform: source.platform,
        url: `https://www.youtube.com/watch?v=${entry.videoId}`,
        embedUrl: `https://www.youtube.com/embed/${entry.videoId}?rel=0&modestbranding=1`,
        channelUrl: source.url,
      },
      // YouTube offers no download of a publisher upload, so no download action is ever shown.
      capabilities: {
        streaming: true,
        download: false,
        externalPlayback: true,
        embedding: true,
      },
    };
  });

  return { titles, dropped };
}

async function main() {
  await loadStatsCache();
  await loadListingCache();
  const collected = [];
  const failures = [];

  for (const source of SOURCES) {
    try {
      const { titles, dropped } = await collect(source);
      collected.push(...titles);
      const rejected = Object.entries(dropped)
        .filter(([, count]) => count > 0)
        .map(([rule, count]) => `${count} ${rule}`)
        .join(", ");
      console.log(
        `${source.name.padEnd(20)} ${String(titles.length).padStart(2)} films` +
          (rejected ? `  (rejected: ${rejected})` : "")
      );
    } catch (error) {
      failures.push(`${source.name}: ${error.message}`);
      console.warn(`${source.name.padEnd(20)} skipped — ${error.message}`);
    }
  }

  for (const source of ARCHIVE_SOURCES) {
    try {
      const { titles, dropped } = await collectArchive(source);
      collected.push(...titles);
      const rejected = Object.entries(dropped)
        .filter(([, count]) => count > 0)
        .map(([rule, count]) => `${count} ${rule}`)
        .join(", ");
      console.log(
        `${`Archive · ${source.country}`.padEnd(20)} ${String(titles.length).padStart(2)} films` +
          (rejected ? `  (rejected: ${rejected})` : "")
      );
    } catch (error) {
      failures.push(`Archive ${source.country}: ${error.message}`);
      console.warn(`${`Archive · ${source.country}`.padEnd(20)} skipped — ${error.message}`);
    }
  }

  const seenIds = new Set();
  const seenNames = new Set();
  // Full names, so restorations collapse ("Cabiria" / "Cabiria (1913… restored…)").
  const names = [];
  const titles = collected
    .filter((title) => {
      if (!title.name || title.name.length < 3) return false;
      if (seenIds.has(title.id)) return false;
      // The same film can be uploaded twice (e.g. two Cabiria restorations).
      const key = slug(title.name);
      if (key && seenNames.has(key)) return false;
      const lower = title.name.toLowerCase();
      const variant = names.some(
        (name) =>
          name.length >= 5 &&
          lower.startsWith(name.toLowerCase()) &&
          /^[\s(:\-–|]/.test(lower.slice(name.length))
      );
      if (variant) return false;
      seenIds.add(title.id);
      if (key) seenNames.add(key);
      names.push(title.name);
      return true;
    })
    .sort((a, b) => (b.publishedAt || "").localeCompare(a.publishedAt || "") || a.order - b.order)
    .map(({ order, ...title }) => title);

  if (titles.length < 8) {
    console.error(`\nOnly ${titles.length} titles aggregated — refusing to overwrite the catalog.`);
    process.exitCode = 1;
    return;
  }

  // The public catalog is Amharic cinema only; other collections stay out of the payload.
  const catalogTitles = titles.filter(
    (title) => title.category === "Ethiopian" && title.languages.includes("Amharic")
  );

  const payload = {
    generatedAt: new Date().toISOString(),
    sources: SOURCES.filter((source) => source.category === "Ethiopian").map(
      ({ name, platform, url, category }) => ({ name, platform, url, category })
    ),
    counts: catalogTitles.reduce((acc, title) => ({ ...acc, [title.category]: (acc[title.category] ?? 0) + 1 }), {}),
    titles: catalogTitles,
  };

  await mkdir(dirname(OUTPUT), { recursive: true });
  await saveStatsCache();
  await saveListingCache();
  await writeFile(OUTPUT, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`\nWrote ${catalogTitles.length} titles to ${OUTPUT}`);
  console.log(`Categories: ${JSON.stringify(payload.counts)}`);
  if (failures.length > 0) console.log(`Skipped ${failures.length} source(s).`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
