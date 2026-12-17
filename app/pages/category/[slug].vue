<script setup lang="ts">
const route = useRoute();
const { t, locale } = useI18n();
const catalog = useCatalogService();
const categories = useCategories();
const { state, apiQuery, sorts, setSort, pageLink } = useCatalogQuery();

const slug = computed(() => String(route.params.slug));
const { data: page, status, error, refresh } = await useAsyncData(
  () => `category-${slug.value}`,
  () => catalog.category(slug.value, apiQuery.value),
  { watch: [apiQuery, locale] },
);
if (error.value) failPage(error.value);

const category = computed(() => page.value?.category ?? null);
/** Chips: "all" of the main category, then its sub-categories. */
const main = computed(() => category.value?.parent ?? category.value);
const chips = computed(() => categories.value.find((c) => c.id === main.value?.id)?.children ?? []);

const crumbs = computed(() => [
  ...(category.value?.parent ? [{ label: category.value.parent.name, to: `/category/${category.value.parent.slug}` }] : []),
  { label: category.value?.name ?? '' },
]);

usePageSeo(() => ({
  title: category.value?.name,
  description: category.value?.description,
  image: category.value?.image,
}));
</script>

<template>
  <div class="container category">
    <aside class="category__side hide-mobile">
      <nav :aria-label="t('nav.categories')">
        <NuxtLink
          v-for="item in categories"
          :key="item.id"
          :to="`/category/${item.slug}`"
          class="category__link"
          :class="{ 'is-active': item.id === main?.id }"
        >
          <BaseImage :src="item.image" alt="" :width="48" :height="48" ratio="1" fit="contain" class="category__thumb" />{{ item.name }}
        </NuxtLink>
      </nav>
    </aside>

    <div class="category__main">
      <BaseBreadcrumbs :items="crumbs" />
      <h1 class="category__title">{{ category?.name }}</h1>
      <p v-if="category?.description" class="text-muted">{{ category.description }}</p>

      <nav v-if="chips.length && main" class="scroller category__chips" :aria-label="main.name">
        <NuxtLink :to="`/category/${main.slug}`" class="chip" :class="{ 'is-active': main.id === category?.id }">{{ t('catalog.all') }}</NuxtLink>
        <NuxtLink
          v-for="chip in chips"
          :key="chip.id"
          :to="`/category/${chip.slug}`"
          class="chip"
          :class="{ 'is-active': chip.id === category?.id }"
        >
          {{ chip.name }}
        </NuxtLink>
      </nav>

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
.category {
  padding-block-start: var(--space-6);
}
@media (min-width: 1024px) {
  .category {
    display: grid;
    grid-template-columns: 15rem minmax(0, 1fr);
    gap: var(--space-8);
    align-items: start;
  }
  .category__side {
    position: sticky;
    inset-block-start: calc(var(--header-height) + var(--space-8));
    padding: var(--space-2);
    border-radius: var(--radius-lg);
    background: var(--cream);
  }
}
.category__link {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 0.45rem;
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
}
.category__link:hover {
  background: var(--cream-deep);
}
.category__link.is-active {
  background: var(--yellow);
}
.category__thumb {
  flex-shrink: 0;
  inline-size: 2.6rem;
  border-radius: var(--radius-sm);
}
.category__title {
  margin-block: var(--space-2) var(--space-3);
  font-size: var(--text-4xl);
  font-weight: var(--weight-black);
}
.category__chips {
  gap: var(--space-2);
  margin-block-end: var(--space-4);
  padding: 2px;
}
.chip {
  padding: 0.6rem 1.1rem;
  border-radius: var(--radius-full);
  border: 2px solid var(--color-border);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  white-space: nowrap;
}
.chip:hover {
  border-color: var(--yellow);
}
.chip.is-active {
  background: var(--navy);
  border-color: var(--navy);
  color: var(--yellow);
}
</style>
