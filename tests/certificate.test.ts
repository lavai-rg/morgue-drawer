import { describe, expect, it } from "vitest";
import type { Subscription } from "../src/domain";
import { certEn } from "../src/i18n/parts/cert.en";
import { certId } from "../src/i18n/parts/cert.id";
import { LOCALES } from "../src/i18n";
import { formatMoney } from "../src/domain";
import {
  CAUSE_KEYS,
  causeKeyFor,
  certificateLayout,
  SKULL_BOTTOM,
  SKULL_CY,
  truncateName,
} from "../src/features/certificate/layout";
import { filenameSlug } from "../src/features/certificate/DownloadButton";

const NOW = new Date("2026-06-15T12:00:00Z");

function sub(over: Partial<Subscription> = {}): Subscription {
  return {
    id: "sub-1",
    name: "StreamFlix",
    amount: 1599,
    currency: "USD",
    cycle: "monthly",
    startedAt: "2025-01-10",
    status: "deceased",
    declaredDeadAt: "2026-03-10",
    steps: [],
    ...over,
  };
}

const texts = (l: ReturnType<typeof certificateLayout>) => l.lines.map((x) => x.text);

describe("certificateLayout", () => {
  it("renders English with USD", () => {
    const l = certificateLayout(sub(), "en", NOW);
    expect(l.width).toBe(1200);
    expect(l.height).toBe(800);
    const all = texts(l).join("\n");
    expect(all).toContain("Certificate of Death");
    expect(all).toContain("StreamFlix");
    expect(all).toContain(formatMoney(1599, "USD", LOCALES.en));
    expect(all).toContain(formatMoney(1599 * 12, "USD", LOCALES.en));
    expect(all).toContain("14 months");
    expect(all).toContain("March 10, 2026");
    expect(all).toContain("Morgue Drawer");
  });

  it("renders Indonesian with IDR", () => {
    const l = certificateLayout(
      sub({ amount: 54000, currency: "IDR", name: "Layanan" }),
      "id",
      NOW,
    );
    const all = texts(l).join("\n");
    expect(all).toContain(formatMoney(54000, "IDR", LOCALES.id));
    expect(all).toContain(formatMoney(54000 * 12, "IDR", LOCALES.id));
    expect(all).toContain("14 bulan");
    expect(all).toContain("Maret 2026");
    expect(all).not.toContain("Certificate of Death");
  });

  it("uses now when declaredDeadAt is missing", () => {
    const all = texts(certificateLayout(sub({ declaredDeadAt: undefined }), "en", NOW)).join("\n");
    expect(all).toContain("June 15, 2026");
    expect(all).toContain("17 months");
  });

  it("keeps the skull fully above the title with a clear gap", () => {
    const lines = certificateLayout(sub(), "en", NOW).lines;
    const title = lines.find((l) => l.role === "title");
    expect(title).toBeDefined();
    // Cap height of a serif face is roughly 0.75 of the font size.
    const titleTop = (title?.y ?? 0) - (title?.size ?? 0) * 0.75;
    expect(titleTop - SKULL_BOTTOM).toBeGreaterThanOrEqual(20);
    expect(SKULL_CY - 34).toBeGreaterThan(64);
  });

  it("keeps every line inside the canvas", () => {
    for (const line of certificateLayout(sub(), "en", NOW).lines) {
      expect(line.x).toBeGreaterThanOrEqual(0);
      expect(line.x).toBeLessThanOrEqual(1200);
      expect(line.y).toBeGreaterThan(0);
      expect(line.y).toBeLessThanOrEqual(800);
    }
  });
});

describe("name truncation", () => {
  it("leaves 40 characters alone", () => {
    const n = "a".repeat(40);
    expect(truncateName(n)).toBe(n);
  });
  it("cuts 41 characters to 40 with an ellipsis", () => {
    const out = truncateName("a".repeat(41));
    expect(Array.from(out)).toHaveLength(40);
    expect(out.endsWith("\u2026")).toBe(true);
  });
  it("applies in the layout and strips control characters", () => {
    const l = certificateLayout(sub({ name: "x".repeat(100) }), "en", NOW);
    const name = l.lines.find((x) => x.role === "name")!;
    expect(Array.from(name.text).length).toBeLessThanOrEqual(40);
    expect(truncateName("a\nb\u0000c")).toBe("a b c");
  });
  it("does not split surrogate pairs", () => {
    const out = truncateName("\u{1F480}".repeat(60));
    expect(Array.from(out)).toHaveLength(40);
  });
});

describe("cause of death", () => {
  it("is deterministic per id", () => {
    for (const id of ["a", "sub-1", "zzz", ""]) {
      expect(causeKeyFor(id)).toBe(causeKeyFor(id));
    }
    const a = certificateLayout(sub({ id: "q" }), "en", NOW);
    const b = certificateLayout(sub({ id: "q", name: "Other" }), "en", new Date("2030-01-01Z"));
    const pick = (l: typeof a) => l.lines.find((x) => x.role === "cause")!.text;
    expect(pick(a)).toBe(pick(b));
  });
  it("covers several causes across ids", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) seen.add(causeKeyFor(`id-${i}`));
    expect(seen.size).toBe(CAUSE_KEYS.length);
  });
  it("always returns a known key", () => {
    expect(CAUSE_KEYS).toContain(causeKeyFor("anything"));
  });
});

describe("filenameSlug", () => {
  it("handles normal names", () => {
    expect(filenameSlug("Stream Flix+")).toBe("stream-flix");
  });
  it("falls back for empty and symbol-only input", () => {
    expect(filenameSlug("")).toBe("subscription");
    expect(filenameSlug("   ")).toBe("subscription");
    expect(filenameSlug("\u{1F480}\u{1F480}")).toBe("subscription");
  });
  it("limits length to 40 without a trailing dash", () => {
    const s = filenameSlug("a".repeat(39) + " " + "b".repeat(30));
    expect(s.length).toBeLessThanOrEqual(40);
    expect(s).toBe("a".repeat(39));
    expect(filenameSlug("x".repeat(500))).toHaveLength(40);
  });
  it("neutralises path-like input", () => {
    expect(filenameSlug("../x")).toBe("x");
    expect(filenameSlug("..\\..\\Windows\\System32")).toBe("windows-system32");
    expect(filenameSlug("a/b\\c:d.png")).toMatch(/^[a-z0-9-]+$/);
    expect(filenameSlug("../..")).toBe("subscription");
  });
  it("strips accents", () => {
    expect(filenameSlug("Café Crème")).toBe("cafe-creme");
  });
});

describe("cert i18n parity", () => {
  it("has identical keys", () => {
    expect(Object.keys(certId).sort()).toEqual(Object.keys(certEn).sort());
  });
  it("has matching placeholders and no empty values", () => {
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const k of Object.keys(certEn) as Array<keyof typeof certEn>) {
      expect(ph(certId[k]), k).toEqual(ph(certEn[k]));
      expect(certId[k].trim(), k).not.toBe("");
      expect(certEn[k].trim(), k).not.toBe("");
      expect(k.startsWith("cert."), k).toBe(true);
    }
  });
});
