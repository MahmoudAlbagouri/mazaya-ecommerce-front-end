import type { Translated } from '~/types/models';

/** Languages the back office edits content in. */
export const ADMIN_LANGUAGES = ['ar', 'en'] as const;
export type AdminLanguage = (typeof ADMIN_LANGUAGES)[number];
export type ByLanguage<T> = Record<AdminLanguage, T>;

/** `{ ar, en }` form values from an entity's translations. */
export function fromTranslations<T extends Translated, V>(
  translations: readonly T[] | undefined,
  map: (t: T | undefined) => V,
): ByLanguage<V> {
  const of = (code: AdminLanguage) => map(translations?.find((t) => t.languageCode === code));
  return { ar: of('ar'), en: of('en') };
}

/** The payload back from the form; languages without a name are left out. */
export function toTranslations<T extends { name: string }>(byLanguage: ByLanguage<T>): (T & Translated)[] {
  return ADMIN_LANGUAGES.filter((code) => byLanguage[code].name.trim()).map((languageCode) => ({
    ...byLanguage[languageCode],
    languageCode,
  }));
}

export const arabicName = (entity: { translations: readonly (Translated & { name: string })[] }): string =>
  (entity.translations.find((t) => t.languageCode === 'ar') ?? entity.translations[0])?.name ?? '';
