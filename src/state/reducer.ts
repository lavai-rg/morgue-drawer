import type {
  AppState,
  Currency,
  Language,
  Subscription,
} from "../domain/types";
import { transition, type StatusAction } from "../domain/status";
import {
  MAX_SUBSCRIPTIONS,
  isIsoDate,
  validateState,
  validateSubscription,
} from "../storage/validate";

export type Action =
  | { type: "add"; subscription: Subscription }
  | { type: "addMany"; subscriptions: Subscription[] }
  /** `at` is an ISO date (YYYY-MM-DD) supplied by the caller; used for declare_dead. */
  | { type: "status"; id: string; action: StatusAction; at: string }
  | { type: "toggleStep"; id: string; index: number }
  | { type: "setLanguage"; language: Language }
  | { type: "setCurrency"; currency: Currency }
  | { type: "import"; state: AppState };

/** Pure reducer. Invalid or disallowed actions return the same state object. */
export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "add": {
      const sub = validateSubscription(action.subscription);
      if (!sub) return state;
      if (state.subscriptions.length >= MAX_SUBSCRIPTIONS) return state;
      if (state.subscriptions.some((s) => s.id === sub.id)) return state;
      return { ...state, subscriptions: [...state.subscriptions, sub] };
    }
    case "addMany": {
      const subs = [...state.subscriptions];
      const ids = new Set(subs.map((s) => s.id));
      if (!Array.isArray(action.subscriptions)) return state;
      for (const raw of action.subscriptions) {
        if (subs.length >= MAX_SUBSCRIPTIONS) break;
        const sub = validateSubscription(raw);
        if (!sub || ids.has(sub.id)) continue;
        ids.add(sub.id);
        subs.push(sub);
      }
      if (subs.length === state.subscriptions.length) return state;
      return { ...state, subscriptions: subs };
    }
    case "status": {
      const target = state.subscriptions.find((s) => s.id === action.id);
      if (!target) return state;
      const next = transition(target.status, action.action);
      if (next === null) return state;
      if (action.action === "declare_dead" && !isIsoDate(action.at)) return state;
      const updated: Subscription =
        action.action === "declare_dead"
          ? { ...target, status: next, declaredDeadAt: action.at }
          : { ...target, status: next };
      return {
        ...state,
        subscriptions: state.subscriptions.map((s) =>
          s.id === action.id ? updated : s,
        ),
      };
    }
    case "toggleStep": {
      const target = state.subscriptions.find((s) => s.id === action.id);
      if (!target) return state;
      if (
        !Number.isInteger(action.index) ||
        action.index < 0 ||
        action.index >= target.steps.length
      )
        return state;
      const steps = target.steps.map((st, i) =>
        i === action.index ? { ...st, done: !st.done } : st,
      );
      return {
        ...state,
        subscriptions: state.subscriptions.map((s) =>
          s.id === action.id ? { ...s, steps } : s,
        ),
      };
    }
    case "setLanguage":
      if (action.language !== "en" && action.language !== "id") return state;
      // Language picks a default currency only while the morgue is empty.
      // With subscriptions present, keep the currency so totals do not vanish.
      return {
        ...state,
        language: action.language,
        currency:
          state.subscriptions.length === 0
            ? action.language === "id"
              ? "IDR"
              : "USD"
            : state.currency,
      };
    case "setCurrency":
      if (action.currency !== "USD" && action.currency !== "IDR") return state;
      return { ...state, currency: action.currency };
    case "import": {
      const valid = validateState(action.state);
      return valid ?? state;
    }
  }
}
