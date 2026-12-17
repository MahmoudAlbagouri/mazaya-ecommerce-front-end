<script setup lang="ts">
const { t } = useI18n();
const { brandName, logo } = useBrand();
const branch = useBranch();
const categories = useCategories();
const cart = useCartStore();
const { price } = useLocalized();
</script>

<template>
  <div class="strip">
    <div class="container strip__inner">
      <p class="strip__text">
        <Icon name="ph:storefront-fill" aria-hidden="true" />{{ branch.announcement || t('header.pickup') }}
      </p>
      <nav class="strip__links hide-mobile">
        <NuxtLink to="/branch">{{ t('nav.branch') }}</NuxtLink>
        <NuxtLink to="/track">{{ t('nav.track') }}</NuxtLink>
        <LanguageSwitcher />
      </nav>
    </div>
  </div>

  <header class="header">
    <div class="container header__inner">
      <NuxtLink to="/" class="header__logo" :aria-label="brandName">
        <img :src="logo" :alt="brandName" width="311" height="260" />
      </NuxtLink>
      <SearchBar class="header__search" />
      <nav class="header__mini hide-desktop">
        <NuxtLink to="/branch"><Icon name="ph:map-pin" aria-hidden="true" />{{ t('nav.branch') }}</NuxtLink>
        <NuxtLink to="/track"><Icon name="ph:receipt" aria-hidden="true" />{{ t('nav.track') }}</NuxtLink>
        <LanguageSwitcher />
      </nav>
      <NuxtLink to="/cart" class="header__cart hide-mobile" :aria-label="`${t('nav.cart')}: ${t('cart.pieces', cart.count)}`">
        <span class="header__cart-icon">
          <Icon name="ph:shopping-cart-simple-fill" aria-hidden="true" />
          <span v-if="cart.count" :key="cart.count" class="header__badge animate-pop">{{ cart.count }}</span>
        </span>
        <span>{{ cart.count ? price(cart.total) : t('nav.cart') }}</span>
      </NuxtLink>
    </div>
  </header>

  <nav class="rail hide-mobile" :aria-label="t('nav.categories')">
    <div class="container rail__inner">
      <NuxtLink to="/offers" class="offer-tag rail__offers">{{ t('nav.offers') }}</NuxtLink>
      <NuxtLink v-for="category in categories" :key="category.id" :to="`/category/${category.slug}`" class="rail__link">
        {{ category.name }}
      </NuxtLink>
      <NuxtLink to="/products" class="rail__link">{{ t('nav.allProducts') }}</NuxtLink>
    </div>
  </nav>
</template>

<style scoped>
.strip {
  background: var(--yellow);
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
}
.strip__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  min-block-size: 2.1rem;
}
.strip__text {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin-inline: auto;
  padding-block: 0.3rem;
}
.strip__text > :first-child {
  flex-shrink: 0;
  font-size: 1.1rem;
}
.strip__links {
  display: flex;
  gap: var(--space-5);
  font-size: var(--text-sm);
}
.strip__links a:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}
@media (min-width: 1024px) {
  .strip__text {
    margin-inline: 8.5rem 0;
    font-size: var(--text-sm);
  }
}

.header {
  position: sticky;
  inset-block-start: 0;
  z-index: var(--z-header);
  background: var(--navy);
  color: #fff;
}
.header__inner {
  display: grid;
  grid-template: 'logo mini' 44px 'logo search' 56px / auto minmax(0, 1fr);
  column-gap: var(--space-3);
  padding-block-end: 12px;
}
.header__logo {
  grid-area: logo;
  align-self: center;
}
.header__logo img {
  inline-size: 92px;
}
.header__search {
  grid-area: search;
  align-self: center;
}
.header__mini {
  grid-area: mini;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-4);
  font-size: var(--text-xs);
  color: var(--yellow);
}
.header__mini a,
.header__mini :deep(.lang) {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  min-block-size: 44px;
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
}
.header__mini :deep(svg) {
  font-size: 1.05rem;
}
@media (min-width: 1024px) {
  .header__inner {
    display: flex;
    align-items: center;
    gap: var(--space-8);
    block-size: var(--header-height);
    padding-block: 0;
  }
  /* The logo hangs over the edge of the bar like a shop sign. */
  .header__logo {
    position: relative;
    flex-shrink: 0;
    inline-size: 128px;
    block-size: var(--header-height);
  }
  .header__logo img {
    position: absolute;
    inset-block-start: 4px;
    inline-size: 128px;
  }
  .header__search {
    max-inline-size: 38rem;
    margin-inline: auto;
  }
}
.header__cart {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  min-block-size: 2.9rem;
  padding-inline: var(--space-4);
  border-radius: var(--radius-md);
  background: var(--yellow);
  color: var(--navy);
  font-weight: var(--weight-heavy);
  white-space: nowrap;
}
.header__cart:hover {
  background: var(--lemon);
}
.header__cart-icon {
  position: relative;
  font-size: 1.5rem;
}
.header__badge {
  position: absolute;
  inset-block-start: -0.6rem;
  inset-inline-end: -0.7rem;
  min-inline-size: 1.25rem;
  padding-inline: 0.3rem;
  border-radius: var(--radius-full);
  background: var(--navy);
  color: var(--yellow);
  font-size: var(--text-2xs);
  line-height: 1.25rem;
  text-align: center;
}

.rail {
  border-block-end: 1px solid var(--color-border);
}
.rail__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 var(--space-5);
  min-block-size: 3.1rem;
  padding-inline-start: calc(var(--gutter) + 8.5rem);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
}
.rail__link {
  padding-block: 0.75rem;
  border-block-end: 3px solid transparent;
}
.rail__link:hover,
.rail__link.router-link-active {
  border-block-end-color: var(--yellow);
}
.rail__offers {
  font-size: var(--text-sm);
}
</style>
