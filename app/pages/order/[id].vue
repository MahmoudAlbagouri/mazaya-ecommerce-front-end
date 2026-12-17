<script setup lang="ts">
import { ApiError } from '~/types/api';
import type { OrderLink, OrderView } from '~/types/models';

const POLL_MS = 30_000;

const route = useRoute();
const { t } = useI18n();
const shop = useShopService();
const toast = useToast();

const order = ref<OrderView | null>(null);
const link = ref<OrderLink | null>(null);
const state = ref<'loading' | 'ready' | 'missing' | 'failed'>('loading');
const fresh = computed(() => route.query.new === '1' && !!order.value && order.value.status === 'new');
const message = ref('');
let timer: ReturnType<typeof setInterval> | undefined;

usePageSeo(() => ({ title: order.value ? t('order.title', { number: order.value.number }) : t('nav.track'), noindex: true }));

/** The private link: remembered by this browser, or carried after the # of a shared one. */
function findLink(): OrderLink | null {
  const orderId = String(route.params.id);
  const token = decodeURIComponent(route.hash.slice(1));
  if (token) return { orderId, token };
  return ordersStorage.read().find((o) => o.orderId === orderId) ?? null;
}

async function load() {
  link.value = findLink();
  if (!link.value) {
    state.value = 'missing';
    return;
  }
  try {
    order.value = await shop.track(link.value);
    state.value = 'ready';
    rememberOrder({ ...link.value, number: order.value.number, at: order.value.createdAt });
    // Once remembered, the token leaves the address bar (screenshots, shoulder surfing).
    if (route.hash) await navigateTo({ path: route.path, query: route.query }, { replace: true });
  } catch (error) {
    if (order.value) return;
    const gone = error instanceof ApiError && [400, 403, 404].includes(error.status);
    if (gone) forgetOrder(link.value.orderId);
    message.value = toast.errorMessage(error);
    state.value = gone ? 'missing' : 'failed';
  }
}

onMounted(() => {
  void load();
  timer = setInterval(() => {
    if (!document.hidden && order.value && isOpenOrder(order.value.status)) void load();
  }, POLL_MS);
});
onBeforeUnmount(() => clearInterval(timer));
// The private link pasted while this page is already open: only the hash changes.
watch(
  () => route.hash,
  (hash) => {
    if (hash && !order.value) void load();
  },
);
</script>

<template>
  <div class="container order">
    <div v-if="state === 'loading'" class="skeleton order__skeleton" aria-hidden="true" />
    <OrderTicket v-else-if="order" :order="order" :link="link" :fresh="fresh" @updated="order = $event" />
    <BaseEmptyState v-else-if="state === 'missing'" icon="ph:receipt-x" :title="message || t('order.notFound')" :description="t('order.notFoundText')">
      <BaseButton to="/track">{{ t('track.submit') }}</BaseButton>
    </BaseEmptyState>
    <BaseEmptyState v-else icon="ph:wifi-slash" :title="t('order.error')" :description="message">
      <BaseButton variant="secondary" @click="(state = 'loading'), load()">{{ t('common.retry') }}</BaseButton>
    </BaseEmptyState>
  </div>
</template>

<style scoped>
.order {
  padding-block-start: var(--space-8);
}
.order__skeleton {
  max-inline-size: 34rem;
  block-size: 36rem;
  margin-inline: auto;
  border-radius: var(--radius-xl);
}
</style>
