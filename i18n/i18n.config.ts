/** Arabic has more plural forms than English: 0 | 1 | 2 | 3-10 | 11+. */
function arabicPlural(choice: number, choices: number): number {
  if (choices < 5) return Math.min(choice, choices - 1);
  if (choice <= 2) return choice;
  const rest = choice % 100;
  return rest >= 3 && rest <= 10 ? 3 : 4;
}

/** vue-i18n runtime options (messages live in `i18n/locales/*.json`). */
export default defineI18nConfig(() => ({
  legacy: false,
  fallbackLocale: 'ar',
  missingWarn: false,
  fallbackWarn: false,
  pluralRules: { ar: arabicPlural },
}));
