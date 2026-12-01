import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { parseState, serializeState } from "../src/storage/storage";
import { isIsoDate, MAX_SUBSCRIPTIONS } from "../src/storage/validate";
import { baseSub, stateArb } from "./arbitraries";

const stateWith = (subs: unknown[]) =>
  JSON.stringify({ version: 1, language: "en", currency: "USD", subscriptions: subs });

describe("parseState deep validation", () => {
  it("accepts a valid subscription and round-trips generated states", () => {
    expect(parseState(stateWith([baseSub()]))).not.toBeNull();
    fc.assert(
      fc.property(stateArb, (s) => {
        expect(parseState(serializeState(s))).toEqual(s);
      }),
    );
  });

  const bad: [string, Record<string, unknown>][] = [
    ["empty id", { id: "" }],
    ["numeric id", { id: 5 }],
    ["blank name", { name: "   " }],
    ["long name", { name: "x".repeat(81) }],
    ["zero amount", { amount: 0 }],
    ["negative amount", { amount: -5 }],
    ["fractional amount", { amount: 1.5 }],
    ["unsafe amount", { amount: 2 ** 60 }],
    ["string amount", { amount: "10" }],
    ["unknown currency", { currency: "EUR" }],
    ["unknown cycle", { cycle: "daily" }],
    ["bad startedAt", { startedAt: "2026-02-30" }],
    ["non-padded startedAt", { startedAt: "2026-1-1" }],
    ["bad lastUsedAt", { lastUsedAt: "yesterday" }],
    ["null nextChargeAt", { nextChargeAt: null }],
    ["bad declaredDeadAt", { declaredDeadAt: "2026-13-01" }],
    ["unknown status", { status: "undead" }],
    ["steps not array", { steps: {} }],
    ["step text too long", { steps: [{ text: "x".repeat(201), done: false }] }],
    ["step done not boolean", { steps: [{ text: "a", done: "no" }] }],
    ["step not object", { steps: ["a"] }],
    ["long note", { note: "x".repeat(501) }],
    ["javascript url", { cancelUrl: "javascript:alert(1)" }],
    ["data url", { cancelUrl: "data:text/html,hi" }],
    ["ftp url", { cancelUrl: "ftp://example.com" }],
    ["long url", { cancelUrl: "https://example.com/" + "a".repeat(300) }],
  ];
  for (const [label, over] of bad) {
    it(`rejects the whole state: ${label}`, () => {
      expect(parseState(stateWith([baseSub({ id: "ok", name: "Fine" }), { ...baseSub(), ...over }]))).toBeNull();
    });
  }

  it("rejects non-object items and duplicate ids", () => {
    expect(parseState(stateWith([null]))).toBeNull();
    expect(parseState(stateWith([[]]))).toBeNull();
    expect(parseState(stateWith([baseSub(), baseSub()]))).toBeNull();
  });

  it("trims names and drops unknown keys", () => {
    const s = parseState(stateWith([{ ...baseSub(), name: "  Hulu ", evil: 1 }]));
    expect(s?.subscriptions[0]?.name).toBe("Hulu");
    expect(s?.subscriptions[0]).not.toHaveProperty("evil");
  });

  it("caps subscriptions at 500", () => {
    const make = (n: number) =>
      Array.from({ length: n }, (_, i) => baseSub({ id: `id${i}` }));
    expect(parseState(stateWith(make(MAX_SUBSCRIPTIONS)))).not.toBeNull();
    expect(parseState(stateWith(make(MAX_SUBSCRIPTIONS + 1)))).toBeNull();
  });

  it("never throws on arbitrary JSON values", () => {
    fc.assert(
      fc.property(fc.json(), (j) => {
        expect(() => parseState(j)).not.toThrow();
      }),
    );
  });

  it("validates dates", () => {
    expect(isIsoDate("2024-02-29")).toBe(true);
    expect(isIsoDate("2026-02-29")).toBe(false);
    expect(isIsoDate("0001-01-01")).toBe(false);
    expect(isIsoDate(20260101)).toBe(false);
  });
});
