import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { parseAmount, parsePastedList, type SubscriptionFactory } from "../src/features/import/parsePastedList";
import { validateSubscription } from "../src/storage/validate";

let n = 0;
const factory: SubscriptionFactory = { newId: () => `id${n++}`, today: () => "2026-03-01" };
const parse = (t: string, c: "USD" | "IDR" = "USD") => parsePastedList(t, c, factory);

describe("parsePastedList", () => {
  it("converts USD major units to cents and defaults to monthly", () => {
    const r = parse("Netflix, 9.99\nSpotify,10,Yearly\nGym, 5.5, WEEKLY");
    expect(r.errors).toEqual([]);
    expect(r.valid.map((s) => [s.name, s.amount, s.cycle])).toEqual([
      ["Netflix", 999, "monthly"],
      ["Spotify", 1000, "yearly"],
      ["Gym", 550, "weekly"],
    ]);
    expect(r.valid[0]).toMatchObject({ currency: "USD", startedAt: "2026-03-01", status: "alive", steps: [] });
  });

  it("keeps IDR amounts as rupiah", () => {
    const r = parse("Vidio, 54000", "IDR");
    expect(r.valid[0]).toMatchObject({ amount: 54000, currency: "IDR" });
  });

  it("is exact for tricky decimals", () => {
    expect(parse("a, 0.29").valid[0]?.amount).toBe(29);
    expect(parse("a, 1.1").valid[0]?.amount).toBe(110);
  });

  it("reports line numbers and codes, skipping blank lines", () => {
    const r = parse(
      ["", "ok, 1", ", 5", "x", "x, abc", "x, 0", "x, -3", "x, 1.234", "x, 5, daily", "x, 1, monthly, extra", "x, NaN", "x, 1e3", "x, 0.00"].join("\n"),
    );
    expect(r.valid).toHaveLength(1);
    expect(r.errors).toEqual([
      { line: 3, code: "empty_name" },
      { line: 4, code: "missing_amount" },
      { line: 5, code: "invalid_amount" },
      { line: 6, code: "non_positive_amount" },
      { line: 7, code: "invalid_amount" },
      { line: 8, code: "too_many_decimals" },
      { line: 9, code: "invalid_cycle" },
      { line: 10, code: "too_many_fields" },
      { line: 11, code: "invalid_amount" },
      { line: 12, code: "invalid_amount" },
      { line: 13, code: "non_positive_amount" },
    ]);
  });

  it("rejects decimals for IDR", () => {
    expect(parse("a, 10.5", "IDR").errors).toEqual([{ line: 1, code: "too_many_decimals" }]);
  });

  it("rejects long names, long lines, huge amounts", () => {
    expect(parse(`${"x".repeat(81)}, 1`).errors[0]?.code).toBe("name_too_long");
    expect(parse(`a, 1, ${" ".repeat(250)}`).errors[0]?.code).toBe("line_too_long");
    expect(parse("a, 99999999999999").errors[0]?.code).toBe("amount_too_large");
  });

  it("limits to 200 lines", () => {
    const text = Array.from({ length: 205 }, (_, i) => `s${i}, 1`).join("\n");
    const r = parse(text);
    expect(r.valid).toHaveLength(200);
    expect(r.errors).toEqual([{ line: 201, code: "too_many_lines" }]);
  });

  it("handles CRLF", () => {
    expect(parse("a, 1\r\nb, 2").valid).toHaveLength(2);
  });

  it("never throws on arbitrary strings and only yields valid subscriptions", () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 2000 }), fc.constantFrom("USD" as const, "IDR" as const), (text, cur) => {
        const r = parse(text, cur);
        for (const s of r.valid) expect(validateSubscription(s)).not.toBeNull();
        for (const e of r.errors) expect(e.line).toBeGreaterThanOrEqual(0);
      }),
    );
    fc.assert(
      fc.property(fc.string({ unit: "binary" }), (text) => {
        expect(() => parse(text)).not.toThrow();
      }),
    );
  });

  it("round-trips generated well-formed lines", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 1_000_000 }),
        fc.constantFrom("weekly", "monthly", "yearly"),
        (cents, cycle) => {
          const text = `Svc, ${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}, ${cycle}`;
          expect(parse(text).valid[0]).toMatchObject({ amount: cents, cycle });
        },
      ),
    );
  });
});

describe("parseAmount separators", () => {
  const ok = (s: string, c: "USD" | "IDR", minor: number) => {
    expect(parseAmount(s, c)).toEqual({ ok: true, minor });
  };
  const bad = (s: string, c: "USD" | "IDR", code: string) => {
    expect(parseAmount(s, c)).toEqual({ ok: false, code });
  };

  it("accepts a comma as the USD decimal separator", () => {
    ok("9,99", "USD", 999);
    ok("9,5", "USD", 950);
    ok("0,29", "USD", 29);
    ok("9.99", "USD", 999);
  });

  it("accepts USD thousands separators with the other character as decimal", () => {
    ok("1,234.56", "USD", 123456);
    ok("1.234,56", "USD", 123456);
    ok("1,234,567.8", "USD", 123456780);
    ok("1.234.567", "USD", 123456700);
  });

  it("treats IDR groups of exactly three digits as thousands", () => {
    ok("54.000", "IDR", 54000);
    ok("54,000", "IDR", 54000);
    ok("1.234.567", "IDR", 1234567);
    ok("54000", "IDR", 54000);
  });

  it("rejects ambiguous or malformed separators", () => {
    bad("1.234", "USD", "too_many_decimals");
    bad("1,234", "USD", "too_many_decimals");
    bad("9.999", "USD", "too_many_decimals");
    bad("9,9999", "USD", "too_many_decimals");
    bad("1,234,56", "USD", "invalid_amount");
    bad("1.234.56", "USD", "invalid_amount");
    bad("1,23,4.56", "USD", "invalid_amount");
    bad("9.", "USD", "invalid_amount");
    bad(",99", "USD", "invalid_amount");
    bad("1..5", "USD", "invalid_amount");
    bad("10,5", "IDR", "too_many_decimals");
    bad("10.50", "IDR", "too_many_decimals");
    bad("1.2345", "IDR", "too_many_decimals");
    bad("1.234,567", "IDR", "invalid_amount");
    bad("12.34.567", "IDR", "invalid_amount");
    bad("-5", "USD", "invalid_amount");
    bad("-54.000", "IDR", "invalid_amount");
    bad("abc", "USD", "invalid_amount");
    bad("0,00", "USD", "non_positive_amount");
    bad("0", "IDR", "non_positive_amount");
  });

  it("round-trips generated separator formats", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 999_999_999 }), (n) => {
        const dotted = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        const commas = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        expect(parseAmount(dotted, "IDR")).toEqual({ ok: true, minor: n });
        expect(parseAmount(commas, "IDR")).toEqual({ ok: true, minor: n });
        const cents = String(n % 100).padStart(2, "0");
        const major = Math.floor(n / 100);
        const us = `${String(major).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${cents}`;
        const eu = `${String(major).replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${cents}`;
        expect(parseAmount(us, "USD")).toEqual({ ok: true, minor: n });
        expect(parseAmount(eu, "USD")).toEqual({ ok: true, minor: n });
      }),
    );
  });

  it("never throws and only returns positive safe integers", () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 30 }), fc.constantFrom("USD" as const, "IDR" as const), (s, c) => {
        const r = parseAmount(s, c);
        if (r.ok) expect(Number.isSafeInteger(r.minor) && r.minor > 0).toBe(true);
      }),
    );
  });
});

describe("parsePastedList comma amounts", () => {
  it("reads decimal and thousands commas inside pasted lines", () => {
    const r = parse("Netflix, 9,99\nGym, 5,5, weekly\nBig, 1,234,567, yearly");
    expect(r.errors).toEqual([]);
    expect(r.valid.map((s) => [s.amount, s.cycle])).toEqual([
      [999, "monthly"],
      [550, "weekly"],
      [123456700, "yearly"],
    ]);
    const idr = parse("Vidio, 54,000\nVidio2, 54.000, monthly", "IDR");
    expect(idr.errors).toEqual([]);
    expect(idr.valid.map((s) => s.amount)).toEqual([54000, 54000]);
  });
});