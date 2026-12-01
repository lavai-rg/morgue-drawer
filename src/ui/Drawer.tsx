import { useEffect, useId, useRef, useState } from "react";
import type { Language, Subscription } from "../domain";
import { allowedActions, type StatusAction } from "../domain/status";
import { pulse } from "../domain/pulse";
import type { TFn } from "../i18n";
import { AutopsyPanel } from "../features/autopsy/AutopsyPanel";
import { DownloadButton } from "../features/certificate/DownloadButton";
import { PulseMeter } from "./PulseMeter";
import { ToeTag } from "./ToeTag";
import { actionLabelKey, orderActions, statusIcon, statusLabelKey } from "./helpers";

export interface DrawerProps {
  subscription: Subscription;
  language: Language;
  t: TFn;
  now: Date;
  onStatus: (action: StatusAction) => void;
  onToggleStep: (index: number) => void;
}

export function Drawer({ subscription: s, language, t, now, onStatus, onToggleStep }: DrawerProps) {
  const [open, setOpen] = useState(false);
  const [autopsy, setAutopsy] = useState(false);
  const frontRef = useRef<HTMLButtonElement>(null);
  const firstActionRef = useRef<HTMLButtonElement>(null);
  const prevStatus = useRef(s.status);
  const panelId = useId();

  const status = t(statusLabelKey(s.status));
  const p = pulse(s.lastUsedAt, now);
  const actions = orderActions(allowedActions(s.status));

  const closeDrawer = () => {
    setOpen(false);
    setAutopsy(false);
    frontRef.current?.focus();
  };

  const toggle = () => {
    if (open) {
      closeDrawer();
    } else {
      setOpen(true);
    }
  };

  // Opening moves focus to the first action.
  useEffect(() => {
    if (open) firstActionRef.current?.focus();
  }, [open]);

  // Keep focus inside the drawer when the clicked button disappears after a status change.
  useEffect(() => {
    if (prevStatus.current !== s.status && open) firstActionRef.current?.focus();
    prevStatus.current = s.status;
  }, [s.status, open]);

  const run = (action: StatusAction) => {
    onStatus(action);
    if (action === "declare_dead") closeDrawer();
  };

  const zombie = s.status === "zombie";

  return (
    <article
      className={`drawer drawer--${s.status}${open ? " drawer--open" : ""}`}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          closeDrawer();
        }
      }}
    >
      <button
        ref={frontRef}
        type="button"
        className="drawer__front"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={t("ui.drawer.open", { name: s.name, status })}
        onClick={toggle}
      >
        <span className="drawer__lamp" aria-hidden="true" />
        <span className="drawer__name">{s.name}</span>
        <span className={`badge badge--${s.status}`}>
          <span aria-hidden="true">{statusIcon(s.status)}</span> {status}
        </span>
        <span className="drawer__handle" aria-hidden="true" />
      </button>

      <div className="drawer__interior" id={panelId} role="region" aria-label={t("ui.drawer.actions", { name: s.name })}>
        <div className="drawer__tray">
          <ToeTag subscription={s} language={language} t={t} now={now} />
          <PulseMeter pulse={p} t={t} suggest={s.status === "alive" || s.status === "resuscitated"} />
          {zombie && <p className="drawer__zombie">☣ {t("status.zombie")}: {t("ui.zombie.warning")}</p>}
          <div className="drawer__actions">
            <button ref={firstActionRef} type="button" aria-pressed={autopsy} onClick={() => setAutopsy((v) => !v)}>
              {t("action.autopsy")}
            </button>
            {actions.map((a) => (
              <button key={a} type="button" onClick={() => run(a)}>
                {t(actionLabelKey(a))}
              </button>
            ))}
            {s.status === "deceased" && <DownloadButton subscription={s} language={language} t={t} />}
            <button type="button" className="drawer__close" onClick={closeDrawer}>
              {t("ui.drawer.close")}
            </button>
          </div>
          <p className="drawer__hint">{t("ui.drawer.hint")}</p>
          {open && autopsy && (
            <AutopsyPanel
              subscription={s}
              language={language}
              t={t}
              onToggleStep={onToggleStep}
              onClose={() => setAutopsy(false)}
            />
          )}
        </div>
      </div>
    </article>
  );
}
