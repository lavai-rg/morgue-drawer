import { useId, useState, type FormEvent } from "react";
import type { Currency, Cycle, Subscription } from "../../domain";
import type { TFn } from "../../i18n";
import { buildInitialSteps } from "../autopsy/AutopsyPanel";
import {
  ERROR_KEYS,
  validateForm,
  type FormErrors,
  type FormValues,
} from "./formValidation";
import { defaultFactory, parsePastedList, type ParseError } from "./parsePastedList";
import "./import.css";

export interface AddPanelProps {
  t: TFn;
  currency: Currency;
  onAddMany: (subscriptions: Subscription[]) => void;
}

const CYCLES: readonly Cycle[] = ["weekly", "monthly", "yearly"];

function emptyValues(): FormValues {
  return {
    name: "",
    amount: "",
    cycle: "monthly",
    lastUsedAt: "",
    startedAt: defaultFactory.today(),
  };
}

/** Contains both the single-item form and the paste-a-list import. */
export function AddPanel({ t, currency, onAddMany }: AddPanelProps) {
  const uid = useId();
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [pasteText, setPasteText] = useState("");
  const [pasteErrors, setPasteErrors] = useState<ParseError[]>([]);
  const [addedCount, setAddedCount] = useState<number | null>(null);

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validateForm(values, currency, (n) => buildInitialSteps(n));
    if (!result.ok) {
      setErrors(result.errors);
      setAddedCount(null);
      return;
    }
    setErrors({});
    onAddMany([result.subscription]);
    setAddedCount(1);
    setValues(emptyValues());
  };

  const onPaste = (e: FormEvent) => {
    e.preventDefault();
    const { valid, errors: errs } = parsePastedList(pasteText, currency);
    const withSteps = valid.map((s) => ({ ...s, steps: buildInitialSteps(s.name) }));
    if (withSteps.length > 0) onAddMany(withSteps);
    setAddedCount(withSteps.length);
    setPasteErrors(errs);
    if (errs.length === 0) setPasteText("");
  };

  const fieldError = (field: keyof FormErrors) => {
    const code = errors[field];
    return code ? (
      <span id={`${uid}-${field}-err`} className="addpanel__error" role="alert">
        {t(ERROR_KEYS[code])}
      </span>
    ) : null;
  };
  const describedBy = (field: keyof FormErrors) =>
    errors[field] ? `${uid}-${field}-err` : undefined;

  return (
    <section className="addpanel">
      <form className="addpanel__form" onSubmit={onSubmit} noValidate>
        <h2>{t("import.formTitle")}</h2>

        <label htmlFor={`${uid}-name`}>{t("form.name")}</label>
        <input
          id={`${uid}-name`}
          type="text"
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={describedBy("name")}
          autoComplete="off"
        />
        {fieldError("name")}

        <label htmlFor={`${uid}-amount`}>
          {t("form.amount")} ({currency})
        </label>
        <input
          id={`${uid}-amount`}
          type="text"
          inputMode="decimal"
          placeholder={t("import.amountHint")}
          value={values.amount}
          onChange={(e) => set("amount", e.target.value)}
          aria-invalid={errors.amount ? true : undefined}
          aria-describedby={describedBy("amount")}
          autoComplete="off"
        />
        {fieldError("amount")}

        <label htmlFor={`${uid}-cycle`}>{t("form.cycle")}</label>
        <select
          id={`${uid}-cycle`}
          value={values.cycle}
          onChange={(e) => set("cycle", e.target.value as Cycle)}
        >
          {CYCLES.map((c) => (
            <option key={c} value={c}>
              {t(`cycle.${c}`)}
            </option>
          ))}
        </select>

        <label htmlFor={`${uid}-last`}>{t("import.lastUsed")}</label>
        <input
          id={`${uid}-last`}
          type="date"
          value={values.lastUsedAt}
          onChange={(e) => set("lastUsedAt", e.target.value)}
          aria-invalid={errors.lastUsedAt ? true : undefined}
          aria-describedby={describedBy("lastUsedAt")}
        />
        {fieldError("lastUsedAt")}

        <label htmlFor={`${uid}-start`}>{t("import.startedAt")}</label>
        <input
          id={`${uid}-start`}
          type="date"
          value={values.startedAt}
          onChange={(e) => set("startedAt", e.target.value)}
          aria-invalid={errors.startedAt ? true : undefined}
          aria-describedby={describedBy("startedAt")}
        />
        {fieldError("startedAt")}

        <button type="submit">{t("form.submit")}</button>
      </form>

      <form className="addpanel__paste" onSubmit={onPaste}>
        <h2>{t("import.pasteTitle")}</h2>
        <label htmlFor={`${uid}-paste`}>{t("form.paste")}</label>
        <textarea
          id={`${uid}-paste`}
          rows={6}
          value={pasteText}
          placeholder={t("import.pasteHint")}
          onChange={(e) => setPasteText(e.target.value)}
        />
        <button type="submit">{t("import.pasteSubmit")}</button>
      </form>

      <div className="addpanel__result" role="status" aria-live="polite">
        {addedCount !== null && <p>{t("import.added", { count: addedCount })}</p>}
        {pasteErrors.length > 0 && (
          <ul className="addpanel__errors">
            {pasteErrors.map((err, i) => {
              const message = t(ERROR_KEYS[err.code]);
              return (
                <li key={i}>
                  {err.line > 0
                    ? t("import.lineError", { line: err.line, message })
                    : message}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
