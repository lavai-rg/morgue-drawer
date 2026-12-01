import type {
  AppState,
  CancelStep,
  Currency,
  Cycle,
  Language,
  Status,
  Subscription,
} from "../domain/types";

export const MAX_SUBSCRIPTIONS = 500;
export const MAX_NAME = 80;
export const MAX_STEPS = 50;
export const MAX_STEP_TEXT = 200;
export const MAX_NOTE = 500;
export const MAX_URL = 300;

const CYCLES: readonly string[] = ["weekly", "monthly", "yearly"];
const STATUSES: readonly string[] = [
  "alive",
  "life_support",
  "deceased",
  "zombie",
  "resuscitated",
];

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function isLanguage(v: unknown): v is Language {
  return v === "en" || v === "id";
}
export function isCurrency(v: unknown): v is Currency {
  return v === "USD" || v === "IDR";
}

/** True for a real calendar date written as YYYY-MM-DD. */
export function isIsoDate(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const y = Number(v.slice(0, 4));
  const m = Number(v.slice(5, 7));
  const d = Number(v.slice(8, 10));
  const date = new Date(Date.UTC(y, m - 1, d));
  // Date.UTC maps years 0-99 to 1900-1999, so compare via ISO string of a fixed-year date.
  if (y < 100) return false;
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

export function isHttpUrl(v: unknown): v is string {
  if (typeof v !== "string" || v.length === 0 || v.length > MAX_URL) return false;
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function validateStep(v: unknown): CancelStep | null {
  if (!isRecord(v)) return null;
  if (typeof v.text !== "string" || v.text.length > MAX_STEP_TEXT) return null;
  if (typeof v.done !== "boolean") return null;
  return { text: v.text, done: v.done };
}

/**
 * Validate one untrusted subscription. Returns a fresh object holding only
 * known keys (the name is trimmed), or null when anything is invalid.
 */
export function validateSubscription(v: unknown): Subscription | null {
  if (!isRecord(v)) return null;
  if (typeof v.id !== "string" || v.id.length === 0 || v.id.length > 100) return null;
  if (typeof v.name !== "string") return null;
  const name = v.name.trim();
  if (name.length < 1 || name.length > MAX_NAME) return null;
  if (
    typeof v.amount !== "number" ||
    !Number.isSafeInteger(v.amount) ||
    v.amount <= 0
  )
    return null;
  if (!isCurrency(v.currency)) return null;
  if (typeof v.cycle !== "string" || !CYCLES.includes(v.cycle)) return null;
  if (!isIsoDate(v.startedAt)) return null;
  if (typeof v.status !== "string" || !STATUSES.includes(v.status)) return null;
  if (!Array.isArray(v.steps) || v.steps.length > MAX_STEPS) return null;

  const steps: CancelStep[] = [];
  for (const s of v.steps) {
    const step = validateStep(s);
    if (!step) return null;
    steps.push(step);
  }

  const out: Subscription = {
    id: v.id,
    name,
    amount: v.amount,
    currency: v.currency,
    cycle: v.cycle as Cycle,
    startedAt: v.startedAt,
    status: v.status as Status,
    steps,
  };

  for (const key of ["lastUsedAt", "nextChargeAt", "declaredDeadAt"] as const) {
    const value = v[key];
    if (value === undefined) continue;
    if (!isIsoDate(value)) return null;
    out[key] = value;
  }
  if (v.note !== undefined) {
    if (typeof v.note !== "string" || v.note.length > MAX_NOTE) return null;
    out.note = v.note;
  }
  if (v.cancelUrl !== undefined) {
    if (!isHttpUrl(v.cancelUrl)) return null;
    out.cancelUrl = v.cancelUrl;
  }
  return out;
}

/** Validate an untrusted, already-parsed state object. Null when invalid. */
export function validateState(data: unknown): AppState | null {
  if (!isRecord(data)) return null;
  if (data.version !== 1) return null;
  if (!isLanguage(data.language) || !isCurrency(data.currency)) return null;
  if (!Array.isArray(data.subscriptions)) return null;
  if (data.subscriptions.length > MAX_SUBSCRIPTIONS) return null;
  const seen = new Set<string>();
  const subscriptions: Subscription[] = [];
  for (const item of data.subscriptions) {
    const sub = validateSubscription(item);
    if (!sub || seen.has(sub.id)) return null;
    seen.add(sub.id);
    subscriptions.push(sub);
  }
  return {
    version: 1,
    language: data.language,
    currency: data.currency,
    subscriptions,
  };
}
