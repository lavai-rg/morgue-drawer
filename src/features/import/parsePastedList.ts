import type { Currency, Cycle, Subscription } from "../../domain/types";
import { MAX_NAME } from "../../storage/validate";

export const MAX_LINES = 200;
export const MAX_LINE_LENGTH = 200;
export const MAX_TEXT_LENGTH = MAX_LINES * 2 * MAX_LINE_LENGTH;

/** Error codes. Map them to i18n strings in the UI. */
export type ParseErrorCode =
  | "text_too_long"
  | "too_many_lines"
  | "line_too_long"
  | "empty_name"
  | "name_too_long"
  | "missing_amount"
  | "invalid_amount"
  | "non_positive_amount"
  | "too_many_decimals"
  | "amount_too_large"
  | "invalid_cycle"
  | "too_many_fields";

export interface ParseError {
  /** 1-based line number (0 when the whole text is rejected). */
  line: number;
  code: ParseErrorCode;
}

export interface ParseResult {
  valid: Subscription[];
  errors: ParseError[];
}

export interface SubscriptionFactory {
  newId: () => string;
  /** Today as YYYY-MM-DD, used for startedAt. */
  today: () => string;
}

const DECIMALS: Record<Currency, number> = { USD: 2, IDR: 0 };
const CYCLES: readonly string[] = ["weekly", "monthly", "yearly"];

let counter = 0;
export const defaultFactory: SubscriptionFactory = {
  newId: () =>
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `sub-${Date.now().toString(36)}-${(counter++).toString(36)}`,
  today: () => new Date().toISOString().slice(0, 10),
};

type AmountResult = { ok: true; minor: number } | { ok: false; code: ParseErrorCode };

/** Convert a major-unit decimal string to minor units without floating point. */
export function parseAmount(input: string, currency: Currency): AmountResult {
  const m = /^(\d{1,15})(?:\.(\d+))?$/.exec(input);
  if (!m) return { ok: false, code: "invalid_amount" };
  const whole = m[1] ?? "";
  const frac = m[2] ?? "";
  const digits = DECIMALS[currency];
  if (frac.length > digits) return { ok: false, code: "too_many_decimals" };
  const minor = Number(whole + frac.padEnd(digits, "0"));
  if (!Number.isSafeInteger(minor)) return { ok: false, code: "amount_too_large" };
  if (minor <= 0) return { ok: false, code: "non_positive_amount" };
  return { ok: true, minor };
}

/** Parse "name, amount[, cycle]" lines. Never throws. */
export function parsePastedList(
  text: string,
  defaultCurrency: Currency,
  factory: SubscriptionFactory = defaultFactory,
): ParseResult {
  const valid: Subscription[] = [];
  const errors: ParseError[] = [];
  if (typeof text !== "string") return { valid, errors };
  if (text.length > MAX_TEXT_LENGTH) {
    return { valid, errors: [{ line: 0, code: "text_too_long" }] };
  }
  const currency: Currency = defaultCurrency === "IDR" ? "IDR" : "USD";
  const lines = text.split(/\r\n|\r|\n/);
  let used = 0;

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    const raw = lines[i] ?? "";
    if (raw.trim() === "") continue;
    used++;
    if (used > MAX_LINES) {
      errors.push({ line: lineNo, code: "too_many_lines" });
      break;
    }
    if (raw.length > MAX_LINE_LENGTH) {
      errors.push({ line: lineNo, code: "line_too_long" });
      continue;
    }
    const parts = raw.split(",").map((p) => p.trim());
    if (parts.length > 3) {
      errors.push({ line: lineNo, code: "too_many_fields" });
      continue;
    }
    const name = parts[0] ?? "";
    if (name === "") {
      errors.push({ line: lineNo, code: "empty_name" });
      continue;
    }
    if (name.length > MAX_NAME) {
      errors.push({ line: lineNo, code: "name_too_long" });
      continue;
    }
    const amountText = parts[1];
    if (amountText === undefined || amountText === "") {
      errors.push({ line: lineNo, code: "missing_amount" });
      continue;
    }
    const amount = parseAmount(amountText, currency);
    if (!amount.ok) {
      errors.push({ line: lineNo, code: amount.code });
      continue;
    }
    let cycle: Cycle = "monthly";
    const cycleText = parts[2];
    if (cycleText !== undefined) {
      const c = cycleText.toLowerCase();
      if (!CYCLES.includes(c)) {
        errors.push({ line: lineNo, code: "invalid_cycle" });
        continue;
      }
      cycle = c as Cycle;
    }
    valid.push({
      id: factory.newId(),
      name,
      amount: amount.minor,
      currency,
      cycle,
      startedAt: factory.today(),
      status: "alive",
      steps: [],
    });
  }
  return { valid, errors };
}
