import type { Currency, Language, Subscription } from "../domain";
import type { StatusAction } from "../domain/status";
import type { TFn } from "../i18n";
import { buildInitialSteps } from "../features/autopsy/AutopsyPanel";
import { AddPanel } from "../features/import/AddPanel";
import { buildSampleSubscriptions } from "../features/demo/sampleData";
import { Drawer } from "./Drawer";

export interface MorgueRoomProps {
  subscriptions: readonly Subscription[];
  language: Language;
  currency: Currency;
  t: TFn;
  now: Date;
  onAddMany: (subs: Subscription[]) => void;
  onStatus: (id: string, action: StatusAction) => void;
  onToggleStep: (id: string, index: number) => void;
}

function uniqueSuffix(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID().slice(0, 8)
    : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function MorgueRoom(props: MorgueRoomProps) {
  const { subscriptions, language, currency, t, now, onAddMany, onStatus, onToggleStep } = props;

  const loadDemo = () =>
    onAddMany(buildSampleSubscriptions(currency, now, buildInitialSteps, uniqueSuffix()));

  return (
    <section className="room" aria-label={t("ui.room.label")}>
      {subscriptions.length === 0 ? (
        <div className="empty">
          <h2>{t("empty.title")}</h2>
          <p>{t("empty.hint")}</p>
          <button type="button" className="btn-glow" onClick={loadDemo}>
            {t("ui.demo.load")}
          </button>
        </div>
      ) : (
        <ul className="room__grid" aria-label={t("ui.room.drawers")}>
          {subscriptions.map((s) => (
            <li key={s.id}>
              <Drawer
                subscription={s}
                language={language}
                t={t}
                now={now}
                onStatus={(a) => onStatus(s.id, a)}
                onToggleStep={(i) => onToggleStep(s.id, i)}
              />
            </li>
          ))}
        </ul>
      )}
      <AddPanel t={t} currency={currency} onAddMany={onAddMany} />
    </section>
  );
}
