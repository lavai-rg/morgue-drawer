import { useEffect, useReducer, useRef, useState } from "react";
import type { Currency, Language } from "./domain";
import { translate, type TFn, type TranslationKey } from "./i18n";
import { reducer } from "./state/reducer";
import { loadState, saveState } from "./storage/storage";
import { downloadJson } from "./storage/downloadJson";
import { importFromJson, type ImportErrorCode } from "./storage/exportImport";
import { Chalkboard } from "./ui/Chalkboard";
import { MorgueRoom } from "./ui/MorgueRoom";
import { todayIso } from "./ui/helpers";

const MAX_FILE_BYTES = 1_000_000;

const IMPORT_ERROR_KEY: Record<ImportErrorCode, TranslationKey> = {
  too_large: "ui.import.error.too_large",
  invalid_json: "ui.import.error.invalid_json",
  wrong_version: "ui.import.error.wrong_version",
  invalid_state: "ui.import.error.invalid_state",
};

export function App() {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [importError, setImportError] = useState<TranslationKey | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    saveState(state);
    document.documentElement.lang = state.language;
  }, [state]);

  const t: TFn = (key, vars) => translate(state.language, key, vars);
  const now = new Date();

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setImportError(null);
    if (file.size > MAX_FILE_BYTES) {
      setImportError(IMPORT_ERROR_KEY.too_large);
      return;
    }
    let text: string;
    try {
      text = await file.text();
    } catch {
      setImportError("ui.import.error.read_failed");
      return;
    }
    const result = importFromJson(text);
    if (result.ok) dispatch({ type: "import", state: result.state });
    else setImportError(IMPORT_ERROR_KEY[result.code]);
  };

  return (
    <main className="app">
      <header className="app__header">
        <div className="app__titles">
          <h1>{t("app.title")}</h1>
          <p>{t("app.tagline")}</p>
        </div>
        <div className="app__controls">
          <div role="group" aria-label={t("lang.switch")} className="toggle">
            {(["en", "id"] as Language[]).map((l) => (
              <button
                key={l}
                type="button"
                lang={l}
                aria-pressed={state.language === l}
                onClick={() => dispatch({ type: "setLanguage", language: l })}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <label className="select">
            <span>{t("currency.label")}</span>
            <select
              value={state.currency}
              onChange={(e) =>
                dispatch({ type: "setCurrency", currency: e.target.value as Currency })
              }
            >
              <option value="USD">USD</option>
              <option value="IDR">IDR</option>
            </select>
          </label>
          <div role="group" aria-label={t("ui.data.group")} className="toggle">
            <button type="button" onClick={() => downloadJson(state)}>
              {t("ui.data.export")}
            </button>
            <button type="button" onClick={() => fileRef.current?.click()}>
              {t("ui.data.import")}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              tabIndex={-1}
              aria-label={t("ui.data.import")}
              onChange={(e) => {
                void onFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>
        </div>
      </header>

      {importError && (
        <p role="alert" className="app__error">
          {t(importError)}
        </p>
      )}

      <Chalkboard
        subscriptions={state.subscriptions}
        currency={state.currency}
        language={state.language}
        t={t}
      />

      <MorgueRoom
        subscriptions={state.subscriptions}
        language={state.language}
        currency={state.currency}
        t={t}
        now={now}
        onAddMany={(subscriptions) => dispatch({ type: "addMany", subscriptions })}
        onStatus={(id, action) =>
          dispatch({ type: "status", id, action, at: todayIso(new Date()) })
        }
        onToggleStep={(id, index) => dispatch({ type: "toggleStep", id, index })}
      />
    </main>
  );
}
