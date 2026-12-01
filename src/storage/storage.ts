import type { AppState, Currency, Language } from "../domain/types";

export const STORAGE_KEY = "morgue-drawer:v1";
const MAX_IMPORT_BYTES = 1_000_000;

export function defaultState(): AppState {
  return { version: 1, language: "en", currency: "USD", subscriptions: [] };
}

function isLanguage(v: unknown): v is Language {
  return v === "en" || v === "id";
}
function isCurrency(v: unknown): v is Currency {
  return v === "USD" || v === "IDR";
}

/** Validate untrusted JSON (from storage or import). Returns null when invalid. */
export function parseState(raw: string): AppState | null {
  if (raw.length > MAX_IMPORT_BYTES) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const d = data as Record<string, unknown>;
  if (d.version !== 1) return null;
  if (!isLanguage(d.language) || !isCurrency(d.currency)) return null;
  if (!Array.isArray(d.subscriptions)) return null;
  // Deep validation of each subscription is added by the storage spec (task S-3).
  return data as AppState;
}

export function serializeState(state: AppState): string {
  return JSON.stringify(state);
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return (raw && parseState(raw)) || defaultState();
  } catch {
    return defaultState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, serializeState(state));
  } catch {
    /* storage full or unavailable: keep running in memory */
  }
}
