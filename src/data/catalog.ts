import aggregated from "./aggregated.json";
import sodere from "./sodere-free.json";

export type Kind = "Film" | "Series" | "Documentary";

export type Category = "Ethiopian" | "Hollywood" | "Bollywood";

export interface PlaybackSource {
  /** The platform or channel the film plays on. */
  provider: string;
  mode: "file" | "embed";
  url: string;
  /** The original source page, always linked so playback can fall back to the platform. */
  externalUrl?: string;
  /** Shown in the player chrome so a sample stream is never mistaken for the real title. */
  note: string;
}

/**
 * What the original platform permits for a record. Playback UI reads these
 * instead of assuming every source behaves like YouTube.
 */
export interface SourceCapabilities {
  /** Can play inside EthioFlex, as an owned file or a permitted embed. */
  streaming: boolean;
  /** The source itself offers this copy as a download. */
  download: boolean;
  /** The original page can be opened to play outside EthioFlex. */
  externalPlayback: boolean;
  /** The publisher allows embedding this copy. */
  embedding: boolean;
}

export interface Title {
  id: string;
  name: string;
  amharic?: string;
  kind: Kind;
  category: Category;
  country: string;
  year: number;
  runtime: string;
  rating: string;
  genres: string[];
  languages: string[];
  subtitles: string[];
  synopsis: string;
  director: string;
  cast: string[];
  poster: string;
  tone: string;
  featured?: boolean;
  badge?: string;
  playback: PlaybackSource;
  /** What the source permits; drives the download, embed and external-playback UI. */
  capabilities: SourceCapabilities;
  /** Download page offered by the source, present only when `capabilities.download` is true. */
  downloadUrl?: string;
  /** True when the artwork comes from the source itself (video still, 16:9). */
  landscape?: boolean;
  /** Name of the channel or archive the film was collected from. */
  sourceName?: string;
  /** The platform the film was collected from (e.g. YouTube, Sodere). */
  sourcePlatform?: string;
  /** When the source published the film, used to order the catalog. */
  publishedAt?: string;
  /** True when `year` is the upload year, because the release year was not stated. */
  yearIsUpload?: boolean;
  /** True when the publisher never stated a release year, so none is shown. */
  yearUnstated?: boolean;
  /** True when no usable description was published, so the synopsis is a generated note. */
  synopsisIsGenerated?: boolean;
  /** Who is entitled to publish this copy, as recorded when the record was collected. */
  rights?: string;
  /** Audience size on the source platform when the record was collected. */
  views?: number;
  /** Likes on the source, used to judge engagement. */
  likes?: number;
  durationSeconds?: number;
}

/** "1.2M views", "754K views" — or nothing when the source does not report it. */
export const viewsLabel = (views?: number): string | undefined => {
  if (views === undefined) return undefined;
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`;
  if (views >= 1_000) return `${Math.round(views / 1_000)}K`;
  return String(views);
};

/** Shows a release year, or makes clear that the date is when the source uploaded it. */
export const yearLabel = (title: Title): string => {
  if (title.yearUnstated || !title.year) return "Year not stated";
  return title.yearIsUpload ? `Added ${title.year}` : String(title.year);
};

/** Films sit behind long YouTube titles; keep the name the poster carries. */
export function displayName(title: Title): string {
  const segments = title.name
    .split(/[|—–]/)
    .map((segment) => segment.trim())
    .filter(Boolean);
  const latin = segments.find((segment) => /[A-Za-z]{3}/.test(segment));
  const raw = latin ?? segments[0] ?? title.name;
  const clipped = raw.replace(/\b(?:full|new|complete)\b.*$/i, "").trim();
  return clipped || raw;
}

/**
 * Fallback catalog, used only when the aggregator has not produced any live
 * entries yet. Titles, people and artwork here are original to this prototype;
 * each entry points at a sample stream so the player can be reviewed offline.
 */
const SAMPLE_STREAM =
  "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_5MB.mp4";

const playback = (provider = "Sample stream"): PlaybackSource => ({
  provider,
  mode: "file",
  url: SAMPLE_STREAM,
  note: "Demo catalog · sample stream, not the licensed title",
});

/** The bundled sample stream is not the real film, so nothing is offered beyond playback. */
const SAMPLE_CAPABILITIES: SourceCapabilities = {
  streaming: true,
  download: false,
  externalPlayback: false,
  embedding: false,
};

const DEMO_TITLES_RAW: Array<Omit<Title, "capabilities">> = [
  {
    id: "addis-after-dark",
    name: "Addis After Dark",
    amharic: "አዲስ አበባ ሌሊት",
    country: "Ethiopia",
    category: "Ethiopian",
    kind: "Series",
    year: 2025,
    runtime: "1 season · 8 episodes",
    rating: "16+",
    genres: ["Crime", "Drama", "Thriller"],
    languages: ["Amharic"],
    subtitles: ["English", "Amharic"],
    synopsis:
      "A night-shift taxi driver in Addis Ababa witnesses something he was never meant to see. To keep his family safe he keeps driving — deeper into the city's quiet corruption, and further from the man he used to be.",
    director: "Yonas Bekele",
    cast: ["Selam Tesfaye", "Dawit Alemu", "Hanna Girma", "Mikias Wolde"],
    poster: "/media/addis-after-dark.jpg",
    tone: "#2f7f86",
    featured: true,
    badge: "Spotlight",
    playback: playback(),
  },
  {
    id: "coffee-road",
    name: "The Coffee Road",
    amharic: "የቡና መንገድ",
    country: "Ethiopia",
    category: "Ethiopian",
    kind: "Documentary",
    year: 2024,
    runtime: "1h 18m",
    rating: "All",
    genres: ["Documentary", "Travel"],
    languages: ["Amharic", "Afaan Oromoo"],
    subtitles: ["English", "Amharic"],
    synopsis:
      "From a smallholder's garden in Jimma to the auction floors of Addis Ababa, three families follow one harvest. A quiet portrait of the crop that shaped a country's mornings — and its economy.",
    director: "Rahel Mekonnen",
    cast: ["Abebe Girma", "Bontu Tola", "Fatuma Ali"],
    poster: "/media/coffee-road.jpg",
    tone: "#a2732f",
    badge: "New",
    playback: playback(),
  },
  {
    id: "selam-wedding",
    name: "Selam's Wedding",
    amharic: "የሰላም ሠርግ",
    country: "Ethiopia",
    category: "Ethiopian",
    kind: "Film",
    year: 2025,
    runtime: "1h 47m",
    rating: "13+",
    genres: ["Romance", "Comedy"],
    languages: ["Amharic"],
    subtitles: ["English"],
    synopsis:
      "Selam has three weeks, two feuding families and one venue to plan the wedding of the year. When the groom's grandmother arrives with her own guest list, the only thing left to save is the couple themselves.",
    director: "Meron Haile",
    cast: ["Liya Tadesse", "Nahom Assefa", "Almaz Kebede"],
    poster: "/media/selam-wedding.jpg",
    tone: "#b9863f",
    badge: "New",
    playback: playback(),
  },
  {
    id: "highland-riders",
    name: "Highland Riders",
    amharic: "የተራራ ፈረሰኞች",
    country: "Ethiopia",
    category: "Ethiopian",
    kind: "Film",
    year: 2023,
    runtime: "2h 06m",
    rating: "16+",
    genres: ["Action", "Adventure"],
    languages: ["Amharic", "Tigrinya"],
    subtitles: ["English", "Amharic"],
    synopsis:
      "Two brothers on opposite sides of a land dispute race across the Simien highlands to reach their father before the courts do. The mountains remember every debt, and the ride home is the hardest one.",
    director: "Tesfaye Gebre",
    cast: ["Biruk Hagos", "Samuel Desta", "Eden Tekle"],
    poster: "/media/highland-riders.jpg",
    tone: "#3c7f7a",
    playback: playback(),
  },
  {
    id: "lalibela-stone",
    name: "Lalibela: Stone & Faith",
    amharic: "ላሊበላ፡ ድንጋይና እምነት",
    country: "Ethiopia",
    category: "Ethiopian",
    kind: "Documentary",
    year: 2024,
    runtime: "58m",
    rating: "All",
    genres: ["Documentary", "History"],
    languages: ["Amharic"],
    subtitles: ["English", "Amharic"],
    synopsis:
      "Eleven churches carved downward into living rock, eight centuries of pilgrimage, and the masons who still read the stone. A morning inside Lalibela, filmed across one Timkat season.",
    director: "Selamawit Ayele",
    cast: ["Priest Gebre Mariam", "Dr. Hirut Bekele"],
    poster: "/media/lalibela-stone.jpg",
    tone: "#3a6b8c",
    playback: playback(),
  },
  {
    id: "abebes-taxi",
    name: "Abebe's Taxi",
    amharic: "የአበበ ታክሲ",
    country: "Ethiopia",
    category: "Ethiopian",
    kind: "Series",
    year: 2024,
    runtime: "2 seasons · 32 episodes",
    rating: "13+",
    genres: ["Comedy", "Family"],
    languages: ["Amharic"],
    subtitles: ["English"],
    synopsis:
      "Abebe has driven the same sky-blue Lada for nineteen years and knows every shortcut, every gossip and every fare in Addis. His passengers, however, know nothing about keeping a secret.",
    director: "Daniel Fikru",
    cast: ["Abebe Kebede", "Tigist Alem", "Yared Solomon"],
    poster: "/media/abebes-taxi.jpg",
    tone: "#3f7fa8",
    badge: "Top 10",
    playback: playback(),
  },
  {
    id: "last-letter",
    name: "The Last Letter",
    amharic: "የመጨረሻው ደብዳቤ",
    country: "Ethiopia",
    category: "Ethiopian",
    kind: "Film",
    year: 2022,
    runtime: "1h 36m",
    rating: "13+",
    genres: ["Drama", "Romance"],
    languages: ["Amharic"],
    subtitles: ["English", "Amharic"],
    synopsis:
      "A letter posted in 1974 arrives at a house in Addis Ababa fifty years late. The woman who opens it must decide whether the life she built can survive the one she was promised.",
    director: "Hanna Girma",
    cast: ["Marta Tadesse", "Kalkidan Bekele", "Solomon Yohannes"],
    poster: "/media/last-letter.jpg",
    tone: "#8a5c43",
    playback: playback(),
  },
  {
    id: "gondar-nights",
    name: "Gondar Nights",
    amharic: "የጎንደር ሌሊቶች",
    country: "Ethiopia",
    category: "Ethiopian",
    kind: "Series",
    year: 2025,
    runtime: "1 season · 10 episodes",
    rating: "16+",
    genres: ["Historical", "Drama"],
    languages: ["Amharic"],
    subtitles: ["English"],
    synopsis:
      "In the royal court of Gondar, a young scribe is ordered to record a history that never happened. Every page he writes pulls him closer to the throne — and to the firelit courtyards where loyalty is traded.",
    director: "Yohannes Mulatu",
    cast: ["Naod Assefa", "Saba Mekonnen", "Girma Wolde"],
    poster: "/media/gondar-nights.jpg",
    tone: "#9c7439",
    badge: "New episodes",
    playback: playback(),
  },
  {
    id: "rift-valley",
    name: "Rift Valley",
    amharic: "የስምጥ ሸለቆ",
    country: "Ethiopia",
    category: "Ethiopian",
    kind: "Film",
    year: 2025,
    runtime: "1h 58m",
    rating: "16+",
    genres: ["Thriller", "Adventure"],
    languages: ["Amharic", "Afaan Oromoo"],
    subtitles: ["English", "Amharic"],
    synopsis:
      "A hydrologist's field survey turns into a race across the Rift when her data points to a dam that should not exist. Out of fuel, out of signal, and one storm away from the truth.",
    director: "Bethel Tesfahun",
    cast: ["Hiwot Desta", "Lensa Bekele", "Abdi Nur"],
    poster: "/media/rift-valley.jpg",
    tone: "#97703f",
    playback: playback(),
  },
  {
    id: "habesha-kitchen",
    name: "Habesha Kitchen",
    amharic: "የሀበሻ ኩሽና",
    country: "Ethiopia",
    category: "Ethiopian",
    kind: "Series",
    year: 2024,
    runtime: "24 episodes",
    rating: "All",
    genres: ["Food", "Reality"],
    languages: ["Amharic"],
    subtitles: ["English"],
    synopsis:
      "Grandmothers, weekend cooks and one very competitive hotel chef cook the dishes they learned by watching. Each episode ends with the table set, the coffee poured and a story worth staying for.",
    director: "Mimi Alemu",
    cast: ["Chef Fikirte Hailu", "Emebet Zewdu"],
    poster: "/media/habesha-kitchen.jpg",
    tone: "#a45a35",
    playback: playback(),
  },
  {
    id: "walia",
    name: "Walia",
    amharic: "ዋልያ",
    country: "Ethiopia",
    category: "Ethiopian",
    kind: "Documentary",
    year: 2023,
    runtime: "52m",
    rating: "All",
    genres: ["Nature", "Documentary"],
    languages: ["Amharic", "English"],
    subtitles: ["English", "Amharic"],
    synopsis:
      "Above the cloud line in the Bale Mountains, a few hundred walia ibex hold on to a shrinking cliff. One ranger, one season, and the quietest fight for a species in the Horn of Africa.",
    director: "Kaleab Desta",
    cast: ["Ranger Bekele Tura", "Dr. Aster Lemma"],
    poster: "/media/walia.jpg",
    tone: "#7d7a3f",
    playback: playback(),
  },
  {
    id: "dire-dawa-express",
    name: "Dire Dawa Express",
    amharic: "ድሬዳዋ ኤክስፕረስ",
    country: "Ethiopia",
    category: "Ethiopian",
    kind: "Film",
    year: 2023,
    runtime: "1h 44m",
    rating: "13+",
    genres: ["Comedy", "Adventure"],
    languages: ["Amharic", "Somali"],
    subtitles: ["English"],
    synopsis:
      "A borrowed suitcase, a missed train and two strangers who cannot stand each other. The oldest line in the country has never carried a worse plan — or a better road trip.",
    director: "Firaol Bekele",
    cast: ["Meron Tadesse", "Abdulrahman Ali", "Genet Haile"],
    poster: "/media/dire-dawa-express.jpg",
    tone: "#a8713c",
    playback: playback(),
  },
  {
    id: "enat",
    name: "Enat",
    amharic: "እናት",
    country: "Ethiopia",
    category: "Ethiopian",
    kind: "Film",
    year: 2022,
    runtime: "1h 41m",
    rating: "All",
    genres: ["Family", "Drama"],
    languages: ["Amharic", "Tigrinya"],
    subtitles: ["English", "Amharic"],
    synopsis:
      "When her grandchildren come to stay for one summer, an ageing mother returns to the hill above her village where she first learned to tell stories. Some of them, it turns out, were true.",
    director: "Tigist Mekonnen",
    cast: ["Almaz Kebede", "Selam Haile", "Dawit Girma"],
    poster: "/media/enat.jpg",
    tone: "#8a6a3a",
    playback: playback(),
  },
  {
    id: "neon-harbor",
    name: "Neon Harbor",
    kind: "Film",
    category: "Hollywood",
    country: "United States",
    year: 2024,
    runtime: "1h 52m",
    rating: "16+",
    genres: ["Crime", "Thriller", "Mystery"],
    languages: ["English"],
    subtitles: ["English"],
    synopsis:
      "A burnt-out detective who finds other people's missing lives for a living is hired to trace a woman who vanished from a neon-lit motel. Every answer leads back to the harbor — and to the night he would rather forget.",
    director: "Mara Ellison",
    cast: ["Cole Rennick", "Ivy Sandoval", "Damon Price"],
    poster: "/media/neon-harbor.jpg",
    tone: "#2f6f86",
    badge: "New",
    playback: playback(),
  },
  {
    id: "last-drive-in",
    name: "The Last Drive-In",
    kind: "Film",
    category: "Hollywood",
    country: "United States",
    year: 2023,
    runtime: "1h 38m",
    rating: "13+",
    genres: ["Comedy", "Drama"],
    languages: ["English"],
    subtitles: ["English"],
    synopsis:
      "The Roswell family has one weekend to save the drive-in their grandfather built. Between a broken projector, a rival developer and a town that forgot them, they might just remember why the lights stayed on.",
    director: "Peter Vaughn",
    cast: ["Nora Roswell", "Sam Delgado", "June Carver"],
    poster: "/media/last-drive-in.jpg",
    tone: "#8a5a3a",
    playback: playback(),
  },
  {
    id: "monsoon-hearts",
    name: "Monsoon Hearts",
    kind: "Film",
    category: "Bollywood",
    country: "India",
    year: 2025,
    runtime: "2h 14m",
    rating: "13+",
    genres: ["Romance", "Drama"],
    languages: ["Hindi"],
    subtitles: ["English"],
    synopsis:
      "A wedding planner who has never believed in love and a street-food chef who has never stopped believing in it are stuck together through the first rains of Mumbai. The city has other plans for them.",
    director: "Ishaan Mehta",
    cast: ["Priya Nair", "Arjun Rao", "Meera Kapoor"],
    poster: "/media/monsoon-hearts.jpg",
    tone: "#a35a3a",
    badge: "New",
    playback: playback(),
  },
  {
    id: "delhi-velocity",
    name: "Delhi Velocity",
    kind: "Film",
    category: "Bollywood",
    country: "India",
    year: 2024,
    runtime: "2h 06m",
    rating: "16+",
    genres: ["Action", "Thriller"],
    languages: ["Hindi"],
    subtitles: ["English"],
    synopsis:
      "A courier has one night to deliver a package across Delhi before the city wakes up. The package is not what he was told, the buyer is not who he thinks, and every road out is already being watched.",
    director: "Rohan Malhotra",
    cast: ["Vikram Sethi", "Anika Bose", "Dev Chawla"],
    poster: "/media/delhi-velocity.jpg",
    tone: "#a5662f",
    playback: playback(),
  },
];

const isAmharicCinema = (title: Pick<Title, "category" | "languages">) =>
  title.category === "Ethiopian" && title.languages.includes("Amharic");

const DEMO_TITLES: Title[] = DEMO_TITLES_RAW.map((title) => ({
  ...title,
  capabilities: SAMPLE_CAPABILITIES,
})).filter(isAmharicCinema);

interface AggregatedEntry {
  id: string;
  name: string;
  amharic?: string;
  kind: Kind;
  category: Category;
  country: string;
  year: number;
  runtime: string;
  rating: string;
  genres: string[];
  languages: string[];
  subtitles: string[];
  synopsis: string;
  director: string;
  cast: string[];
  poster: string;
  publishedAt: string;
  yearIsUpload?: boolean;
  yearUnstated?: boolean;
  synopsisIsGenerated?: boolean;
  access: string;
  rights: string;
  views?: number;
  likes?: number;
  durationSeconds?: number;
  source: { name: string; platform: string; url: string; embedUrl: string; channelUrl: string };
  capabilities?: SourceCapabilities;
  downloadUrl?: string;
}

interface AggregatedCatalog {
  generatedAt: string;
  titles: AggregatedEntry[];
}

/** One collected record → one catalog title. Every source is mapped the same way. */
const toTitle = (entry: AggregatedEntry): Title => ({
  id: entry.id,
  name: entry.name,
  amharic: entry.amharic,
  kind: entry.kind,
  category: entry.category,
  country: entry.country,
  year: entry.year,
  runtime: entry.runtime,
  rating: entry.rating,
  genres: entry.genres,
  languages: entry.languages,
  subtitles: entry.subtitles,
  synopsis: entry.synopsis,
  director: entry.director,
  cast: entry.cast,
  poster: entry.poster,
  tone: "#2f6f86",
  landscape: true,
  publishedAt: entry.publishedAt,
  yearIsUpload: entry.yearIsUpload,
  yearUnstated: entry.yearUnstated,
  synopsisIsGenerated: entry.synopsisIsGenerated,
  rights: entry.rights,
  views: entry.views,
  likes: entry.likes,
  durationSeconds: entry.durationSeconds,
  sourceName: entry.source.name,
  sourcePlatform: entry.source.platform,
  playback: {
    provider: entry.source.name,
    mode: "embed",
    url: entry.source.embedUrl,
    externalUrl: entry.source.url,
    note: `${entry.source.platform} · ${entry.source.name}`,
  },
  // Fallback for catalogs collected before capability records existed.
  capabilities:
    entry.capabilities ?? {
      streaming: true,
      download: entry.source.platform === "Internet Archive",
      externalPlayback: true,
      embedding: true,
    },
  downloadUrl: entry.downloadUrl,
});

/** Real titles collected by `npm run aggregate` from free film sources. */
const AGGREGATED_TITLES: Title[] = (aggregated as AggregatedCatalog).titles.map(toTitle);

/** Sodere's free full-movie collection, collected by `npm run fetch:sodere`. */
const SODERE_TITLES: Title[] = (sodere as AggregatedCatalog).titles.map(toTitle);

/** EthioFlex is an Amharic-cinema catalog; no Hindi or English titles are exposed. */
const LIVE_TITLES: Title[] = [...AGGREGATED_TITLES, ...SODERE_TITLES].filter(isAmharicCinema);

/** The app is driven by live aggregated data; the demo catalog is an offline fallback. */
interface SubmittedFilm {
  id: string;
  createdAt: string;
  status: "pending" | "verified" | "listed";
  filmTitle: string;
  amharicTitle?: string;
  year?: string;
  runtime?: string;
  genre?: string;
  language?: string;
  sourceUrl: string;
  publisher?: string;
  synopsis?: string;
}

function loadSubmittedTitles(): Title[] {
  try {
    const raw = localStorage.getItem("ethioflex:film-submissions");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const titles: Title[] = [];
    for (const item of parsed as SubmittedFilm[]) {
      if (!item || item.status !== "listed") continue;
      const language = item.language ?? "Amharic";
      const isAmharic = /amharic/i.test(language);
      if (!isAmharic) continue;
      const yearNum = item.year ? parseInt(item.year, 10) : 0;
      const year = Number.isFinite(yearNum) && yearNum > 0 ? yearNum : new Date().getFullYear();
      const yearStated = Boolean(item.year && /^\d{4}$/.test(item.year));
      const name = item.filmTitle.trim();
      const amharic = item.amharicTitle?.trim() || undefined;
      const initial = (amharic || name || "?").trim().charAt(0).toUpperCase();
      const poster = `data:image/svg+xml;utf8,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><rect width="320" height="180" fill="#1c1b1b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#e50914" font-size="64" font-family="sans-serif">${initial}</text></svg>`
      )}`;
      const genres = item.genre && item.genre !== "Other" ? [item.genre] : [];
      const languages = language.includes("subtitle") ? ["Amharic"] : [language.split(" ")[0] || "Amharic"];
      titles.push({
        id: `submitted-${item.id}`,
        name,
        amharic,
        kind: "Film",
        category: "Ethiopian",
        country: "Ethiopia",
        year,
        runtime: item.runtime?.trim() || "—",
        rating: "Not rated",
        genres,
        languages,
        subtitles: [],
        synopsis: item.synopsis?.trim() || "Submitted by the rights holder. Plays at the original source.",
        director: item.publisher?.trim() || "Rights holder",
        cast: [],
        poster,
        tone: "#2f6f86",
        landscape: true,
        publishedAt: item.createdAt,
        yearIsUpload: !yearStated,
        yearUnstated: !yearStated,
        rights: "Submitted by rights holder",
        sourceName: item.publisher?.trim() || "Submitted",
        sourcePlatform: "Submitted",
        playback: {
          provider: item.publisher?.trim() || "Submitted",
          mode: "embed",
          url: item.sourceUrl.trim(),
          externalUrl: item.sourceUrl.trim(),
          note: "Submitted film · plays at the original source",
        },
        capabilities: {
          streaming: false,
          download: false,
          externalPlayback: true,
          embedding: false,
        },
      });
    }
    return titles;
  } catch {
    return [];
  }
}

export const TITLES: Title[] =
  (LIVE_TITLES.length > 0 ? LIVE_TITLES : DEMO_TITLES).concat(loadSubmittedTitles());

export const CATALOG_GENERATED_AT: string | undefined = LIVE_TITLES.length > 0 ? aggregated.generatedAt : undefined;

export const GENRES = [
  "Action",
  "Adventure",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Family",
  "Food",
  "Historical",
  "History",
  "Mystery",
  "Nature",
  "Reality",
  "Romance",
  "Thriller",
  "Travel",
];

export const LANGUAGES = ["Amharic"];

export const KINDS: Kind[] = ["Film", "Series", "Documentary"];

export const CATEGORIES: Category[] = ["Ethiopian"];

export const COUNTRIES = Array.from(new Set(TITLES.map((title) => title.country)));

export interface Collection {
  id: string;
  title: string;
  subtitle?: string;
  ids: string[];
  ranked?: boolean;
}

const DEMO_COLLECTIONS: Collection[] = [
  {
    id: "trending",
    title: "Top 10 this week",
    subtitle: "Most-watched across the free catalog",
    ids: [
      "addis-after-dark",
      "neon-harbor",
      "monsoon-hearts",
      "highland-riders",
      "selam-wedding",
      "delhi-velocity",
      "abebes-taxi",
      "last-drive-in",
    ],
    ranked: true,
  },
  {
    id: "new",
    title: "New releases",
    subtitle: "Freshly added films, series and documentaries",
    ids: [
      "gondar-nights",
      "neon-harbor",
      "monsoon-hearts",
      "rift-valley",
      "addis-after-dark",
    ],
  },
  {
    id: "comedy",
    title: "Comedy",
    subtitle: "Something to put on after a long day",
    ids: ["abebes-taxi", "selam-wedding", "dire-dawa-express", "last-drive-in", "habesha-kitchen"],
  },
  {
    id: "docs",
    title: "Documentaries",
    subtitle: "Ethiopia, examined and remembered",
    ids: ["coffee-road", "lalibela-stone", "walia"],
  },
  {
    id: "series",
    title: "Series to binge",
    subtitle: "One more episode, then sleep",
    ids: ["addis-after-dark", "abebes-taxi", "gondar-nights", "habesha-kitchen"],
  },
  {
    id: "family",
    title: "Family & feel-good",
    subtitle: "For the whole table, not just the sofa",
    ids: ["enat", "selam-wedding", "walia", "habesha-kitchen"],
  },
];

/** Rows for the live catalog, built from what the aggregator actually collected. */
function liveCollections(list: Title[]): Collection[] {
  const now = Date.parse(CATALOG_GENERATED_AT ?? "") || Date.now();
  const ageDays = (title: Title) =>
    title.publishedAt ? Math.max(1, (now - Date.parse(title.publishedAt)) / 86_400_000) : Number.POSITIVE_INFINITY;

  const latest = [...list].sort(
    (a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "") || b.year - a.year
  );

  // Most watched: real view counts collected from the source, highest first.
  const popular = [...list]
    .filter((title) => title.views !== undefined)
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 12);

  // Momentum: views per day since upload, among films added in the last 18 months.
  const trending = list
    .filter((title) => title.views !== undefined && title.publishedAt && ageDays(title) <= 548)
    .map((title) => ({ title, velocity: (title.views ?? 0) / ageDays(title) }))
    .sort((a, b) => b.velocity - a.velocity)
    .slice(0, 12)
    .map((item) => item.title);

  if (trending.length < 12) {
    const chosen = new Set(trending.map((title) => title.id));
    for (const title of popular) {
      if (trending.length >= 12) break;
      if (chosen.has(title.id)) continue;
      chosen.add(title.id);
      trending.push(title);
    }
  }

  const collections: Collection[] = [
    {
      id: "popular",
      title: "Popular Movies",
      subtitle: "Ranked by actual movie views and recent popularity.",
      ids: popular.map((title) => title.id),
      ranked: true,
    },
    {
      id: "trending",
      title: "Trending Now",
      subtitle: "Movies gaining popularity recently.",
      ids: trending.map((title) => title.id),
      ranked: true,
    },
    {
      id: "latest",
      title: "Recently Added",
      subtitle: "Newly discovered and verified movies.",
      ids: latest.slice(0, 12).map((title) => title.id),
    },
  ];

  const push = (id: string, title: string, subtitle: string, items: Title[], limit = 12) => {
    if (items.length > 0) collections.push({ id, title, subtitle, ids: items.slice(0, limit).map((item) => item.id) });
  };

  push(
    "ethiopian",
    "Ethiopian cinema, free",
    "Full Amharic films from Ethiopian channels",
    latest.filter((title) => title.category === "Ethiopian")
  );
  push(
    "docs",
    "Documentaries",
    "Non-fiction films and portraits",
    latest.filter((title) => title.kind === "Documentary"),
    8
  );
  push(
    "free-full",
    "Free full films, no account",
    "Long Amharic features playing in the publisher's own player",
    list.filter((title) => title.sourceName === "Sodere"),
    12
  );

  return collections;
}

export const COLLECTIONS: Collection[] = LIVE_TITLES.length > 0 ? liveCollections(LIVE_TITLES) : DEMO_COLLECTIONS;

export const FEATURED =
  LIVE_TITLES.find((title) => title.category === "Ethiopian" && !title.synopsisIsGenerated) ??
  LIVE_TITLES.find((title) => title.category === "Ethiopian") ??
  TITLES.find((title) => title.featured) ??
  TITLES[0];

export function getTitle(id: string | undefined): Title | undefined {
  if (!id) return undefined;
  return TITLES.find((title) => title.id === id);
}

export function titlesById(ids: string[]): Title[] {
  return ids.map((id) => getTitle(id)).filter((title): title is Title => Boolean(title));
}

const normalise = (value: string) => value.toLowerCase().trim();

function matchesQuery(title: Title, query: string): boolean {
  const haystack = [
    title.name,
    title.amharic ?? "",
    title.kind,
    title.category,
    title.director,
    String(title.year),
    title.synopsis,
    ...title.genres,
    ...title.languages,
    title.country,
    ...title.cast,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query);
}

export function searchTitles(query: string): Title[] {
  const q = normalise(query);
  if (!q) return [];
  return TITLES.filter((title) => matchesQuery(title, q));
}

export type ExploreSort = "recommended" | "views" | "newest" | "oldest" | "az" | "rating";

export interface ExploreFilters {
  q?: string;
  kinds?: Kind[];
  categories?: Category[];
  genres?: string[];
  languages?: string[];
  countries?: string[];
  sources?: string[];
  yearFrom?: number;
  yearTo?: number;
  sort?: ExploreSort;
}

const RATING_ORDER: Record<string, number> = { All: 0, "13+": 1, "16+": 2 };

/** Multi-select catalog search used by the Explore advanced search screen. */
export function exploreTitles(filters: ExploreFilters): Title[] {
  const q = normalise(filters.q ?? "");
  const kinds = filters.kinds ?? [];
  const categories = filters.categories ?? [];
  const genres = filters.genres ?? [];
  const languages = filters.languages ?? [];
  const countries = filters.countries ?? [];
  const sources = filters.sources ?? [];

  const results = TITLES.filter((title) => {
    if (q && !matchesQuery(title, q)) return false;
    if (kinds.length > 0 && !kinds.includes(title.kind)) return false;
    if (categories.length > 0 && !categories.includes(title.category)) return false;
    if (genres.length > 0 && !title.genres.some((genre) => genres.includes(genre))) return false;
    if (languages.length > 0 && !title.languages.some((language) => languages.includes(language))) return false;
    if (countries.length > 0 && !countries.includes(title.country)) return false;
    if (sources.length > 0 && !sources.includes(title.sourcePlatform ?? "")) return false;
    if (filters.yearFrom && title.year < filters.yearFrom) return false;
    if (filters.yearTo && title.year > filters.yearTo) return false;
    return true;
  });

  switch (filters.sort) {
    case "views":
      return [...results].sort((a, b) => (b.views ?? 0) - (a.views ?? 0) || a.name.localeCompare(b.name));
    case "newest":
      return [...results].sort((a, b) => b.year - a.year || a.name.localeCompare(b.name));
    case "oldest":
      return [...results].sort((a, b) => a.year - b.year || a.name.localeCompare(b.name));
    case "az":
      return [...results].sort((a, b) => a.name.localeCompare(b.name));
    case "rating":
      return [...results].sort((a, b) => (RATING_ORDER[b.rating] ?? 0) - (RATING_ORDER[a.rating] ?? 0));
    default:
      return results;
  }
}

const STATED_YEARS = TITLES.map((title) => title.year).filter((year) => year > 0);

export const YEAR_RANGE = {
  min: STATED_YEARS.length > 0 ? Math.min(...STATED_YEARS) : 1990,
  max: STATED_YEARS.length > 0 ? Math.max(...STATED_YEARS) : new Date().getFullYear(),
};

export interface Filters {
  kind?: Kind;
  genre?: string;
  language?: string;
  sort?: "recommended" | "newest" | "az";
}

export function filterTitles(filters: Filters): Title[] {
  const list = TITLES.filter((title) => {
    if (filters.kind && title.kind !== filters.kind) return false;
    if (filters.genre && !title.genres.includes(filters.genre)) return false;
    if (filters.language && !title.languages.includes(filters.language)) return false;
    return true;
  });

  switch (filters.sort) {
    case "newest":
      return [...list].sort((a, b) => b.year - a.year);
    case "az":
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    default:
      return list;
  }
}

export function similarTitles(title: Title, limit = 6): Title[] {
  return TITLES.filter((other) => other.id !== title.id)
    .map((other) => ({
      other,
      score:
        other.genres.filter((genre) => title.genres.includes(genre)).length * 3 +
        other.languages.filter((language) => title.languages.includes(language)).length * 2 +
        (other.kind === title.kind ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.other);
}

/** The interface offers one language because the catalog is Amharic-only. */
export const LANGUAGES_WITH_CONTENT = ["Amharic"];

export const GENRES_WITH_CONTENT = Array.from(new Set(TITLES.flatMap((title) => title.genres))).sort(
  (a, b) => a.localeCompare(b)
);

export const SOURCES_WITH_CONTENT = Array.from(
  new Set(TITLES.map((title) => title.sourcePlatform).filter((value): value is string => Boolean(value)))
).sort((a, b) => a.localeCompare(b));
