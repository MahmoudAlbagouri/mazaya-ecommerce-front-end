<script setup lang="ts">
import type { CatalogPage, ProductSort } from '~/types/models';

/** Count, order, grid and pages: shared by the shop, the offers and every category. */
defineProps<{
  page: CatalogPage | null;
  loading: boolean;
  failed: boolean;
  sort: ProductSort;
  sorts: ProductSort[];
  pageLink: (page: number) => object;
}>();
const emit = defineEmits<{ sort: [value: ProductSort]; retry: [] }>();

const { t } = useI18n();
</script>

<template>
  <div class="listing">
    <div v-if="page?.meta.totalItems" class="listing__bar">
      <p class="listing__count">{{ t('catalog.count', page.meta.totalItems) }}</p>
      <label class="listing__sort">
        <span>{{ t('catalog.sort') }}</span>
        <span class="listing__select">
          <!-- `selected` and not `value`: a server-rendered select ignores the latter. -->
          <select @change="emit('sort', ($event.target as HTMLSelectElement).value as ProductSort)">
            <option v-for="option in sorts" :key="option" :value="option" :selected="option === sort">{{ t(`catalog.sort_${option}`) }}</option>
          </select>
          <Icon name="ph:caret-down-bold" aria-hidden="true" />
        </span>
      </label>
    </div>

    <BaseEmptyState v-if="failed" icon="ph:wifi-slash" :title="t('catalog.error')">
      <BaseButton variant="secondary" @click="emit('retry')">{{ t('common.retry') }}</BaseButton>
    </BaseEmptyState>
    <div v-else-if="!page && loading" class="product-grid" aria-hidden="true">
      <div v-for="n in 10" :key="n" class="skeleton listing__skeleton" />
    </div>
    <BaseEmptyState v-else-if="!page?.data.length" icon="ph:basket" :title="t('catalog.empty')" :description="t('catalog.emptyText')">
      <BaseButton to="/products" variant="secondary">{{ t('nav.allProducts') }}</BaseButton>
    </BaseEmptyState>
    <template v-else>
      <div class="product-grid" :class="{ 'is-stale': loading }">
        <ProductCard v-for="(product, index) in page.data" :key="product.id" :product="product" :priority="index < 4" />
      </div>
      <BasePagination :page="page.meta.currentPage" :total-pages="page.meta.totalPages" :link-for="pageLink" />
    </template>
  </div>
</template>

<style scoped>
.listing__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin-block-end: var(--space-4);
}
.listing__count {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
.listing__sort {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
}
.listing__sort > span:first-child {
  color: var(--color-text-muted);
}
.listing__select {
  position: relative;
  display: flex;
  align-items: center;
}
.listing__select select {
  appearance: none;
  padding: 0.5rem 0.9rem;
  padding-inline-end: 2.2rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border-strong);
  background: #fff;
  font-weight: var(--weight-bold);
  cursor: pointer;
}
.listing__select :deep(svg) {
  position: absolute;
  inset-inline-end: 0.8rem;
  font-size: 0.8rem;
  pointer-events: none;
}
.listing__skeleton {
  aspect-ratio: 0.68;
  border-radius: var(--radius-lg);
}
.is-stale {
  opacity: 0.5;
}
@media (max-width: 480px) {
  .listing__sort > span:first-child {
    display: none;
  }
}
</style>
