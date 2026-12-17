import type { CategoryNode, Settings } from '~/types/models';

const SETTINGS_KEY = 'store-settings';
const CATEGORIES_KEY = 'store-categories';

/**
 * What every page of the store needs: the branch and the categories. Loaded
 * once in the default layout (awaited, so server and browser agree).
 */
export function loadStore() {
  const catalog = useCatalogService();
  const { locale } = useI18n();
  return Promise.all([
    useAsyncData(SETTINGS_KEY, () => catalog.settings()),
    useAsyncData(CATEGORIES_KEY, () => catalog.categories(), {
      watch: [locale],
      default: () => [] as CategoryNode[],
    }),
  ]);
}

export function useCategories() {
  const { data } = useNuxtData<CategoryNode[]>(CATEGORIES_KEY);
  return computed(() => data.value ?? []);
}

/** The branch in the current language. Anything not filled in yet is `null`, and simply not shown. */
export function useBranch() {
  const { data } = useNuxtData<Settings>(SETTINGS_KEY);
  const { locale } = useI18n();

  return computed(() => {
    const s = data.value;
    const pick = (ar?: string | null, en?: string | null) => (locale.value === 'en' ? en || ar : ar) || null;
    return {
      name: pick(s?.branchNameAr, s?.branchNameEn),
      address: pick(s?.addressAr, s?.addressEn),
      hours: pick(s?.hoursAr, s?.hoursEn),
      prepTime: pick(s?.prepTimeAr, s?.prepTimeEn),
      announcement: pick(s?.announcementAr, s?.announcementEn),
      mapUrl: s?.mapUrl ?? null,
      phone: s?.phone ?? null,
      whatsapp: s?.whatsapp ?? null,
      // Unknown (API down) counts as open: the API itself refuses when closed.
      acceptingOrders: s?.acceptingOrders ?? true,
      minOrder: Number(s?.minOrder ?? 0),
      commercialRegister: s?.commercialRegister ?? null,
      vatNumber: s?.vatNumber ?? null,
      social: [
        { icon: 'ph:instagram-logo', name: 'Instagram', url: s?.instagram },
        { icon: 'ph:tiktok-logo', name: 'TikTok', url: s?.tiktok },
        { icon: 'ph:snapchat-logo', name: 'Snapchat', url: s?.snapchat },
        { icon: 'ph:x-logo', name: 'X', url: s?.x },
      ].filter((item): item is { icon: string; name: string; url: string } => !!item.url),
    };
  });
}
