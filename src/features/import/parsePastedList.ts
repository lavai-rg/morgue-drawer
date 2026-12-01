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

/** Digits in groups of three joined by one repeated separator ("1.234.567"). No leading zero group. */
function isGrouped(s: string): boolean {
  if (!/^[1-9]\d{0,2}(?:[.,]\d{3})+$/.test(s)) return false;
  const seps = s.replace(/\d/g, "");
  return seps.split("").every((c) => c === seps[0]);
}

function isWholePart(s: string): boolean {
  return /^\d+$/.test(s) || isGrouped(s);
}

/**
 * Convert a major-unit amount string to minor units without floating point.
 *
 * - IDR (0 decimals): "." or "," is only valid as a thousands separator, in groups of exactly 3
 *   digits ("54.000", "54,000", "1.234.567"). Anything else with a separator is too_many_decimals.
 * - USD: the LAST "," or "." followed by 1-2 digits is the decimal separator; the other character
 *   may group thousands ("1,234.56", "1.234,56", "9,99"). A lone separator followed by 3 or more
 *   digits ("1.234", "1,234") is ambiguous and rejected as too_many_decimals. A repeated separator
 *   with 3-digit groups ("1.234.567") is read as thousands.
 */
export function parseAmount(input: string, currency: Currency): AmountResult {
  if (!/^\d[\d.,]*\d$|^\d$/.test(input)) return { ok: false, code: "invalid_amount" };
  const digits = DECIMALS[currency];
  let whole: string;
  let frac = "";
  const last = Math.max(input.lastIndexOf("."), input.lastIndexOf(","));
  if (last < 0) {
    whole = input;
  } else {
    const head = input.slice(0, last);
    const tail = input.slice(last + 1);
    const sep = input.charAt(last);
    if (digits === 0 && isGrouped(input)) {
      whole = input.replace(/[.,]/g, "");
    } else if (digits > 0 && tail.length <= digits) {
      // Thousands in the head must use the other separator character.
      if (!isWholePart(head) || head.includes(sep)) {
        return { ok: false, code: "invalid_amount" };
      }
      whole = head.replace(/[.,]/g, "");
      frac = tail;
    } else if (digits > 0 && tail.length === 3 && isGrouped(input) && /[.,].*[.,]/.test(input)) {
      whole = input.replace(/[.,]/g, "");
    } else if (isWholePart(head) && !(tail.length === 3 && /[.,]/.test(head))) {
      return { ok: false, code: "too_many_decimals" };
    } else {
      return { ok: false, code: "invalid_amount" };
    }
  }
  if (whole.length > 15) return { ok: false, code: "invalid_amount" };
  const minor = Number(whole + frac.padEnd(digits, "0"));
  if (!Number.isSafeInteger(minor)) return { ok: false, code: "amount_too_large" };
  if (minor <= 0) return { ok: false, code: "non_positive_amount" };
  return { ok: true, minor };
}
/**
 * A comma may be part of the amount ("Netflix, 9,99" or "Vidio, 54,000"). Digit-only fields right
 * after the amount cannot be cycles, so they are glued back onto the amount with ",".
 */
function mergeAmountParts(parts: string[]): string[] {
  const out = parts.slice(0, 2);
  let i = 2;
  while (out.length === 2 && i < parts.length && /^\d+$/.test(parts[i] ?? "") && /^\d/.test(out[1] ?? "")) {
    out[1] = `${out[1]},${parts[i]}`;
    i++;
  }
  return out.concat(parts.slice(i));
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
    const parts = mergeAmountParts(raw.split(",").map((p) => p.trim()));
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
