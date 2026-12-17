<script setup lang="ts">
import type { Product } from '~/types/models';

defineProps<{ products: Product[]; label: string }>();

const track = ref<HTMLElement | null>(null);
const { canPrev, canNext, next, prev } = useScroller(track);
const { t } = useI18n();
</script>

<template>
  <div class="row">
    <button v-show="canPrev" type="button" class="row__arrow row__arrow--prev hide-mobile" :aria-label="t('common.previous')" @click="prev">
      <Icon name="ph:caret-left-bold" class="flip-rtl" />
    </button>
    <ul ref="track" class="scroller row__track" tabindex="0" :aria-label="label">
      <li v-for="product in products" :key="product.id" class="row__item">
        <ProductCard :product="product" />
      </li>
    </ul>
    <button v-show="canNext" type="button" class="row__arrow row__arrow--next hide-mobile" :aria-label="t('common.next')" @click="next">
      <Icon name="ph:caret-right-bold" class="flip-rtl" />
    </button>
  </div>
</template>

<style scoped>
.row {
  position: relative;
}
.row__track {
  gap: clamp(0.625rem, 0.4rem + 1vw, 1.25rem);
  margin-inline: calc(var(--gutter) * -1);
  padding: 4px var(--gutter) var(--space-2);
  scroll-padding-inline: var(--gutter);
}
.row__item {
  inline-size: clamp(9.75rem, 43vw, 13.5rem);
}
.row__arrow {
  position: absolute;
  inset-block-start: 38%;
  z-index: 2;
  display: grid;
  place-items: center;
  inline-size: 2.75rem;
  block-size: 2.75rem;
  border-radius: 50%;
  background: var(--navy);
  color: var(--yellow);
  box-shadow: var(--shadow-md);
}
.row__arrow:hover {
  background: var(--navy-700);
}
.row__arrow--prev {
  inset-inline-start: -1.1rem;
}
.row__arrow--next {
  inset-inline-end: -1.1rem;
}
</style>
