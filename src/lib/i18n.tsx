import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "am";

const STORAGE_KEY = "ethioflex:lang";

// Minimal bilingual dictionary. Missing keys fall back to English.
const DICT: Record<string, { en: string; am: string }> = {
  "nav.home": { en: "Home", am: "መነሻ" },
  "nav.explore": { en: "Explore & Search", am: "ፈልግ እና አስስ" },
  "nav.creators": { en: "Filmmaker Portal", am: "የፊልም ሰሪዎች ፖርታል" },
  "nav.diaspora": { en: "Diaspora Community", am: "የዲያስፖራ ማህበረሰብ" },
  "nav.submit": { en: "Submit Film", am: "ፊልም ላክ" },
  "nav.myList": { en: "My List", am: "የእኔ ዝርዝር" },
  "nav.browse": { en: "Browse", am: "አስስ" },
  "search.placeholder": { en: "Search films, creators, actors...", am: "ፊልሞች፣ ሰሪዎች፣ ተዋናዮች ፈልግ..." },
  "search.aria": { en: "Search EthioFlex", am: "EthioFlex ፈልግ" },
  "footer.explore": { en: "Explore", am: "አስስ" },
  "footer.browse": { en: "Browse discovery", am: "አስስ" },
  "footer.search": { en: "Search catalogue", am: "ካታሎግ ፈልግ" },
  "footer.amharic": { en: "Amharic films", am: "አማርኛ ፊልሞች" },
  "footer.top10": { en: "Top 10 today", am: "የዛሬ የ10 ምርጥ" },
  "footer.creators": { en: "Creators & Ads", am: "ሰሪዎች እና ማስታወቂያ" },
  "footer.submit": { en: "Submit a film", am: "ፊልም ላክ" },
  "footer.indexing": { en: "Indexing rules", am: "የማውጫ ስርዓት" },
  "footer.diaspora": { en: "Diaspora community", am: "የዲያስፖራ ማህበረሰብ" },
  "footer.sourcePolicy": { en: "Source & usage policy", am: "ምንጭ እና አጠቃቀም ፖሊሲ" },
  "footer.policy": { en: "Policy & Trust", am: "ፖሊሲ እና እምነት" },
  "footer.about": { en: "About EthioFlex", am: "ስለ EthioFlex" },
  "footer.how": { en: "How it works", am: "እንዴት እንደሚሰራ" },
  "footer.install": { en: "Install the app", am: "መተግበሪያውን ጫን" },
  "footer.filmmakers": { en: "For filmmakers", am: "ለፊልም ሰሪዎች" },
  "footer.tagline": { en: "One destination. Multiple sources. Unlimited discovery.", am: "አንድ መድረክ። ብዙ ምንጮች። ያልተገደበ አገናኝ።" },
  "footer.free": { en: "Free · Source-linked", am: "ነጻ · ከምንጩ የተገናኘ" },
  "footer.offline": { en: "You are offline. Saved pages still work — playback needs a connection.", am: "ከመስመር ውጪ ነዎት። የተቀመጡ ገጾች ይሰራሉ — ለመልወጥ ግንኔት ያስፈልጋል።" },
  "footer.update": { en: "A new version of EthioFlex is ready.", am: "አዲስ የ EthioFlex ስሪት ዝግጁ ነው።" },
  "footer.refresh": { en: "Refresh", am: "አድስ" },
  "lang.toggle": { en: "Language", am: "ቋንቋ" },
  "lang.en": { en: "English", am: "እንግሊዝኛ" },
  "lang.am": { en: "Amharic", am: "አማርኛ" },
  "common.myList": { en: "Add to My List", am: "ወደ ዝርዝሬ ጨምር" },
  "common.inList": { en: "In My List", am: "በዝርዝሬ ውስጥ" },
  "common.download": { en: "Download not offered", am: "ማውረድ አልተሰጠም" },
  "common.details": { en: "Details", am: "ዝርዝር" },
  "common.publisher": { en: "Publisher page", am: "የሰሪው ገጽ" },
  "common.watchParty": { en: "Watch party & diaspora chat", am: "የመልወጥ ፓርቲ እና የዲያስፖራ ውይይት" },
  "common.freeStream": { en: "Free stream", am: "ነጻ ዥረት" },
};

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "am" || stored === "en") return stored;
    } catch {
      /* ignore */
    }
    return "en";
  });

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "am" ? "am" : "en";
  }, [lang]);

  const t = useCallback(
    (key: string) => {
      const entry = DICT[key];
      if (!entry) return key;
      return entry[lang] ?? entry.en;
    },
    [lang]
  );

  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return { lang: "en" as Lang, setLang: () => {}, t: (k: string) => DICT[k]?.en ?? k };
  }
  return ctx;
}