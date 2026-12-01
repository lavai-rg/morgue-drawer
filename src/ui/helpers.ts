import type { StatusAction } from "../domain/status";
import type { Status } from "../domain/types";
import type { TranslationKey } from "../i18n";

export const STATUS_ICON: Record<Status, string> = {
  alive: "♥",
  life_support: "✚",
  deceased: "✝",
  zombie: "☣",
  resuscitated: "↺",
};

export function statusIcon(status: Status): string {
  return STATUS_ICON[status];
}

export function statusLabelKey(status: Status): TranslationKey {
  return `status.${status}`;
}

const ACTION_ORDER: readonly StatusAction[] = [
  "flag_life_support",
  "declare_dead",
  "resuscitate",
  "report_zombie",
  "recancel",
];

const ACTION_LABEL: Record<StatusAction, TranslationKey> = {
  flag_life_support: "ui.action.flag_life_support",
  declare_dead: "action.declare_dead",
  resuscitate: "action.resuscitate",
  report_zombie: "action.report_zombie",
  recancel: "action.recancel",
};

export function actionLabelKey(action: StatusAction): TranslationKey {
  return ACTION_LABEL[action];
}

/** Status actions to show, in stable display order, limited to the allowed set. */
export function orderActions(allowed: readonly StatusAction[]): StatusAction[] {
  return ACTION_ORDER.filter((a) => allowed.includes(a));
}

/** Today as an ISO date (YYYY-MM-DD), UTC, matching how dates are parsed. */
export function todayIso(now: Date): string {
  return now.toISOString().slice(0, 10);
}

/** Format an ISO date for display. Falls back to the raw text if unparsable. */
export function formatIsoDate(iso: string, locale: string): string {
  const ms = Date.parse(`${iso}T00:00:00Z`);
  if (Number.isNaN(ms)) return iso;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(ms);
}

const WIDTH = 200;
const MID = 20;

/**
 * SVG path for an EKG line (viewBox 0 0 200 40). Flat when pulse <= 0.
 * Beat count and height grow with pulse.
 */
export function ekgPath(pulseValue: number): string {
  const p = Math.max(0, Math.min(100, Math.round(pulseValue)));
  if (p === 0) return `M0 ${MID} H${WIDTH}`;
  const beats = 1 + Math.round((p / 100) * 3);
  const amp = 6 + Math.round((p / 100) * 12);
  const slot = WIDTH / beats;
  let d = `M0 ${MID}`;
  for (let i = 0; i < beats; i++) {
    const x = i * slot;
    d +=
      ` H${(x + slot * 0.3).toFixed(1)}` +
      ` l3 -${(amp * 0.4).toFixed(1)} l3 ${(amp * 0.4).toFixed(1)}` +
      ` l3 ${(amp * 0.3).toFixed(1)} l3 -${(amp * 1.3).toFixed(1)}` +
      ` l3 ${(amp * 1.6).toFixed(1)} l3 -${(amp * 0.6).toFixed(1)}`;
  }
  return `${d} H${WIDTH}`;
}
