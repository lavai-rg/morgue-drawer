import {
  ageMonths,
  annualAmount,
  formatMoney,
  monthlyAmount,
  type Language,
  type Subscription,
} from "../../domain";
import { LOCALES, translate, type TranslationKey } from "../../i18n";

export const CERT_WIDTH = 1200;
export const CERT_HEIGHT = 800;
export const MAX_NAME_LENGTH = 40;
export const CAUSE_KEYS = [
  "cert.cause.0",
  "cert.cause.1",
  "cert.cause.2",
  "cert.cause.3",
  "cert.cause.4",
] as const satisfies readonly TranslationKey[];

export type LineRole =
  | "title"
  | "label"
  | "name"
  | "body"
  | "cause"
  | "signature";

export interface LayoutLine {
  role: LineRole;
  text: string;
  x: number;
  y: number;
  /** Font size in px. */
  size: number;
  align: "left" | "center" | "right";
}

export interface CertificateLayout {
  width: number;
  height: number;
  lines: LayoutLine[];
}

/** Truncate to at most `max` code points, ending in an ellipsis when cut. */
export function truncateName(name: string, max: number = MAX_NAME_LENGTH): string {
  // Collapse control characters and whitespace runs so user text stays on one line.
  const clean = name.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
  const chars = Array.from(clean);
  if (chars.length <= max) return clean;
  return chars.slice(0, max - 1).join("").trimEnd() + "\u2026";
}

/** FNV-1a 32-bit hash. Stable across runs and platforms. */
export function stableHash(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function causeKeyFor(id: string): (typeof CAUSE_KEYS)[number] {
  return CAUSE_KEYS[stableHash(id) % CAUSE_KEYS.length] as (typeof CAUSE_KEYS)[number];
}

function deathDate(sub: Subscription, now: Date): Date {
  if (sub.declaredDeadAt) {
    const d = new Date(`${sub.declaredDeadAt}T00:00:00Z`);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return now;
}

export function certificateLayout(
  sub: Subscription,
  lang: Language,
  now: Date,
): CertificateLayout {
  const locale = LOCALES[lang];
  const t = (key: TranslationKey, vars?: Record<string, string | number>) =>
    translate(lang, key, vars);
  const died = deathDate(sub, now);
  const months = ageMonths(sub.startedAt, died);
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(died);
  const cx = CERT_WIDTH / 2;

  const lines: LayoutLine[] = [
    { role: "title", text: t("cert.title"), x: cx, y: 190, size: 54, align: "center" },
    { role: "label", text: t("cert.certifies"), x: cx, y: 260, size: 24, align: "center" },
    {
      role: "name",
      text: truncateName(sub.name),
      x: cx,
      y: 325,
      size: 44,
      align: "center",
    },
    {
      role: "body",
      text: t("cert.monthlyCost", {
        amount: formatMoney(monthlyAmount(sub.amount, sub.cycle), sub.currency, locale),
      }),
      x: cx,
      y: 400,
      size: 28,
      align: "center",
    },
    {
      role: "body",
      text: t("cert.age", { months }),
      x: cx,
      y: 445,
      size: 28,
      align: "center",
    },
    { role: "body", text: t("cert.date", { date }), x: cx, y: 490, size: 28, align: "center" },
    {
      role: "body",
      text: t("cert.savings", {
        amount: formatMoney(annualAmount(sub.amount, sub.cycle), sub.currency, locale),
      }),
      x: cx,
      y: 535,
      size: 28,
      align: "center",
    },
    { role: "label", text: t("cert.causeLabel"), x: cx, y: 600, size: 22, align: "center" },
    { role: "cause", text: t(causeKeyFor(sub.id)), x: cx, y: 645, size: 32, align: "center" },
    { role: "signature", text: t("cert.signature"), x: cx, y: 710, size: 24, align: "center" },
  ];
  return { width: CERT_WIDTH, height: CERT_HEIGHT, lines };
}
