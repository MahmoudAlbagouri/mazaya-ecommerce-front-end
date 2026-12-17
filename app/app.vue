<script setup lang="ts">
const localeHead = useLocaleHead();
const { brandName, tagline } = useBrand();
const { t } = useI18n();
const cart = useCartStore();
const toast = useToast();

// The shelf could not give what the cart asked for: say so once, on any page.
watch(
  () => cart.notice,
  (notice) => {
    if (!notice) return;
    const { name, to } = notice;
    if (!name) toast.info(t('cart.removedUnknown'), { duration: 6000 });
    else if (to) toast.info(t('cart.lowered', { name, count: to }), { duration: 6000 });
    else toast.info(t('cart.soldOut', { name }), { duration: 6000 });
    cart.notice = null;
  },
);

useHead({
  htmlAttrs: {
    lang: () => localeHead.value.htmlAttrs?.lang,
    dir: () => localeHead.value.htmlAttrs?.dir as 'ltr' | 'rtl' | undefined,
  },
  meta: () => localeHead.value.meta ?? [],
  titleTemplate: (title?: string) => (title ? `${title} | ${brandName.value}` : `${brandName.value} | ${tagline.value}`),
});
</script>

<template>
  <a href="#main" class="skip-link">{{ t('common.skipToContent') }}</a>
  <NuxtLoadingIndicator color="#FFC800" :height="4" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <ToastHost />
  <ConfirmHost />
</template>
