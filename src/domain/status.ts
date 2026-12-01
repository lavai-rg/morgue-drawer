import type { Status } from "./types";

export type StatusAction =
  | "flag_life_support"
  | "declare_dead"
  | "resuscitate"
  | "report_zombie"
  | "recancel";

const TRANSITIONS: Record<Status, Partial<Record<StatusAction, Status>>> = {
  alive: { flag_life_support: "life_support", declare_dead: "deceased" },
  life_support: { declare_dead: "deceased", resuscitate: "resuscitated" },
  resuscitated: { flag_life_support: "life_support", declare_dead: "deceased" },
  deceased: { report_zombie: "zombie" },
  zombie: { recancel: "deceased" },
};

/** Returns the next status, or null when the action is not allowed from `from`. */
export function transition(from: Status, action: StatusAction): Status | null {
  return TRANSITIONS[from][action] ?? null;
}

export function allowedActions(from: Status): StatusAction[] {
  return Object.keys(TRANSITIONS[from]) as StatusAction[];
}
