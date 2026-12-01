import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { reducer, type Action } from "../src/state/reducer";
import { defaultState } from "../src/storage/storage";
import { transition, type StatusAction } from "../src/domain";
import { baseSub, stateArb } from "./arbitraries";

const statusActions: StatusAction[] = [
  "flag_life_support",
  "declare_dead",
  "resuscitate",
  "report_zombie",
  "recancel",
];

const withSub = (over = {}) =>
  reducer(defaultState(), { type: "add", subscription: baseSub(over) });

describe("reducer", () => {
  it("adds, ignores duplicates and invalid subscriptions", () => {
    const s1 = withSub();
    expect(s1.subscriptions).toHaveLength(1);
    expect(reducer(s1, { type: "add", subscription: baseSub() })).toBe(s1);
    expect(reducer(s1, { type: "add", subscription: baseSub({ id: "b", amount: -1 }) })).toBe(s1);
  });

  it("addMany adds valid items and skips the rest", () => {
    const s = reducer(defaultState(), {
      type: "addMany",
      subscriptions: [baseSub({ id: "1" }), baseSub({ id: "1" }), baseSub({ id: "2", name: "" })],
    });
    expect(s.subscriptions.map((x) => x.id)).toEqual(["1"]);
  });

  it("caps at 500 subscriptions", () => {
    const many = Array.from({ length: 600 }, (_, i) => baseSub({ id: `i${i}` }));
    const s = reducer(defaultState(), { type: "addMany", subscriptions: many });
    expect(s.subscriptions).toHaveLength(500);
    expect(reducer(s, { type: "add", subscription: baseSub({ id: "extra" }) })).toBe(s);
  });

  it("declare_dead sets declaredDeadAt from the action", () => {
    const s = reducer(withSub(), { type: "status", id: "a", action: "declare_dead", at: "2026-05-05" });
    expect(s.subscriptions[0]).toMatchObject({ status: "deceased", declaredDeadAt: "2026-05-05" });
  });

  it("ignores declare_dead with a bad date and disallowed actions", () => {
    const s = withSub();
    expect(reducer(s, { type: "status", id: "a", action: "declare_dead", at: "nope" })).toBe(s);
    expect(reducer(s, { type: "status", id: "a", action: "recancel", at: "2026-05-05" })).toBe(s);
    expect(reducer(s, { type: "status", id: "zzz", action: "declare_dead", at: "2026-05-05" })).toBe(s);
  });

  it("toggles steps and ignores bad indexes", () => {
    const s = withSub({ steps: [{ text: "a", done: false }] });
    const t = reducer(s, { type: "toggleStep", id: "a", index: 0 });
    expect(t.subscriptions[0]?.steps[0]?.done).toBe(true);
    expect(reducer(t, { type: "toggleStep", id: "a", index: 0 }).subscriptions[0]?.steps[0]?.done).toBe(false);
    expect(reducer(s, { type: "toggleStep", id: "a", index: 5 })).toBe(s);
    expect(reducer(s, { type: "toggleStep", id: "a", index: -1 })).toBe(s);
  });

  it("setLanguage sets the default currency only while empty; setCurrency overrides", () => {
    const id = reducer(defaultState(), { type: "setLanguage", language: "id" });
    expect(id).toMatchObject({ language: "id", currency: "IDR" });
    expect(reducer(id, { type: "setCurrency", currency: "USD" })).toMatchObject({ language: "id", currency: "USD" });
    expect(reducer(id, { type: "setLanguage", language: "en" })).toMatchObject({ language: "en", currency: "USD" });
  });

  it("setLanguage keeps the currency once subscriptions exist", () => {
    const withSub = { ...defaultState(), subscriptions: [baseSub()] };
    expect(reducer(withSub, { type: "setLanguage", language: "id" })).toMatchObject({
      language: "id",
      currency: withSub.currency,
    });
  });

  it("import replaces valid state and ignores invalid", () => {
    const next = { ...defaultState(), language: "id" as const, currency: "IDR" as const, subscriptions: [baseSub()] };
    expect(reducer(defaultState(), { type: "import", state: next })).toEqual(next);
    const bad = { ...next, subscriptions: [baseSub({ amount: 0 })] };
    const start = defaultState();
    expect(reducer(start, { type: "import", state: bad })).toBe(start);
  });

  it("only changes status through allowed transitions, and touches nothing else", () => {
    fc.assert(
      fc.property(
        stateArb.filter((s) => s.subscriptions.length > 0),
        fc.constantFrom(...statusActions),
        fc.nat(),
        (state, action, n) => {
          const target = state.subscriptions[n % state.subscriptions.length]!;
          const next = reducer(state, { type: "status", id: target.id, action, at: "2026-06-01" });
          const expected = transition(target.status, action);
          const after = next.subscriptions.find((s) => s.id === target.id)!;
          expect(after.status).toBe(expected ?? target.status);
          expect(next.subscriptions).toHaveLength(state.subscriptions.length);
          for (const other of state.subscriptions) {
            if (other.id === target.id) continue;
            expect(next.subscriptions.find((s) => s.id === other.id)).toEqual(other);
          }
          expect({ ...after, status: 0, declaredDeadAt: 0 }).toEqual({ ...target, status: 0, declaredDeadAt: 0 });
        },
      ),
    );
  });

  it("is deterministic and never mutates its input", () => {
    fc.assert(
      fc.property(stateArb, (state) => {
        const frozen = JSON.stringify(state);
        const action: Action = { type: "setLanguage", language: "id" };
        expect(reducer(state, action)).toEqual(reducer(state, action));
        expect(JSON.stringify(state)).toBe(frozen);
      }),
    );
  });
});
