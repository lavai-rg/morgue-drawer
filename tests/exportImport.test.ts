import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { exportToJson, importFromJson } from "../src/storage/exportImport";
import { defaultState } from "../src/storage/storage";
import { baseSub, stateArb } from "./arbitraries";

describe("export/import", () => {
  it("round-trips any valid state", () => {
    fc.assert(
      fc.property(stateArb, (s) => {
        const r = importFromJson(exportToJson(s));
        expect(r).toEqual({ ok: true, state: s });
      }),
    );
  });

  it("rejects oversized input", () => {
    expect(importFromJson(" ".repeat(1_000_001))).toEqual({ ok: false, code: "too_large" });
    // multi-byte characters: under 1M UTF-16 units but over 1 MB in bytes
    expect(importFromJson("é".repeat(600_000))).toEqual({ ok: false, code: "too_large" });
  });

  it("returns specific codes", () => {
    expect(importFromJson("nope")).toEqual({ ok: false, code: "invalid_json" });
    expect(importFromJson("[]")).toEqual({ ok: false, code: "invalid_state" });
    expect(importFromJson("null")).toEqual({ ok: false, code: "invalid_state" });
    expect(importFromJson(JSON.stringify({ ...defaultState(), version: 2 }))).toEqual({ ok: false, code: "wrong_version" });
    expect(
      importFromJson(JSON.stringify({ ...defaultState(), subscriptions: [baseSub({ amount: 0 })] })),
    ).toEqual({ ok: false, code: "invalid_state" });
  });

  it("never throws on arbitrary input", () => {
    fc.assert(
      fc.property(fc.oneof(fc.string(), fc.json()), (raw) => {
        expect(() => importFromJson(raw)).not.toThrow();
      }),
    );
  });
});
