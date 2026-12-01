import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const STORAGE_KEY = "ethioflix:list";

interface ListContextValue {
  saved: string[];
  isSaved: (id: string) => boolean;
  toggle: (id: string) => void;
  clear: () => void;
}

const ListContext = createContext<ListContextValue | null>(null);

function readStored(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function ListProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<string[]>(readStored);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // private mode / quota — the list simply stays in memory for this session
    }
  }, [saved]);

  const toggle = useCallback((id: string) => {
    setSaved((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [id, ...current]));
  }, []);

  const value = useMemo<ListContextValue>(
    () => ({
      saved,
      isSaved: (id: string) => saved.includes(id),
      toggle,
      clear: () => setSaved([]),
    }),
    [saved, toggle]
  );

  return <ListContext.Provider value={value}>{children}</ListContext.Provider>;
}

export function useList(): ListContextValue {
  const context = useContext(ListContext);
  if (!context) throw new Error("useList must be used inside ListProvider");
  return context;
}
