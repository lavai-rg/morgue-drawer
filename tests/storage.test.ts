import { describe, expect, it } from "vitest";
import { defaultState, parseState, serializeState } from "../src/storage/storage";

describe("storage", () => {
  it("round-trips the default state", () => {
    const state = defaultState();
    expect(parseState(serializeState(state))).toEqual(state);
  });

  it("rejects invalid JSON, wrong version and unknown language", () => {
    expect(parseState("not json")).toBeNull();
    expect(parseState(JSON.stringify({ version: 2 }))).toBeNull();
    expect(
      parseState(
        JSON.stringify({
          version: 1,
          language: "fr",
          currency: "USD",
          subscriptions: [],
        }),
      ),
    ).toBeNull();
  });

  it("rejects oversized input", () => {
    expect(parseState(" ".repeat(1_000_001))).toBeNull();
  });
});
