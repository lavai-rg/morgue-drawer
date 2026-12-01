import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  ageMonths,
  allowedActions,
  monthlyAmount,
  pulse,
  savedPerYear,
  transition,
  type Cycle,
  type Status,
  type StatusAction,
  type Subscription,
} from "../src/domain";

const cycles: Cycle[] = ["weekly", "monthly", "yearly"];
const statuses: Status[] = [
  "alive",
  "life_support",
  "deceased",
  "zombie",
  "resuscitated",
];
const actions: StatusAction[] = [
  "flag_life_support",
  "declare_dead",
  "resuscitate",
  "report_zombie",
  "recancel",
];

const sub = (over: Partial<Subscription>): Subscription => ({
  id: "x",
  name: "Test",
  amount: 1000,
  currency: "USD",
  cycle: "monthly",
  startedAt: "2026-01-01",
  status: "alive",
  steps: [],
  ...over,
});

describe("monthlyAmount", () => {
  it("is never negative and is monotonic in amount", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 10_000_000 }),
        fc.integer({ min: 0, max: 10_000_000 }),
        fc.constantFrom(...cycles),
        (a, b, cycle) => {
          const lo = Math.min(a, b);
          const hi = Math.max(a, b);
          expect(monthlyAmount(lo, cycle)).toBeGreaterThanOrEqual(0);
          expect(monthlyAmount(lo, cycle)).toBeLessThanOrEqual(
            monthlyAmount(hi, cycle),
          );
        },
      ),
    );
  });

  it("converts known values", () => {
    expect(monthlyAmount(1200, "yearly")).toBe(100);
    expect(monthlyAmount(1000, "monthly")).toBe(1000);
    expect(monthlyAmount(1200, "weekly")).toBe(5200);
  });
});

describe("savedPerYear", () => {
  it("sums only deceased subscriptions in the given currency", () => {
    const subs = [
      sub({ id: "a", status: "deceased", amount: 1000 }),
      sub({ id: "b", status: "alive", amount: 5000 }),
      sub({ id: "c", status: "deceased", amount: 2000, currency: "IDR" }),
    ];
    expect(savedPerYear(subs, "USD")).toBe(12_000);
    expect(savedPerYear(subs, "IDR")).toBe(24_000);
  });
});

describe("status machine", () => {
  it("only allows transitions listed in the blueprint", () => {
    const allowed = new Set([
      "alive:flag_life_support:life_support",
      "alive:declare_dead:deceased",
      "life_support:declare_dead:deceased",
      "life_support:resuscitate:resuscitated",
      "resuscitated:flag_life_support:life_support",
      "resuscitated:declare_dead:deceased",
      "deceased:report_zombie:zombie",
      "zombie:recancel:deceased",
    ]);
    for (const from of statuses) {
      for (const action of actions) {
        const to = transition(from, action);
        if (to !== null) expect(allowed.has(`${from}:${action}:${to}`)).toBe(true);
      }
    }
  });

  it("never goes from deceased straight back to alive", () => {
    for (const action of actions) {
      expect(transition("deceased", action)).not.toBe("alive");
    }
    expect(allowedActions("deceased")).toEqual(["report_zombie"]);
  });
});

describe("pulse", () => {
  const now = new Date("2026-12-01T00:00:00Z");
  it("is 0 when never used, 100 when used this week", () => {
    expect(pulse(undefined, now)).toBe(0);
    expect(pulse("2026-11-28", now)).toBe(100);
    expect(pulse("2026-01-01", now)).toBe(0);
  });
  it("stays within 0..100 and does not increase as time passes", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 400 }),
        fc.integer({ min: 0, max: 400 }),
        (d1, d2) => {
          const day = (d: number) =>
            new Date(now.getTime() - d * 86_400_000).toISOString().slice(0, 10);
          const near = pulse(day(Math.min(d1, d2)), now);
          const far = pulse(day(Math.max(d1, d2)), now);
          expect(near).toBeLessThanOrEqual(100);
          expect(far).toBeGreaterThanOrEqual(0);
          expect(far).toBeLessThanOrEqual(near);
        },
      ),
    );
  });
});

describe("ageMonths", () => {
  it("counts whole months and is never negative", () => {
    expect(ageMonths("2026-01-15", new Date("2026-03-14T00:00:00Z"))).toBe(1);
    expect(ageMonths("2026-01-15", new Date("2026-03-15T00:00:00Z"))).toBe(2);
    expect(ageMonths("2030-01-01", new Date("2026-01-01T00:00:00Z"))).toBe(0);
  });
});
