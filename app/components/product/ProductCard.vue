<script setup lang="ts">
import type { Product } from '~/types/models';

const props = defineProps<{ product: Product; priority?: boolean }>();

const { t } = useI18n();
const prices = computed(() => displayPrice(props.product));
</script>

<template>
  <article class="pcard" :class="{ 'is-sold-out': product.stock <= 0 }">
    <span v-if="prices.discountPercent" class="offer-tag pcard__off">{{ t('product.off', { n: prices.discountPercent }) }}</span>
    <BaseImage
      :src="product.mainImage"
      alt=""
      :width="320"
      :height="320"
      ratio="1"
      fit="contain"
      sizes="xs:45vw sm:30vw lg:220px"
      :priority="priority"
      class="pcard__image"
    />
    <div class="pcard__body">
      <h3 class="pcard__name line-clamp-2">
        <NuxtLink :to="`/product/${product.slug}`" class="pcard__link">{{ product.name }}</NuxtLink>
      </h3>
      <p class="pcard__size">{{ product.size }}</p>
      <div class="pcard__foot">
        <PriceTag :product="product" />
        <AddToCart :product="product" class="pcard__add" />
      </div>
    </div>
  </article>
</template>

<style scoped>
.pcard {
  position: relative;
  display: flex;
  flex-direction: column;
  block-size: 100%;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  transition:
    border-color var(--duration-fast) ease,
    box-shadow var(--duration-base) ease;
}
@media (hover: hover) {
  .pcard:hover {
    border-color: var(--yellow);
    box-shadow: var(--shadow-sm);
  }
  .pcard:hover .pcard__image :deep(img) {
    transform: scale(1.04);
  }
}
.pcard:focus-within:has(.pcard__link:focus-visible) {
  outline: 3px solid var(--blue);
  outline-offset: 2px;
}
.pcard__off {
  position: absolute;
  inset-block-start: 0.6rem;
  inset-inline-start: 0.5rem;
  z-index: 1;
  font-size: var(--text-xs);
}
.pcard__image {
  margin: 0.5rem 0.5rem 0;
  border-radius: calc(var(--radius-lg) - 4px);
}
.is-sold-out .pcard__image {
  opacity: 0.5;
}
.pcard__body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 0.5rem 0.75rem 0.75rem;
}
.pcard__name {
  min-block-size: 2.6em;
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  line-height: 1.3;
}
/* The whole card opens the product; the button stays above it. */
.pcard__link::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
}
.pcard__link:focus-visible {
  outline: none;
}
.pcard__size {
  min-block-size: 1.5em;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
.pcard__foot {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-2);
  margin-block-start: auto;
  padding-block-start: 0.4rem;
  min-block-size: 3.4rem;
}
.pcard__add {
  position: relative;
  z-index: 1;
}
@media (min-width: 640px) {
  .pcard__name {
    font-size: var(--text-base);
  }
}
/* On the narrowest cards price and stepper take a line each. */
@media (max-width: 400px) {
  .pcard__foot:has(.add--open) {
    flex-direction: column;
    align-items: stretch;
  }
  .pcard__foot :deep(.add--open .add__stepper) {
    display: flex;
    justify-content: space-between;
  }
}
</style>
