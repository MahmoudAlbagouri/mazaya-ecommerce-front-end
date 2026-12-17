<script setup lang="ts">
const { t, locale } = useI18n();
const catalog = useCatalogService();
const { state, apiQuery, sorts, setSort, pageLink } = useCatalogQuery('discount');

const { data: page, status, error, refresh } = await useAsyncData('offers', () => catalog.products({ ...apiQuery.value, offers: true }), {
  watch: [apiQuery, locale],
});

usePageSeo(() => ({ title: t('catalog.offersTitle'), description: t('catalog.offersText') }));
</script>

<template>
  <div>
    <header class="head">
      <div class="container">
        <BaseBreadcrumbs :items="[{ label: t('catalog.offersTitle') }]" />
        <h1 class="offer-tag head__title">{{ t('catalog.offersTitle') }}</h1>
        <p>{{ t('catalog.offersText') }}</p>
      </div>
    </header>
    <div class="container">
      <ProductListing
        :page="page ?? null"
        :loading="status === 'pending'"
        :failed="!!error"
        :sort="state.sort"
        :sorts="sorts"
        :page-link="pageLink"
        @sort="setSort"
        @retry="refresh()"
      />
    </div>
  </div>
</template>

<style scoped>
.head {
  margin-block-end: var(--space-5);
  padding-block: var(--space-6);
  background: var(--cream);
}
.head__title {
  margin-block: var(--space-3);
  font-size: var(--text-4xl);
}
</style>
