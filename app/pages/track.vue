<script setup lang="ts">
import type { OrderView, RememberedOrder } from '~/types/models';

const { t } = useI18n();
const { relative } = useLocalized();
const shop = useShopService();
const v = useValidators();

const mine = ref<RememberedOrder[]>([]);
const found = ref<OrderView | null>(null);

const form = useForm(() => ({ number: '', phone: '' }), {
  number: [v.required(), v.orderNumber()],
  phone: [v.required(), v.saudiMobile()],
});
const submit = form.handleSubmit(async ({ number, phone }) => {
  found.value = await shop.lookup(toLatinDigits(number).replace(/\D/g, ''), normalizeSaudiMobile(phone) ?? phone);
});

onMounted(() => {
  mine.value = ordersStorage.read();
  form.values.phone = phoneStorage.read();
});

usePageSeo(() => ({ title: t('track.title'), noindex: true }));
</script>

<template>
  <div class="container track">
    <template v-if="found">
      <OrderTicket :order="found" />
      <BaseButton variant="link" class="track__again" @click="found = null">{{ t('track.again') }}</BaseButton>
    </template>

    <template v-else>
      <h1 class="track__title">{{ t('track.title') }}</h1>

      <section v-if="mine.length" class="track__mine">
        <h2>{{ t('track.onDevice') }}</h2>
        <ul>
          <li v-for="order in mine" :key="order.orderId">
            <NuxtLink :to="`/order/${order.orderId}`" class="track__order">
              <Icon name="ph:receipt-fill" aria-hidden="true" />
              <bdi>{{ order.number }}</bdi>
              <small v-if="order.at">{{ relative(order.at) }}</small>
              <span class="link">{{ t('track.open') }}<Icon name="ph:arrow-right-bold" class="flip-rtl" aria-hidden="true" /></span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <form class="track__form" novalidate @submit.prevent="submit">
        <p>{{ t('track.intro') }}</p>
        <BaseInput
          v-model="form.values.number"
          :label="t('track.number')"
          :placeholder="t('track.numberPlaceholder')"
          :error="form.errors.number"
          inputmode="numeric"
          autocomplete="off"
          dir="ltr"
          :maxlength="14"
        />
        <PhoneField v-model="form.values.phone" :label="t('cart.phone')" :error="form.errors.phone" />
        <BaseAlert v-if="form.formError.value" tone="danger">{{ form.formError.value }}</BaseAlert>
        <BaseButton type="submit" size="lg" block :loading="form.submitting.value">{{ t('track.submit') }}</BaseButton>
      </form>
    </template>
  </div>
</template>

<style scoped>
.track {
  max-inline-size: 34rem;
  padding-block-start: var(--space-8);
}
.track__title {
  margin-block-end: var(--space-4);
  font-size: var(--text-4xl);
  font-weight: var(--weight-black);
}
.track__mine {
  margin-block-end: var(--space-6);
}
.track__mine h2 {
  margin-block-end: var(--space-2);
  font-size: var(--text-lg);
}
.track__order {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-block-size: 3.5rem;
  padding-inline: var(--space-4);
  margin-block-end: var(--space-2);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
}
.track__order:hover {
  border-color: var(--yellow);
}
.track__order > :first-child {
  font-size: 1.5rem;
  color: var(--amber);
}
.track__order bdi {
  font-size: var(--text-lg);
  font-weight: var(--weight-black);
  letter-spacing: 0.04em;
}
.track__order small {
  color: var(--color-text-muted);
}
.track__order .link {
  margin-inline-start: auto;
}
.track__form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  border-radius: var(--radius-xl);
  background: var(--cream);
}
.track__again {
  display: flex;
  margin: var(--space-5) auto 0;
}
</style>
