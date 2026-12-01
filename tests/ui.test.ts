import { describe, expect, it } from "vitest";
import { allowedActions } from "../src/domain/status";
import type { Status } from "../src/domain/types";
import { DICTIONARIES } from "../src/i18n";
import { buildSampleSubscriptions } from "../src/features/demo/sampleData";
import { validateSubscription } from "../src/storage/validate";
import { pulse } from "../src/domain/pulse";
import {
  actionLabelKey,
  ekgPath,
  formatIsoDate,
  orderActions,
  statusIcon,
  statusLabelKey,
  todayIso,
} from "../src/ui/helpers";

const STATUSES: Status[] = ["alive", "life_support", "deceased", "zombie", "resuscitated"];

describe("ui helpers", () => {
  it("maps every status to a distinct icon and an existing label key", () => {
    const icons = STATUSES.map(statusIcon);
    expect(new Set(icons).size).toBe(STATUSES.length);
    for (const s of STATUSES) expect(DICTIONARIES.en[statusLabelKey(s)]).toBeTruthy();
  });

  it("orders only allowed actions and has labels for all", () => {
    expect(orderActions(allowedActions("deceased"))).toEqual(["report_zombie"]);
    expect(orderActions(allowedActions("zombie"))).toEqual(["recancel"]);
    expect(orderActions(allowedActions("life_support"))).toEqual(["declare_dead", "resuscitate"]);
    expect(orderActions(allowedActions("alive"))).toEqual(["flag_life_support", "declare_dead"]);
    for (const a of orderActions(["flag_life_support", "declare_dead", "resuscitate", "report_zombie", "recancel"])) {
      expect(DICTIONARIES.id[actionLabelKey(a)]).toBeTruthy();
    }
  });

  it("formats today as UTC ISO date", () => {
    expect(todayIso(new Date("2026-11-05T23:59:00Z"))).toBe("2026-11-05");
  });

  it("formats dates and tolerates bad input", () => {
    expect(formatIsoDate("2026-01-02", "en-US")).toContain("2026");
    expect(formatIsoDate("nope", "en-US")).toBe("nope");
  });

  it("draws a flat line at pulse 0 and a beating line otherwise", () => {
    expect(ekgPath(0)).toBe("M0 20 H200");
    expect(ekgPath(-5)).toBe("M0 20 H200");
    expect(ekgPath(60).length).toBeGreaterThan(ekgPath(0).length);
    expect(ekgPath(60)).not.toMatch(/NaN/);
  });
});

describe("sample data", () => {
  const now = new Date("2026-11-10T12:00:00Z");
  for (const currency of ["USD", "IDR"] as const) {
    it(`builds 6 valid, alive, unique subscriptions in ${currency}`, () => {
      const subs = buildSampleSubscriptions(currency, now, () => [], "x");
      expect(subs).toHaveLength(6);
      expect(new Set(subs.map((s) => s.id)).size).toBe(6);
      for (const s of subs) {
        expect(s.status).toBe("alive");
        expect(s.currency).toBe(currency);
        expect(validateSubscription(s)).not.toBeNull();
      }
      const pulses = subs.map((s) => pulse(s.lastUsedAt, now));
      expect(pulses).toContain(100);
      expect(pulses).toContain(0);
      expect(new Set(pulses).size).toBeGreaterThan(3);
    });
  }

  it("uses different ids for different suffixes", () => {
    const a = buildSampleSubscriptions("USD", now, () => [], "a");
    const b = buildSampleSubscriptions("USD", now, () => [], "b");
    expect(a[0]?.id).not.toBe(b[0]?.id);
  });
});
