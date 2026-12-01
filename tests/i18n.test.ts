import { describe, expect, it } from "vitest";
import { DICTIONARIES, translate } from "../src/i18n";

describe("i18n", () => {
  it("has identical keys in en and id", () => {
    expect(Object.keys(DICTIONARIES.id).sort()).toEqual(
      Object.keys(DICTIONARIES.en).sort(),
    );
  });

  it("has no empty strings", () => {
    for (const lang of ["en", "id"] as const) {
      for (const [key, value] of Object.entries(DICTIONARIES[lang])) {
        expect(value.trim(), `${lang}:${key}`).not.toBe("");
      }
    }
  });

  it("uses the same placeholders in both languages", () => {
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(DICTIONARIES.en) as Array<
      keyof typeof DICTIONARIES.en
    >) {
      expect(ph(DICTIONARIES.id[key]), key).toEqual(ph(DICTIONARIES.en[key]));
    }
  });

  it("fills variables and leaves unknown ones untouched", () => {
    expect(translate("en", "tag.age", { months: 5 })).toBe("5 months old");
    expect(translate("en", "tag.age")).toBe("{months} months old");
  });
});
