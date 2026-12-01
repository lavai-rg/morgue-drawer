import type { AppState } from "../domain/types";
import { validateState } from "./validate";

export const MAX_IMPORT_BYTES = 1_000_000;

export type ImportErrorCode =
  | "too_large"
  | "invalid_json"
  | "wrong_version"
  | "invalid_state";

export type ImportResult =
  | { ok: true; state: AppState }
  | { ok: false; code: ImportErrorCode };

export function exportToJson(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

/** Validate untrusted JSON text. Never throws. */
export function importFromJson(raw: string): ImportResult {
  if (typeof raw !== "string") return { ok: false, code: "invalid_json" };
  // Length in UTF-16 units is a cheap lower bound; check bytes only when needed.
  if (
    raw.length > MAX_IMPORT_BYTES ||
    new TextEncoder().encode(raw).length > MAX_IMPORT_BYTES
  ) {
    return { ok: false, code: "too_large" };
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, code: "invalid_json" };
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return { ok: false, code: "invalid_state" };
  }
  if ((data as Record<string, unknown>).version !== 1) {
    return { ok: false, code: "wrong_version" };
  }
  const state = validateState(data);
  return state ? { ok: true, state } : { ok: false, code: "invalid_state" };
}
