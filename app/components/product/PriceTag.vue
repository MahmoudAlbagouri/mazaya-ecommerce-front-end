<script setup lang="ts">
import type { Product } from '~/types/models';

/** `label` is the yellow box of the shelf labels. */
const props = withDefaults(
  defineProps<{ product: Pick<Product, 'price' | 'discountPrice'>; variant?: 'plain' | 'label' }>(),
  { variant: 'plain' },
);

const { t, locale } = useI18n();
const { price } = useLocalized();
const prices = computed(() => displayPrice(props.product));
/** `29` + `.99`: the riyals are what people read first. */
const parts = computed(() => {
  const [whole, halalas] = formatAmount(prices.value.price).split('.');
  return { whole, halalas: halalas ? `.${halalas}` : '' };
});
</script>

<template>
  <p class="price" :class="[`price--${variant}`, { 'price--sale': prices.compareAt }]">
    <span class="price__now">
      <span class="visually-hidden">{{ t('product.nowPrice') }}: </span>
      <span v-if="locale === 'en'" class="price__currency">SAR</span>
      <bdi class="price__amount">{{ parts.whole }}<small v-if="parts.halalas">{{ parts.halalas }}</small></bdi>
      <span v-if="locale !== 'en'" class="price__currency">ر.س</span>
    </span>
    <span v-if="prices.compareAt" class="price__old">
      <span class="visually-hidden">{{ t('product.oldPrice') }}: </span>
      <s>{{ price(prices.compareAt) }}</s>
    </span>
  </p>
</template>

<style scoped>
.price {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}
.price__now {
  display: inline-flex;
  align-items: baseline;
  gap: 0.2em;
  white-space: nowrap;
}
.price__amount {
  direction: ltr;
  font-weight: var(--weight-black);
  font-size: 1.35rem;
}
.price__amount small {
  font-size: 0.68em;
}
.price__currency {
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
}
.price--sale.price--plain .price__now {
  color: var(--color-sale);
}
.price__old {
  order: -1;
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  color: var(--color-text-muted);
}

.price--label {
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
}
.price--label .price__now {
  padding: 0.35rem 1.1rem 0.45rem;
  border-radius: var(--radius-md);
  background: var(--yellow);
}
.price--label .price__amount {
  font-size: 2.35rem;
}
.price--label .price__currency {
  font-size: var(--text-lg);
}
.price--label .price__old {
  order: 0;
  font-size: var(--text-lg);
}
</style>
