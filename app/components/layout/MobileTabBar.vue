<script setup lang="ts">
const emit = defineEmits<{ categories: [] }>();

const { t } = useI18n();
const { price } = useLocalized();
const cart = useCartStore();
const route = useRoute();
</script>

<template>
  <nav class="tabs hide-desktop" :aria-label="t('nav.menu')">
    <NuxtLink to="/" class="tabs__tab"><Icon name="ph:house-line-fill" aria-hidden="true" />{{ t('nav.home') }}</NuxtLink>
    <button type="button" class="tabs__tab" :class="{ 'router-link-exact-active': route.path.startsWith('/category') }" @click="emit('categories')">
      <Icon name="ph:squares-four-fill" aria-hidden="true" />{{ t('nav.categories') }}
    </button>
    <NuxtLink to="/offers" class="tabs__tab"><Icon name="ph:tag-fill" aria-hidden="true" />{{ t('nav.offers') }}</NuxtLink>
    <NuxtLink to="/cart" class="tabs__tab tabs__tab--cart" :class="{ 'has-items': cart.count }" :aria-label="`${t('nav.cart')}: ${t('cart.pieces', cart.count)}`">
      <span class="tabs__cart">
        <Icon name="ph:shopping-cart-simple-fill" aria-hidden="true" />
        <span v-if="cart.count" :key="cart.count" class="tabs__badge animate-pop">{{ cart.count }}</span>
      </span>
      {{ cart.count ? price(cart.total) : t('nav.cart') }}
    </NuxtLink>
  </nav>
</template>

<style scoped>
.tabs {
  position: fixed;
  inset-inline: 0;
  inset-block-end: 0;
  z-index: var(--z-sticky);
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  padding-block-end: env(safe-area-inset-bottom);
  background: #fff;
  box-shadow: 0 -2px 14px rgb(5 32 77 / 0.12);
}
.tabs__tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  block-size: var(--tabbar-height);
  border-block-start: 3px solid transparent;
  font-size: var(--text-2xs);
  font-weight: var(--weight-bold);
  color: var(--color-text-muted);
  white-space: nowrap;
  -webkit-tap-highlight-color: transparent;
}
.tabs__tab :deep(svg) {
  font-size: 1.45rem;
}
.tabs__tab.router-link-exact-active {
  color: var(--navy);
  border-block-start-color: var(--yellow);
}
.tabs__tab--cart.has-items {
  background: var(--yellow);
  color: var(--navy);
}
.tabs__cart {
  position: relative;
}
.tabs__badge {
  position: absolute;
  inset-block-start: -0.4rem;
  inset-inline-end: -0.75rem;
  min-inline-size: 1.15rem;
  padding-inline: 0.25rem;
  border-radius: var(--radius-full);
  background: var(--navy);
  color: var(--yellow);
  font-size: 0.65rem;
  line-height: 1.15rem;
  text-align: center;
}
</style>
