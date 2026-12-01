import type { Language } from "../domain/types";
import { en, type TranslationKey } from "./en";
import { id } from "./id";

export type { TranslationKey };

export type TFn = (
  key: TranslationKey,
  vars?: Record<string, string | number>,
) => string;

export const DICTIONARIES: Record<Language, Record<TranslationKey, string>> = {
  en,
  id,
};

export const LOCALES: Record<Language, string> = { en: "en-US", id: "id-ID" };

export function translate(
  lang: Language,
  key: TranslationKey,
  vars: Record<string, string | number> = {},
): string {
  const template = DICTIONARIES[lang][key];
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}
