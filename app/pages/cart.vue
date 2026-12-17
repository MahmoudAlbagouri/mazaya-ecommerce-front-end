<script setup lang="ts">
const { t } = useI18n();
const { price } = useLocalized();
const cart = useCartStore();
const branch = useBranch();
const { form, missing, canOrder, placing, submit } = useCheckout();

usePageSeo(() => ({ title: t('cart.title'), noindex: true }));

/** The API's lines with the quantity just tapped, so nothing lags behind. */
const lines = computed(() =>
  (cart.quote?.lines ?? [])
    .map((line) => {
      const quantity = cart.quantityOf(line.productId);
      return { ...line, quantity, lineTotal: Math.round(line.effectivePrice * quantity * 100) / 100 };
    })
    .filter((line) => line.quantity > 0),
);
const originalTotal = computed(() => lines.value.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0));
const savings = computed(() => Math.max(0, originalTotal.value - cart.total));
const loading = computed(() => !cart.ready || (cart.count > 0 && !cart.quote && !cart.failed));
</script>

<template>
  <div class="container cart">
    <h1 class="cart__title">{{ t('cart.title') }} <small v-if="cart.count">({{ t('cart.pieces', cart.count) }})</small></h1>

    <div v-if="loading" class="cart__grid" aria-hidden="true">
      <div class="cart__lines"><div v-for="n in 3" :key="n" class="skeleton cart__skeleton" /></div>
      <div class="skeleton cart__skeleton cart__skeleton--tall" />
    </div>

    <BaseEmptyState v-else-if="!cart.count" icon="ph:shopping-cart-simple" :title="t('cart.empty')" :description="t('cart.emptyText')">
      <BaseButton to="/products" size="lg">{{ t('cart.startShopping') }}</BaseButton>
    </BaseEmptyState>

    <BaseEmptyState v-else-if="!cart.quote" icon="ph:wifi-slash" :title="t('cart.offline')">
      <BaseButton variant="secondary" @click="cart.sync()">{{ t('common.retry') }}</BaseButton>
    </BaseEmptyState>

    <div v-else class="cart__grid">
      <div class="cart__lines">
        <BaseAlert v-if="cart.failed" tone="warning">{{ t('cart.offline') }}</BaseAlert>
        <ul v-auto-animate>
          <li v-for="line in lines" :key="line.productId" class="line">
            <NuxtLink :to="`/product/${line.slug}`" class="line__image" tabindex="-1" aria-hidden="true">
              <BaseImage :src="line.image" alt="" :width="120" :height="120" ratio="1" fit="contain" />
            </NuxtLink>
            <div class="line__info">
              <NuxtLink :to="`/product/${line.slug}`" class="line__name">{{ line.name }}</NuxtLink>
              <p class="line__meta meta-list">
                <span v-if="line.size">{{ line.size }}</span>
                <span>{{ t('cart.each', { price: price(line.effectivePrice) }) }}</span>
              </p>
              <div class="line__foot">
                <div class="stepper" role="group" :aria-label="`${t('product.quantity')}: ${line.name}`">
                  <button
                    type="button"
                    :aria-label="line.quantity === 1 ? t('product.remove') : t('product.decrease')"
                    @click="cart.setQuantity(line.productId, line.quantity - 1)"
                  >
                    <Icon :name="line.quantity === 1 ? 'ph:trash-bold' : 'ph:minus-bold'" aria-hidden="true" />
                  </button>
                  <output aria-live="polite">{{ line.quantity }}</output>
                  <button
                    type="button"
                    :aria-label="t('product.increase')"
                    :disabled="line.quantity >= cart.maxOf(line.productId)"
                    @click="cart.setQuantity(line.productId, line.quantity + 1)"
                  >
                    <Icon name="ph:plus-bold" aria-hidden="true" />
                  </button>
                </div>
                <small v-if="line.quantity >= cart.maxOf(line.productId)" class="line__max">{{ t('cart.max') }}</small>
                <strong class="line__total">{{ price(line.lineTotal) }}</strong>
              </div>
            </div>
          </li>
        </ul>
        <NuxtLink to="/products" class="link"><Icon name="ph:arrow-left-bold" class="flip-rtl" aria-hidden="true" />{{ t('cart.keepShopping') }}</NuxtLink>
      </div>

      <form class="summary" novalidate @submit.prevent="submit">
        <h2 class="summary__title">{{ t('cart.summary') }}</h2>
        <dl class="summary__rows">
          <template v-if="savings > 0">
            <div><dt>{{ t('cart.subtotal') }}</dt><dd>{{ price(originalTotal) }}</dd></div>
            <div class="summary__save"><dt>{{ t('cart.savings') }}</dt><dd>{{ price(savings) }}</dd></div>
          </template>
          <div class="summary__total">
            <dt>{{ t('cart.total') }}<small>{{ t('cart.vat') }}</small></dt>
            <dd>{{ price(cart.total) }}</dd>
          </div>
        </dl>

        <BaseAlert v-if="!branch.acceptingOrders" tone="warning" :title="t('cart.closed')">{{ t('cart.closedText') }}</BaseAlert>
        <BaseAlert v-else-if="missing" tone="warning">
          {{ t('cart.minOrder', { amount: price(branch.minOrder), rest: price(missing) }) }}
        </BaseAlert>

        <PhoneField v-model="form.values.phone" :label="t('cart.phone')" :hint="t('cart.phoneHint')" :error="form.errors.phone" />
        <!-- Invisible to people; whatever fills it is a bot. -->
        <input v-model="form.values.contactNote" type="text" name="contactNote" class="summary__note" tabindex="-1" autocomplete="off" aria-hidden="true" />

        <BaseButton type="submit" size="lg" block icon="ph:storefront-fill" :loading="placing" :disabled="!canOrder || cart.failed">
          {{ placing ? t('cart.ordering') : t('cart.order') }}
        </BaseButton>
        <p class="summary__pay"><Icon name="ph:money-wavy" aria-hidden="true" />{{ t('cart.payAtBranch') }}</p>
        <div v-if="branch.address || branch.prepTime" class="summary__branch">
          <p v-if="branch.address"><Icon name="ph:map-pin-fill" aria-hidden="true" />{{ t('cart.pickupFrom') }}: {{ [branch.name, branch.address].filter(Boolean).join(' - ') }}</p>
          <p v-if="branch.prepTime"><Icon name="ph:timer-fill" aria-hidden="true" />{{ branch.prepTime }}</p>
        </div>
        <i18n-t keypath="cart.agree" tag="p" class="summary__terms">
          <template #terms><NuxtLink to="/terms" class="link">{{ t('nav.terms') }}</NuxtLink></template>
        </i18n-t>
      </form>
    </div>
  </div>
</template>

<style scoped>
.cart {
  padding-block-start: var(--space-6);
}
.cart__title {
  margin-block-end: var(--space-4);
  font-size: var(--text-4xl);
  font-weight: var(--weight-black);
}
.cart__title small {
  font-size: var(--text-base);
  font-weight: var(--weight-medium);
  color: var(--color-text-muted);
}
.cart__grid {
  display: grid;
  gap: var(--space-6);
  grid-template-columns: minmax(0, 1fr);
}
@media (min-width: 960px) {
  .cart__grid {
    grid-template-columns: minmax(0, 1fr) 24rem;
    align-items: start;
  }
  .summary {
    position: sticky;
    inset-block-start: calc(var(--header-height) + var(--space-6));
  }
}
.cart__lines {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.cart__skeleton {
  block-size: 7rem;
  border-radius: var(--radius-lg);
}
.cart__skeleton--tall {
  block-size: 22rem;
}
.line {
  display: flex;
  gap: var(--space-4);
  padding-block: var(--space-4);
  border-block-end: 1px solid var(--color-border);
}
.line:first-child {
  padding-block-start: 0;
}
.line__image {
  flex-shrink: 0;
  inline-size: clamp(5rem, 22vw, 7rem);
}
.line__image :deep(.img-frame) {
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
}
.line__info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-inline-size: 0;
}
.line__name {
  font-weight: var(--weight-bold);
  line-height: 1.35;
}
.line__name:hover {
  color: var(--color-link);
}
.line__meta {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}
.line__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
  margin-block-start: auto;
  padding-block-start: var(--space-2);
}
.line__total {
  margin-inline-start: auto;
  font-size: var(--text-lg);
  font-weight: var(--weight-black);
  white-space: nowrap;
}
.line__max {
  color: var(--color-warning);
}
.stepper {
  display: inline-flex;
  align-items: center;
  block-size: 2.75rem;
  border-radius: var(--radius-full);
  border: 2px solid var(--color-border-strong);
}
.stepper button {
  display: grid;
  place-items: center;
  inline-size: 2.6rem;
  block-size: 100%;
}
.stepper button:disabled {
  opacity: 0.3;
}
.stepper output {
  min-inline-size: 1.6rem;
  text-align: center;
  font-weight: var(--weight-black);
}

.summary {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  border-radius: var(--radius-xl);
  background: var(--cream);
}
.summary__title {
  font-size: var(--text-xl);
}
.summary__rows {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.summary__rows div {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
}
.summary__save {
  color: var(--color-sale);
  font-weight: var(--weight-bold);
}
.summary__total {
  align-items: center;
  padding-block-start: var(--space-3);
  border-block-start: 2px dashed var(--yellow);
}
.summary__total dt {
  display: flex;
  flex-direction: column;
  font-weight: var(--weight-bold);
}
.summary__total small {
  font-size: var(--text-xs);
  font-weight: var(--weight-regular);
  color: var(--color-text-muted);
}
.summary__total dd {
  padding: 0.2rem 0.9rem;
  border-radius: var(--radius-md);
  background: var(--yellow);
  font-size: var(--text-2xl);
  font-weight: var(--weight-black);
  white-space: nowrap;
}
.summary__note {
  position: absolute;
  inset-inline-start: -9999px;
  inline-size: 1px;
  block-size: 1px;
  opacity: 0;
}
.summary__pay,
.summary__branch p {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
}
.summary__pay {
  justify-content: center;
  font-weight: var(--weight-bold);
}
.summary__pay > :first-child,
.summary__branch p > :first-child {
  flex-shrink: 0;
  font-size: 1.25rem;
  color: var(--amber);
}
.summary__branch {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-block-start: var(--space-3);
  border-block-start: 1px solid var(--cream-deep);
}
.summary__terms {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  text-align: center;
}
.summary__terms .link {
  font-size: inherit;
}
</style>
