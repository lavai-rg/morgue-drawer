import fc from "fast-check";
import type { AppState, Subscription } from "../src/domain";

export const isoDate = fc
  .date({ min: new Date("2000-01-01T00:00:00Z"), max: new Date("2099-12-31T00:00:00Z"), noInvalidDate: true })
  .map((d) => d.toISOString().slice(0, 10));

const text = (max: number) =>
  fc.string({ maxLength: max }).filter((s) => s.length <= max);

export const subscriptionArb: fc.Arbitrary<Subscription> = fc.record(
  {
    id: fc.string({ minLength: 1, maxLength: 30 }),
    name: fc
      .string({ minLength: 1, maxLength: 80 })
      .map((s) => s.trim())
      .filter((s) => s.length >= 1),
    amount: fc.integer({ min: 1, max: 100_000_000 }),
    currency: fc.constantFrom("USD" as const, "IDR" as const),
    cycle: fc.constantFrom("weekly" as const, "monthly" as const, "yearly" as const),
    startedAt: isoDate,
    lastUsedAt: isoDate,
    nextChargeAt: isoDate,
    status: fc.constantFrom(
      "alive" as const,
      "life_support" as const,
      "deceased" as const,
      "zombie" as const,
      "resuscitated" as const,
    ),
    declaredDeadAt: isoDate,
    note: text(500),
    cancelUrl: fc.constantFrom("https://example.com/cancel", "http://a.test/x?y=1"),
    steps: fc.array(fc.record({ text: text(200), done: fc.boolean() }), { maxLength: 5 }),
  },
  { requiredKeys: ["id", "name", "amount", "currency", "cycle", "startedAt", "status", "steps"] },
) as fc.Arbitrary<Subscription>;

export const stateArb: fc.Arbitrary<AppState> = fc
  .record({
    language: fc.constantFrom("en" as const, "id" as const),
    currency: fc.constantFrom("USD" as const, "IDR" as const),
    subscriptions: fc.uniqueArray(subscriptionArb, {
      maxLength: 8,
      selector: (s) => s.id,
    }),
  })
  .map((r) => ({ version: 1 as const, ...r }));

export const baseSub = (over: Partial<Subscription> = {}): Subscription => ({
  id: "a",
  name: "Netflix",
  amount: 999,
  currency: "USD",
  cycle: "monthly",
  startedAt: "2026-01-01",
  status: "alive",
  steps: [],
  ...over,
});
