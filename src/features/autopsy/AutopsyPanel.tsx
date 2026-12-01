import { useEffect, useId, useRef, useState } from "react";
import type { CancelStep, Language, Subscription } from "../../domain";
import type { TFn } from "../../i18n";
import {
  buildStepsFor,
  detectCategory,
  fillMessage,
  TEMPLATES,
} from "./templates";
import "./autopsy.css";

export interface AutopsyPanelProps {
  subscription: Subscription;
  language: Language;
  t: TFn;
  onToggleStep: (index: number) => void;
  onClose: () => void;
}

/** Copy text. Tries the async clipboard API, then a hidden textarea. */
async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function AutopsyPanel({
  subscription,
  language,
  t,
  onToggleStep,
  onClose,
}: AutopsyPanelProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const category = detectCategory(subscription.name);
  const template = TEMPLATES[language][category];
  const message = fillMessage(template.message, subscription.name);

  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const onCopy = async () => {
    setCopyState((await copyText(message)) ? "copied" : "failed");
  };

  return (
    <aside
      ref={panelRef}
      className="autopsy"
      role="region"
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <header className="autopsy__header">
        <h2 id={titleId} className="autopsy__title">
          {t("autopsy.title")}: {subscription.name}
        </h2>
        <button type="button" className="autopsy__close" onClick={onClose}>
          {t("autopsy.close")}
        </button>
      </header>
      <p className="autopsy__category">
        {t("autopsy.category", { category: t(`autopsy.category.${category}`) })}
      </p>

      <fieldset className="autopsy__steps">
        <legend>{t("autopsy.steps")}</legend>
        <ul>
          {template.steps.map((text, i) => (
            <li key={i}>
              <label>
                <input
                  type="checkbox"
                  checked={subscription.steps[i]?.done ?? false}
                  onChange={() => onToggleStep(i)}
                />{" "}
                <span>{text}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      <section className="autopsy__script">
        <h3>{t("autopsy.script")}</h3>
        <textarea
          readOnly
          rows={5}
          value={message}
          aria-label={t("autopsy.script")}
        />
        <button type="button" onClick={onCopy}>
          {t("autopsy.copy")}
        </button>
        <span className="autopsy__status" role="status" aria-live="polite">
          {copyState === "copied" && t("autopsy.copied")}
          {copyState === "failed" && t("autopsy.copyFailed")}
        </span>
      </section>

      <p className="autopsy__disclaimer">{t("autopsy.disclaimer")}</p>
    </aside>
  );
}

/** Initial checklist for a new subscription, chosen by name keywords. */
export function buildInitialSteps(name: string): CancelStep[] {
  return buildStepsFor(name);
}
