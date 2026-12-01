import type { Currency, Cycle, Subscription } from "./types";

const MINOR_DIGITS: Record<Currency, number> = { USD: 2, IDR: 0 };

/** Convert an amount in the cycle's period to a monthly amount (smallest unit, rounded). */
export function monthlyAmount(amount: number, cycle: Cycle): number {
  switch (cycle) {
    case "weekly":
      return Math.round((amount * 52) / 12);
    case "monthly":
      return amount;
    case "yearly":
      return Math.round(amount / 12);
  }
}

export function annualAmount(amount: number, cycle: Cycle): number {
  return monthlyAmount(amount, cycle) * 12;
}

/** Sum of yearly savings for subscriptions in the given currency that are deceased. */
export function savedPerYear(
  subscriptions: readonly Subscription[],
  currency: Currency,
): number {
  return subscriptions
    .filter((s) => s.status === "deceased" && s.currency === currency)
    .reduce((sum, s) => sum + annualAmount(s.amount, s.cycle), 0);
}

export function formatMoney(
  minorUnits: number,
  currency: Currency,
  locale: string,
): string {
  const digits = MINOR_DIGITS[currency];
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(minorUnits / 10 ** digits);
}
