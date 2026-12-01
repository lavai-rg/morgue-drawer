import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  activeSubscriptions,
  monthlyTotal,
  pulseFor,
  savedPerYear,
  yearlyTotal,
} from "../src/state/selectors";
import { baseSub, subscriptionArb } from "./arbitraries";

describe("selectors", () => {
  const subs = [
    baseSub({ id: "1", amount: 1000 }),
    baseSub({ id: "2", amount: 1200, cycle: "yearly", status: "zombie" }),
    baseSub({ id: "3", amount: 5000, status: "deceased" }),
    baseSub({ id: "4", amount: 70000, currency: "IDR", status: "life_support" }),
    baseSub({ id: "5", amount: 300, status: "resuscitated" }),
  ];

  it("counts only spending statuses in the given currency", () => {
    expect(monthlyTotal(subs, "USD")).toBe(1000 + 100 + 300);
    expect(monthlyTotal(subs, "IDR")).toBe(70000);
    expect(yearlyTotal(subs, "USD")).toBe(1400 * 12);
    expect(savedPerYear(subs, "USD")).toBe(60000);
  });

  it("activeSubscriptions excludes deceased", () => {
    expect(activeSubscriptions(subs).map((s) => s.id)).toEqual(["1", "2", "4", "5"]);
    expect(activeSubscriptions(subs, "IDR").map((s) => s.id)).toEqual(["4"]);
  });

  it("pulseFor uses lastUsedAt", () => {
    const now = new Date("2026-12-01T00:00:00Z");
    expect(pulseFor(baseSub(), now)).toBe(0);
    expect(pulseFor(baseSub({ lastUsedAt: "2026-11-30" }), now)).toBe(100);
  });

  it("totals are non-negative, yearly = 12 x monthly, deceased never counted", () => {
    fc.assert(
      fc.property(fc.array(subscriptionArb, { maxLength: 10 }), (list) => {
        for (const c of ["USD", "IDR"] as const) {
          expect(monthlyTotal(list, c)).toBeGreaterThanOrEqual(0);
          expect(yearlyTotal(list, c)).toBe(monthlyTotal(list, c) * 12);
          const withoutDead = list.filter((s) => s.status !== "deceased");
          expect(monthlyTotal(list, c)).toBe(monthlyTotal(withoutDead, c));
        }
      }),
    );
  });
});
