import type { Currency, Language, Subscription } from "../domain";
import { formatMoney, savedPerYear } from "../domain";
import { LOCALES, type TFn } from "../i18n";
import { monthlyTotal, yearlyTotal } from "../state/selectors";

export interface ChalkboardProps {
  subscriptions: readonly Subscription[];
  currency: Currency;
  language: Language;
  t: TFn;
}

export function Chalkboard({ subscriptions, currency, language, t }: ChalkboardProps) {
  const locale = LOCALES[language];
  const rows: Array<[string, number]> = [
    [t("board.monthly"), monthlyTotal(subscriptions, currency)],
    [t("board.yearly"), yearlyTotal(subscriptions, currency)],
    [t("board.saved"), savedPerYear(subscriptions, currency)],
  ];
  return (
    <section className="chalkboard" aria-label={t("ui.board.title")}>
      <h2 className="chalkboard__title">{t("ui.board.title")}</h2>
      <dl className="chalkboard__rows">
        {rows.map(([label, value]) => (
          <div className="chalkboard__row" key={label}>
            <dt>{label}</dt>
            <dd>{formatMoney(value, currency, locale)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
