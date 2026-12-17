<script setup lang="ts">
import type { HomePage } from '~/types/models';

const { t, locale } = useI18n();
const catalog = useCatalogService();
const siteUrl = useSiteUrl();
const { brandName, brandDescription, ogImage } = useBrand();
const branch = useBranch();

const { data: home, error, refresh } = await useAsyncData('home', () => catalog.home(), {
  watch: [locale],
  default: (): HomePage => ({ banners: [], offers: [], rows: [] }),
});

usePageSeo({ description: brandDescription.value });

useJsonLd(
  () => ({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'GroceryStore',
        '@id': `${siteUrl}/#store`,
        name: brandName.value,
        description: brandDescription.value,
        url: siteUrl,
        logo: `${siteUrl}/icon-512.png`,
        image: `${siteUrl}${ogImage}`,
        currenciesAccepted: 'SAR',
        ...(branch.value.phone ? { telephone: branch.value.phone } : {}),
        ...(branch.value.address
          ? { address: { '@type': 'PostalAddress', streetAddress: branch.value.address, addressCountry: 'SA' } }
          : {}),
        ...(branch.value.mapUrl ? { hasMap: branch.value.mapUrl } : {}),
        sameAs: branch.value.social.map((s) => s.url),
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: brandName.value,
        inLanguage: locale.value,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${siteUrl}/products?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  }),
  'site',
);
</script>

<template>
  <div>
    <HomeHero />
    <BannerSlider v-if="home.banners.length" :banners="home.banners" />
    <CategoryHouses />

    <BaseEmptyState v-if="error" icon="ph:wifi-slash" :title="t('catalog.error')">
      <BaseButton variant="secondary" @click="refresh()">{{ t('common.retry') }}</BaseButton>
    </BaseEmptyState>

    <section v-if="home.offers.length" class="offers">
      <div class="container">
        <div class="section-head">
          <div class="offers__head">
            <h2 class="offer-tag offers__title">{{ t('home.offers') }}</h2>
            <p>{{ t('home.offersText') }}</p>
          </div>
          <NuxtLink to="/offers" class="link">{{ t('common.viewAll') }}<Icon name="ph:arrow-right-bold" class="flip-rtl" aria-hidden="true" /></NuxtLink>
        </div>
        <ProductRow :products="home.offers" :label="t('home.offers')" />
      </div>
    </section>

    <section v-for="row in home.rows" :key="row.category.id" class="container home-row">
      <div class="section-head">
        <h2 class="section-title">{{ row.category.name }}</h2>
        <NuxtLink :to="`/category/${row.category.slug}`" class="link" :aria-label="`${t('common.viewAll')}: ${row.category.name}`">
          {{ t('common.viewAll') }}<Icon name="ph:arrow-right-bold" class="flip-rtl" aria-hidden="true" />
        </NuxtLink>
      </div>
      <ProductRow :products="row.products" :label="row.category.name" />
    </section>
  </div>
</template>

<style scoped>
.offers {
  padding-block: var(--space-section);
  background: var(--cream);
}
.offers__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-4);
}
.offers__title {
  font-size: var(--text-3xl);
}
.home-row {
  padding-block-start: var(--space-section);
}
</style>
