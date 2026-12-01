import type { Currency, Cycle, Subscription } from "../../domain";
import type { TranslationKey } from "../../i18n";
import { isIsoDate, MAX_NAME } from "../../storage/validate";
import {
  defaultFactory,
  parseAmount,
  type ParseErrorCode,
  type SubscriptionFactory,
} from "./parsePastedList";

export type FieldErrorCode = ParseErrorCode | "invalid_date";

export const ERROR_KEYS: Record<FieldErrorCode, TranslationKey> = {
  text_too_long: "import.error.text_too_long",
  too_many_lines: "import.error.too_many_lines",
  line_too_long: "import.error.line_too_long",
  empty_name: "import.error.empty_name",
  name_too_long: "import.error.name_too_long",
  missing_amount: "import.error.missing_amount",
  invalid_amount: "import.error.invalid_amount",
  non_positive_amount: "import.error.non_positive_amount",
  too_many_decimals: "import.error.too_many_decimals",
  amount_too_large: "import.error.amount_too_large",
  invalid_cycle: "import.error.invalid_cycle",
  too_many_fields: "import.error.too_many_fields",
  invalid_date: "import.error.invalid_date",
};

export interface FormValues {
  name: string;
  amount: string;
  cycle: Cycle;
  lastUsedAt: string;
  startedAt: string;
}

export type FormErrors = Partial<
  Record<"name" | "amount" | "lastUsedAt" | "startedAt", FieldErrorCode>
>;

export type FormResult =
  | { ok: true; subscription: Subscription }
  | { ok: false; errors: FormErrors };

export function validateForm(
  values: FormValues,
  currency: Currency,
  buildSteps: (name: string) => Subscription["steps"],
  factory: SubscriptionFactory = defaultFactory,
): FormResult {
  const errors: FormErrors = {};
  const name = values.name.trim();
  if (name === "") errors.name = "empty_name";
  else if (name.length > MAX_NAME) errors.name = "name_too_long";

  const amountText = values.amount.trim();
  let minor = 0;
  if (amountText === "") errors.amount = "missing_amount";
  else {
    const parsed = parseAmount(amountText, currency);
    if (parsed.ok) minor = parsed.minor;
    else errors.amount = parsed.code;
  }

  const startedAt = values.startedAt.trim();
  if (!isIsoDate(startedAt)) errors.startedAt = "invalid_date";
  const lastUsedAt = values.lastUsedAt.trim();
  if (lastUsedAt !== "" && !isIsoDate(lastUsedAt)) errors.lastUsedAt = "invalid_date";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const subscription: Subscription = {
    id: factory.newId(),
    name,
    amount: minor,
    currency,
    cycle: values.cycle,
    startedAt,
    status: "alive",
    steps: buildSteps(name),
  };
  if (lastUsedAt !== "") subscription.lastUsedAt = lastUsedAt;
  return { ok: true, subscription };
}
