import type { Currency, Status, Subscription } from "../domain/types";
import { monthlyAmount, savedPerYear } from "../domain/money";
import { pulse } from "../domain/pulse";

export { savedPerYear };

/** Statuses that still cost money. Deceased subscriptions do not count. */
const SPENDING: readonly Status[] = [
  "alive",
  "life_support",
  "resuscitated",
  "zombie",
];

export function isSpending(sub: Subscription): boolean {
  return SPENDING.includes(sub.status);
}

/** Subscriptions that still cost money, optionally limited to one currency. */
export function activeSubscriptions(
  subs: readonly Subscription[],
  currency?: Currency,
): Subscription[] {
  return subs.filter(
    (s) => isSpending(s) && (currency === undefined || s.currency === currency),
  );
}

/** Monthly spend in minor units of `currency`. Never mixes currencies. */
export function monthlyTotal(
  subs: readonly Subscription[],
  currency: Currency,
): number {
  return activeSubscriptions(subs, currency).reduce(
    (sum, s) => sum + monthlyAmount(s.amount, s.cycle),
    0,
  );
}

/** Yearly spend = monthly total x 12 (same rule as savedPerYear). */
export function yearlyTotal(
  subs: readonly Subscription[],
  currency: Currency,
): number {
  return monthlyTotal(subs, currency) * 12;
}

export function pulseFor(sub: Subscription, now: Date): number {
  return pulse(sub.lastUsedAt, now);
}
