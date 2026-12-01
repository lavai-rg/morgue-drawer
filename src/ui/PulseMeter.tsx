import { shouldSuggestLifeSupport } from "../domain";
import type { TFn } from "../i18n";
import { ekgPath } from "./helpers";

export interface PulseMeterProps {
  pulse: number;
  t: TFn;
  /** Only suggest life support for subscriptions that are not already there. */
  suggest: boolean;
}

export function PulseMeter({ pulse, t, suggest }: PulseMeterProps) {
  const flat = pulse <= 0;
  const label = t(flat ? "ui.pulse.flat" : "ui.pulse.label", { value: pulse });
  return (
    <div className="pulse">
      <svg
        className={flat ? "pulse__svg pulse__svg--flat" : "pulse__svg"}
        viewBox="0 0 200 40"
        role="img"
        aria-label={label}
        preserveAspectRatio="none"
      >
        <path className="pulse__grid" d="M0 20 H200 M50 0 V40 M100 0 V40 M150 0 V40" />
        <path className="pulse__line" d={ekgPath(pulse)} />
      </svg>
      {suggest && shouldSuggestLifeSupport(pulse) && (
        <p className="pulse__hint">{t("ui.pulse.suggest")}</p>
      )}
    </div>
  );
}
