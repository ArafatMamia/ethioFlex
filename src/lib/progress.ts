export interface WatchProgress {
  id: string;
  seconds: number;
  duration: number;
  updatedAt: number;
}

const KEY = "ethioflix.progress.v1";
const EVENT = "ethioflix:progress";

function readAll(): Record<string, WatchProgress> {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    if (!parsed || typeof parsed !== "object") return {};
    const entries: Record<string, WatchProgress> = {};
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!value || typeof value !== "object") continue;
      const item = value as Partial<WatchProgress>;
      if (
        typeof item.seconds !== "number" ||
        typeof item.duration !== "number" ||
        item.duration <= 0 ||
        item.seconds < 0
      ) {
        continue;
      }
      entries[id] = {
        id,
        seconds: item.seconds,
        duration: item.duration,
        updatedAt: typeof item.updatedAt === "number" ? item.updatedAt : 0,
      };
    }
    return entries;
  } catch {
    return {};
  }
}

export function saveWatchProgress(id: string, seconds: number, duration: number): void {
  if (!id || seconds < 3 || !Number.isFinite(seconds) || !Number.isFinite(duration) || duration <= 0) return;
  try {
    const all = readAll();
    all[id] = { id, seconds, duration, updatedAt: Date.now() };
    window.localStorage.setItem(KEY, JSON.stringify(all));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // Storage can be unavailable in private mode; playback still works.
  }
}

export function clearWatchProgress(id: string): void {
  try {
    const all = readAll();
    delete all[id];
    window.localStorage.setItem(KEY, JSON.stringify(all));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // Ignore unavailable storage.
  }
}

/** The most recent film that was started but not finished. */
export function getResumeProgress(): WatchProgress | undefined {
  const all = Object.values(readAll());
  return all
    .filter((entry) => entry.seconds >= 5 && entry.seconds / entry.duration < 0.96)
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
}

export function progressPercent(entry: WatchProgress): number {
  return Math.max(1, Math.min(99, Math.round((entry.seconds / entry.duration) * 100)));
}

export function minutesLeft(entry: WatchProgress): number {
  return Math.max(1, Math.round((entry.duration - entry.seconds) / 60));
}

export const PROGRESS_EVENT = EVENT;
