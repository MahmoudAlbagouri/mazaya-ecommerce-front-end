<script setup lang="ts">
import type { Product } from '~/types/models';

/**
 * A button that turns into a stepper once the product is in the cart, so the
 * whole shopping happens on the shelf. `round` sits on product cards.
 */
const props = withDefaults(defineProps<{ product: Product; variant?: 'round' | 'wide' }>(), { variant: 'round' });

const { t } = useI18n();
const cart = useCartStore();
const toast = useToast();

// Keep the store's idea of price and stock as fresh as this page's.
watch(() => props.product, (product) => cart.learn(product), { immediate: import.meta.client });

const quantity = computed(() => (cart.ready ? cart.quantityOf(props.product.id) : 0));
const max = computed(() => cart.maxOf(props.product.id, props.product.stock));
const soldOut = computed(() => props.product.stock <= 0);

function add() {
  if (cart.add(props.product)) return;
  toast.info(max.value >= MAX_PER_LINE ? t('product.maxPerOrder', { n: MAX_PER_LINE }) : t('product.maxReached'));
}
const decrease = () => cart.setQuantity(props.product.id, quantity.value - 1);
</script>

<template>
  <div class="add" :class="[`add--${variant}`, { 'add--open': quantity }]">
    <p v-if="soldOut && !quantity" class="add__sold-out">{{ t('product.soldOut') }}</p>

    <button v-else-if="!quantity" type="button" class="add__btn" :aria-label="t('product.addOne', { name: product.name })" @click="add">
      <Icon name="ph:plus-bold" aria-hidden="true" />
      <span v-if="variant === 'wide'">{{ t('product.add') }}</span>
    </button>

    <div v-else class="add__stepper" role="group" :aria-label="t('product.quantity')">
      <button type="button" :aria-label="quantity === 1 ? t('product.remove') : t('product.decrease')" @click="decrease">
        <Icon :name="quantity === 1 ? 'ph:trash-bold' : 'ph:minus-bold'" aria-hidden="true" />
      </button>
      <output :key="quantity" class="add__count animate-pop" aria-live="polite">{{ quantity }}</output>
      <button type="button" :aria-label="t('product.increase')" :aria-disabled="quantity >= max || undefined" @click="add">
        <Icon name="ph:plus-bold" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.add__btn,
.add__stepper button {
  display: grid;
  place-items: center;
  -webkit-tap-highlight-color: transparent;
}
.add__btn {
  inline-size: 2.75rem;
  block-size: 2.75rem;
  border-radius: 50%;
  background: var(--yellow);
  color: var(--navy);
  font-size: 1.2rem;
  transition:
    background-color var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}
.add__btn:hover {
  background: var(--lemon);
}
.add__btn:active {
  transform: scale(0.92);
}
.add__stepper {
  display: inline-flex;
  align-items: center;
  block-size: 2.75rem;
  border-radius: var(--radius-full);
  background: var(--navy);
  color: #fff;
}
.add__stepper button {
  inline-size: 2.4rem;
  block-size: 100%;
  font-size: 1rem;
  border-radius: var(--radius-full);
}
.add__stepper button:hover {
  color: var(--yellow);
}
.add__stepper button[aria-disabled] {
  opacity: 0.45;
}
.add__stepper :focus-visible {
  outline-offset: -3px;
  outline-color: var(--yellow);
}
.add__count {
  min-inline-size: 1.4rem;
  text-align: center;
  font-weight: var(--weight-black);
  color: var(--yellow);
}
.add__sold-out {
  padding: 0.3rem 0.6rem;
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  color: var(--color-danger);
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
  white-space: nowrap;
}

.add--wide .add__btn {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--space-2);
  inline-size: 100%;
  block-size: 3.25rem;
  border-radius: var(--radius-md);
  font-size: var(--text-lg);
  font-weight: var(--weight-bold);
}
.add--wide .add__stepper {
  display: flex;
  justify-content: space-between;
  block-size: 3.25rem;
  border-radius: var(--radius-md);
}
.add--wide .add__stepper button {
  inline-size: 3.5rem;
  font-size: 1.2rem;
  border-radius: var(--radius-md);
}
.add--wide .add__count {
  font-size: var(--text-xl);
}
.add--wide .add__sold-out {
  padding: var(--space-3);
  text-align: center;
  font-size: var(--text-base);
}
</style>
