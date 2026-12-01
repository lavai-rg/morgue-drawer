import { useEffect, useState } from "react";
import type { AppState, Language } from "./domain";
import { translate, type TranslationKey } from "./i18n";
import { loadState, saveState } from "./storage/storage";

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    saveState(state);
    document.documentElement.lang = state.language;
  }, [state]);

  const t = (key: TranslationKey, vars?: Record<string, string | number>) =>
    translate(state.language, key, vars);

  const setLanguage = (language: Language) =>
    setState((s) => ({
      ...s,
      language,
      currency: language === "id" ? "IDR" : "USD",
    }));

  return (
    <main className="app">
      <header className="app__header">
        <h1>{t("app.title")}</h1>
        <p>{t("app.tagline")}</p>
        <div role="group" aria-label={t("lang.switch")}>
          <button
            type="button"
            aria-pressed={state.language === "en"}
            onClick={() => setLanguage("en")}
          >
            EN
          </button>
          <button
            type="button"
            aria-pressed={state.language === "id"}
            onClick={() => setLanguage("id")}
          >
            ID
          </button>
        </div>
      </header>

      {state.subscriptions.length === 0 && (
        <section className="empty">
          <h2>{t("empty.title")}</h2>
          <p>{t("empty.hint")}</p>
        </section>
      )}
    </main>
  );
}
