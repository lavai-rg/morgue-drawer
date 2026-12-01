import type { AppState } from "../domain/types";
import { validateState } from "./validate";

export const STORAGE_KEY = "morgue-drawer:v1";
const MAX_IMPORT_BYTES = 1_000_000;

export function defaultState(): AppState {
  return { version: 1, language: "en", currency: "USD", subscriptions: [] };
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
  return validateState(data);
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
