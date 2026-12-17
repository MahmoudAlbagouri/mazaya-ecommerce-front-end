<script setup lang="ts">
const route = useRoute();
const { t, locale } = useI18n();
const { price } = useLocalized();
const catalog = useCatalogService();
const branch = useBranch();
const cart = useCartStore();
const siteUrl = useSiteUrl();

const slug = computed(() => String(route.params.slug));
const { data: product, error } = await useAsyncData(
  () => `product-${slug.value}`,
  () => catalog.product(slug.value),
  { watch: [locale] },
);
if (error.value) failPage(error.value);

const { data: similar } = await useAsyncData(
  () => `similar-${slug.value}`,
  () => (product.value ? catalog.similar(product.value.id) : Promise.resolve([])),
  { watch: [locale], lazy: true, default: () => [] },
);

const LOW_STOCK = 5;
const prices = computed(() => (product.value ? displayPrice(product.value) : null));
const images = computed(() => (product.value ? productImages(product.value) : []));
const blocks = computed(() => textBlocks(product.value?.description));
const inCart = computed(() => cart.ready && !!product.value && cart.quantityOf(product.value.id) > 0);
const facts = computed(() =>
  [
    { label: t('product.brand'), value: product.value?.brand },
    { label: t('product.size'), value: product.value?.size },
    { label: t('product.code'), value: product.value?.sku },
  ].filter((fact) => !!fact.value),
);

const active = ref(0);
watch(slug, () => (active.value = 0));

const crumbs = computed(() => [
  ...(product.value?.category ? [{ label: product.value.category.name, to: `/category/${product.value.category.slug}` }] : []),
  { label: product.value?.name ?? '' },
]);

usePageSeo(() => ({
  title: [product.value?.name, product.value?.size].filter(Boolean).join(' - '),
  description: product.value?.summary,
  image: product.value?.mainImage,
  type: 'product',
}));
useJsonLd(
  () =>
    product.value ? {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.value.name,
      image: images.value,
      description: product.value.summary ?? undefined,
      size: product.value.size ?? undefined,
      ...(product.value.sku ? { sku: product.value.sku } : {}),
      ...(product.value.brand ? { brand: { '@type': 'Brand', name: product.value.brand } } : {}),
      offers: {
        '@type': 'Offer',
        url: `${siteUrl}/product/${product.value.slug}`,
        price: prices.value?.price,
        priceCurrency: 'SAR',
        availability: `https://schema.org/${product.value.stock > 0 ? 'InStock' : 'OutOfStock'}`,
        availableDeliveryMethod: 'https://schema.org/OnSitePickup',
      },
    } : null,
  'product',
);
</script>

<template>
  <div v-if="product && prices" class="container product">
    <BaseBreadcrumbs :items="crumbs" />

    <div class="product__grid">
      <div class="gallery" :aria-label="t('product.images')">
        <div class="gallery__stage">
          <span v-if="prices.discountPercent" class="offer-tag gallery__off">{{ t('product.off', { n: prices.discountPercent }) }}</span>
          <BaseImage
            :key="images[active]"
            :src="images[active]"
            :alt="product.name"
            :width="900"
            :height="900"
            ratio="1"
            fit="contain"
            sizes="xs:92vw lg:560px"
            priority
          />
        </div>
        <div v-if="images.length > 1" class="scroller gallery__thumbs">
          <button
            v-for="(image, index) in images"
            :key="image"
            type="button"
            :class="{ 'is-active': index === active }"
            :aria-label="t('product.image', { n: index + 1 })"
            :aria-pressed="index === active"
            @click="active = index"
          >
            <BaseImage :src="image" alt="" :width="96" :height="96" ratio="1" fit="contain" />
          </button>
        </div>
      </div>

      <div class="info">
        <p v-if="product.brand" class="info__brand">{{ product.brand }}</p>
        <h1 class="info__title">{{ product.name }}</h1>
        <p v-if="product.size" class="info__size">{{ product.size }}</p>

        <PriceTag :product="product" variant="label" />
        <p class="info__vat">
          {{ t('product.vat') }}
          <span v-if="prices.compareAt" class="info__save">· {{ t('product.youSave', { amount: price(prices.compareAt - prices.price) }) }}</span>
        </p>
        <p v-if="product.stock > 0 && product.stock <= LOW_STOCK" class="info__low">
          <Icon name="ph:fire-fill" aria-hidden="true" />{{ t('product.lastPieces', product.stock) }}
        </p>

        <!-- Phones: a bar that stays above the tab bar, so buying never needs scrolling. -->
        <div class="info__buy" :class="{ 'in-cart': inCart }">
          <PriceTag :product="product" class="info__bar-price" />
          <AddToCart :product="product" variant="wide" />
          <BaseButton v-if="inCart" to="/cart" variant="primary" size="lg" block icon-end="ph:arrow-right-bold">{{ t('product.goToCart') }}</BaseButton>
        </div>

        <div class="pickup">
          <Icon name="ph:storefront-fill" class="pickup__icon" aria-hidden="true" />
          <div>
            <strong>{{ t('product.pickupTitle') }}</strong>
            <p>{{ t('product.pickupText') }}</p>
            <p v-if="branch.prepTime" class="pickup__line"><Icon name="ph:timer" aria-hidden="true" />{{ branch.prepTime }}</p>
            <p v-if="branch.address" class="pickup__line"><Icon name="ph:map-pin" aria-hidden="true" />{{ branch.address }}</p>
          </div>
        </div>

        <section v-if="blocks.length" class="info__text">
          <h2>{{ t('product.description') }}</h2>
          <template v-for="(block, index) in blocks" :key="index">
            <p v-if="block.kind === 'paragraph'">{{ block.lines[0] }}</p>
            <ul v-else>
              <li v-for="line in block.lines" :key="line"><Icon name="ph:check-bold" aria-hidden="true" />{{ line }}</li>
            </ul>
          </template>
        </section>

        <dl v-if="facts.length" class="info__facts">
          <div v-for="fact in facts" :key="fact.label">
            <dt>{{ fact.label }}</dt>
            <dd>{{ fact.value }}</dd>
          </div>
        </dl>
      </div>
    </div>

    <section v-if="similar.length" class="product__similar">
      <h2 class="section-title">{{ t('product.similar') }}</h2>
      <ProductRow :products="similar" :label="t('product.similar')" />
    </section>
  </div>
</template>

<style scoped>
.product {
  padding-block-start: var(--space-5);
}
.product__grid {
  display: grid;
  gap: var(--space-6);
  margin-block-start: var(--space-4);
  grid-template-columns: minmax(0, 1fr);
}
@media (min-width: 900px) {
  .product__grid {
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
    gap: var(--space-12);
    align-items: start;
  }
  .gallery {
    position: sticky;
    inset-block-start: calc(var(--header-height) + var(--space-6));
  }
}
.gallery__stage {
  position: relative;
  padding: clamp(0.5rem, 2vw, 1.5rem);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-border);
  overflow: hidden;
}
.gallery__off {
  position: absolute;
  inset-block-start: 1rem;
  inset-inline-start: 0.75rem;
  z-index: 1;
  font-size: var(--text-lg);
}
.gallery__thumbs {
  gap: var(--space-2);
  margin-block-start: var(--space-3);
  padding: 3px;
}
.gallery__thumbs button {
  inline-size: 4.75rem;
  padding: 4px;
  border-radius: var(--radius-md);
  border: 2px solid var(--color-border);
}
.gallery__thumbs button.is-active {
  border-color: var(--yellow);
}
.info {
  display: flex;
  flex-direction: column;
  align-items: stretch;
}
.info__brand {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
}
.info__title {
  font-size: var(--text-3xl);
  font-weight: var(--weight-heavy);
}
.info__size {
  margin-block: var(--space-1) var(--space-4);
  font-size: var(--text-lg);
  color: var(--color-text-muted);
}
.info__vat {
  margin-block-start: var(--space-2);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}
.info__save {
  color: var(--color-sale);
  font-weight: var(--weight-bold);
}
.info__low {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  gap: 0.35rem;
  margin-block-start: var(--space-3);
  padding: 0.3rem 0.75rem;
  border-radius: var(--radius-sm);
  background: var(--color-warning-soft);
  color: var(--color-warning);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
}
.info__buy {
  display: grid;
  gap: var(--space-3);
  margin-block: var(--space-5);
}
.info__bar-price {
  display: none;
}
@media (min-width: 900px) {
  .info__buy.in-cart {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 899.98px) {
  .product {
    padding-block-end: 5rem;
  }
  .info__buy {
    position: fixed;
    inset-inline: 0;
    inset-block-end: calc(var(--tabbar-height) + env(safe-area-inset-bottom));
    z-index: var(--z-sticky);
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    margin: 0;
    padding: var(--space-2) var(--gutter);
    background: #fff;
    box-shadow: 0 -2px 14px rgb(5 32 77 / 0.12);
  }
  .info__bar-price {
    display: flex;
  }
  .info__buy.in-cart {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
  }
  .in-cart .info__bar-price {
    display: none;
  }
  .pickup {
    margin-block-start: var(--space-5);
  }
}
.pickup {
  display: flex;
  gap: var(--space-4);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--cream);
  font-size: var(--text-sm);
}
.pickup__icon {
  flex-shrink: 0;
  font-size: 2rem;
  color: var(--amber);
}
.pickup strong {
  font-size: var(--text-base);
}
.pickup__line {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-block-start: var(--space-1);
}
.pickup__line > :first-child {
  flex-shrink: 0;
  font-size: 1.1rem;
}
.info__text {
  margin-block-start: var(--space-6);
}
.info__text h2 {
  margin-block-end: var(--space-2);
  font-size: var(--text-xl);
}
.info__text ul {
  margin-block-start: var(--space-2);
}
.info__text li {
  display: flex;
  gap: var(--space-2);
  padding-block: 0.2rem;
}
.info__text li > :first-child {
  flex-shrink: 0;
  margin-block-start: 0.35rem;
  color: var(--color-success);
}
.info__facts {
  margin-block-start: var(--space-5);
  border-block-start: 1px solid var(--color-border);
}
.info__facts div {
  display: flex;
  justify-content: space-between;
  gap: var(--space-4);
  padding-block: 0.6rem;
  border-block-end: 1px solid var(--color-border);
  font-size: var(--text-sm);
}
.info__facts dt {
  color: var(--color-text-muted);
}
.info__facts dd {
  font-weight: var(--weight-bold);
}
.product__similar {
  margin-block-start: var(--space-section);
}
.product__similar h2 {
  margin-block-end: var(--space-4);
}
</style>
