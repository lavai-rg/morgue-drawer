import { describe, expect, it } from "vitest";
import { buildInitialSteps } from "../src/features/autopsy/AutopsyPanel";
import {
  CATEGORIES,
  TEMPLATES,
  detectCategory,
  fillMessage,
} from "../src/features/autopsy/templates";

describe("detectCategory", () => {
  it.each([
    ["Netflix", "streaming"],
    ["SPOTIFY Premium", "streaming"],
    ["iCloud+", "cloud"],
    ["Google One", "cloud"],
    ["City Gym", "fitness"],
    ["Yoga Studio", "fitness"],
    ["Adobe CC", "software"],
    ["NordVPN", "software"],
    ["Magazine", "other"],
    ["", "other"],
  ])("%s -> %s", (name, expected) => {
    expect(detectCategory(name)).toBe(expected);
  });
});

describe("buildInitialSteps", () => {
  it("returns English unchecked steps for the category", () => {
    const steps = buildInitialSteps("Netflix");
    expect(steps.length).toBe(TEMPLATES.en.streaming.steps.length);
    expect(steps.every((s) => s.done === false && s.text.length > 0)).toBe(true);
    expect(steps.map((s) => s.text)).toEqual([...TEMPLATES.en.streaming.steps]);
  });

  it("falls back to the generic list", () => {
    expect(buildInitialSteps("Zzz").map((s) => s.text)).toEqual([
      ...TEMPLATES.en.other.steps,
    ]);
  });
});

describe("templates", () => {
  it("have the same shape in en and id", () => {
    for (const c of CATEGORIES) {
      const en = TEMPLATES.en[c];
      const id = TEMPLATES.id[c];
      expect(id.steps.length, c).toBe(en.steps.length);
      expect(en.steps.length).toBeGreaterThanOrEqual(3);
      expect(en.steps.length).toBeLessThanOrEqual(5);
      expect(id.message.includes("{name}"), c).toBe(true);
      expect(en.message.includes("{name}"), c).toBe(true);
    }
    expect(Object.keys(TEMPLATES.id).sort()).toEqual(Object.keys(TEMPLATES.en).sort());
  });

  it("contain no URLs or brand names", () => {
    const brands = /netflix|spotify|disney|youtube|hbo|icloud|google|dropbox|onedrive|adobe|office/i;
    for (const lang of ["en", "id"] as const) {
      for (const c of CATEGORIES) {
        const all = [...TEMPLATES[lang][c].steps, TEMPLATES[lang][c].message];
        for (const text of all) {
          expect(text, text).not.toMatch(/http|www\.|\.com/i);
          expect(text, text).not.toMatch(brands);
          expect(text.trim()).not.toBe("");
        }
      }
    }
  });

  it("fills the name placeholder", () => {
    expect(fillMessage("Cancel {name} now", "X")).toBe("Cancel X now");
  });
});
