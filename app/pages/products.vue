<script setup lang="ts">
const { t, locale } = useI18n();
const catalog = useCatalogService();
const { state, apiQuery, sorts, setSort, pageLink } = useCatalogQuery();

const { data: page, status, error, refresh } = await useAsyncData('products', () => catalog.products(apiQuery.value), {
  watch: [apiQuery, locale],
});

const title = computed(() => (state.value.q ? t('catalog.searchTitle', { q: state.value.q }) : t('catalog.title')));
// Search results are for people, not for search engines.
usePageSeo(() => ({ title: title.value, noindex: !!state.value.q }));
</script>

<template>
  <div class="container page">
    <BaseBreadcrumbs :items="[{ label: title }]" />
    <h1 class="page__title">{{ title }}</h1>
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
</template>

<style scoped>
.page {
  padding-block-start: var(--space-6);
}
.page__title {
  margin-block: var(--space-2) var(--space-4);
  font-size: var(--text-4xl);
  font-weight: var(--weight-black);
}
</style>
