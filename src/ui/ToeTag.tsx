import type { Language, Subscription } from "../domain";
import { ageMonths, formatMoney, monthlyAmount } from "../domain";
import { LOCALES, type TFn } from "../i18n";
import { formatIsoDate } from "./helpers";

export interface ToeTagProps {
  subscription: Subscription;
  language: Language;
  t: TFn;
  now: Date;
}

export function ToeTag({ subscription: s, language, t, now }: ToeTagProps) {
  const locale = LOCALES[language];
  const amount = formatMoney(monthlyAmount(s.amount, s.cycle), s.currency, locale);
  return (
    <div className="toetag" role="group" aria-label={t("ui.tag.label", { name: s.name })}>
      <span className="toetag__string" aria-hidden="true" />
      <span className="toetag__hole" aria-hidden="true" />
      <p className="toetag__name">{s.name}</p>
      <p>{t("tag.perMonth", { amount })}</p>
      <p>{t("tag.age", { months: ageMonths(s.startedAt, now) })}</p>
      <p>
        {s.lastUsedAt
          ? t("tag.lastUsed", { date: formatIsoDate(s.lastUsedAt, locale) })
          : t("tag.neverUsed")}
      </p>
    </div>
  );
}
