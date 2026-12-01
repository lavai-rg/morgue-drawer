import { describe, expect, it } from "vitest";
import { DICTIONARIES } from "../src/i18n";
import { ERROR_KEYS, validateForm, type FormValues } from "../src/features/import/formValidation";
import type { ParseErrorCode } from "../src/features/import/parsePastedList";

const ALL_CODES: ParseErrorCode[] = [
  "text_too_long",
  "too_many_lines",
  "line_too_long",
  "empty_name",
  "name_too_long",
  "missing_amount",
  "invalid_amount",
  "non_positive_amount",
  "too_many_decimals",
  "amount_too_large",
  "invalid_cycle",
  "too_many_fields",
];

const factory = { newId: () => "id-1", today: () => "2026-01-01" };
const base: FormValues = {
  name: " Netflix ",
  amount: "9.99",
  cycle: "monthly",
  lastUsedAt: "",
  startedAt: "2026-01-01",
};
const steps = () => [{ text: "a", done: false }];

describe("addPanel error mapping", () => {
  it("maps every parser error code to an existing key in both languages", () => {
    for (const code of [...ALL_CODES, "invalid_date" as const]) {
      const key = ERROR_KEYS[code];
      expect(key, code).toBeDefined();
      expect(DICTIONARIES.en[key], code).toBeTruthy();
      expect(DICTIONARIES.id[key], code).toBeTruthy();
    }
  });
});

describe("validateForm", () => {
  it("builds a subscription in minor units", () => {
    const r = validateForm(base, "USD", steps, factory);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.subscription).toMatchObject({
        id: "id-1",
        name: "Netflix",
        amount: 999,
        currency: "USD",
        status: "alive",
      });
      expect(r.subscription.steps).toEqual(steps());
      expect(r.subscription.lastUsedAt).toBeUndefined();
    }
  });

  it("keeps IDR amounts whole and keeps lastUsedAt", () => {
    const r = validateForm({ ...base, amount: "54000", lastUsedAt: "2025-12-31" }, "IDR", steps, factory);
    expect(r.ok && r.subscription.amount).toBe(54000);
    expect(r.ok && r.subscription.lastUsedAt).toBe("2025-12-31");
  });

  it("reports field errors", () => {
    const r = validateForm(
      { ...base, name: " ", amount: "1.234", startedAt: "nope", lastUsedAt: "2025-13-01" },
      "USD",
      steps,
      factory,
    );
    expect(r).toEqual({
      ok: false,
      errors: {
        name: "empty_name",
        amount: "too_many_decimals",
        startedAt: "invalid_date",
        lastUsedAt: "invalid_date",
      },
    });
  });

  it("rejects missing, zero and non-numeric amounts", () => {
    const code = (amount: string) => {
      const r = validateForm({ ...base, amount }, "USD", steps, factory);
      return r.ok ? null : r.errors.amount;
    };
    expect(code("")).toBe("missing_amount");
    expect(code("0")).toBe("non_positive_amount");
    expect(code("abc")).toBe("invalid_amount");
    expect(code("-5")).toBe("invalid_amount");
  });
});
