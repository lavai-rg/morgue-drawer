const DAY_MS = 24 * 60 * 60 * 1000;

function parseDay(iso: string): number {
  return Date.parse(`${iso}T00:00:00Z`);
}

/**
 * Pulse 0-100 from the last-used date.
 * <= 7 days ago: 100. >= 90 days ago or never used: 0. Linear in between.
 */
export function pulse(lastUsedAt: string | undefined, now: Date): number {
  if (!lastUsedAt) return 0;
  const last = parseDay(lastUsedAt);
  if (Number.isNaN(last)) return 0;
  const days = Math.max(0, Math.floor((now.getTime() - last) / DAY_MS));
  if (days <= 7) return 100;
  if (days >= 90) return 0;
  return Math.round(100 * (1 - (days - 7) / (90 - 7)));
}

export const LIFE_SUPPORT_THRESHOLD = 30;

export function shouldSuggestLifeSupport(p: number): boolean {
  return p < LIFE_SUPPORT_THRESHOLD;
}

/** Whole months between startedAt and now (never negative). */
export function ageMonths(startedAt: string, now: Date): number {
  const start = new Date(`${startedAt}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) return 0;
  let months =
    (now.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (now.getUTCMonth() - start.getUTCMonth());
  if (now.getUTCDate() < start.getUTCDate()) months -= 1;
  return Math.max(0, months);
}
