/** Locale-aware formatting for templates. */
export function useLocalized() {
  const { locale } = useI18n();
  return {
    isRtl: computed(() => locale.value === 'ar'),
    price: (amount: number | string | null | undefined) => formatPrice(amount, locale.value),
    number: (value: number | null | undefined) => formatNumber(value),
    date: (value: string | Date | null | undefined) => formatDate(value, locale.value),
    dateTime: (value: string | Date | null | undefined) => formatDateTime(value, locale.value),
    relative: (value: string | Date) => formatRelativeTime(value, locale.value),
  };
}
