/** Store identity in the current language (from `app.config.ts`). */
export function useBrand() {
  const { brand } = useAppConfig();
  const { locale } = useI18n();
  const pick = (value: { ar: string; en: string }) => value[locale.value as 'ar' | 'en'] ?? value.ar;

  return {
    brandName: computed(() => pick(brand.name)),
    tagline: computed(() => pick(brand.tagline)),
    brandDescription: computed(() => pick(brand.description)),
    logo: brand.logo,
    ogImage: brand.ogImage,
  };
}
