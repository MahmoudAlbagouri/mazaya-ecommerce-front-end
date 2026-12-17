<script setup lang="ts">
import type { AdminOrder, OrderStatus } from '~/types/models';

const PAGE_SIZE = 12;
type Tab = 'open' | OrderStatus | 'all';

const admin = useAdminService();
const { pulse, version, check } = useOrdersPulse();
const { page, filter, search, searchTerm, keepPageInRange } = useAdminListQuery();
const status = filter<Tab>('status', 'open');

const tabs = computed(() => [
  { key: 'open' as Tab, label: 'المفتوحة', count: pulse.value ? pulse.value.new + pulse.value.preparing + pulse.value.ready : undefined },
  { key: 'new' as Tab, label: 'جديد', count: pulse.value?.new },
  { key: 'preparing' as Tab, label: 'تجهيز', count: pulse.value?.preparing },
  { key: 'ready' as Tab, label: 'جاهز', count: pulse.value?.ready },
  { key: 'completed' as Tab, label: 'تم الاستلام' },
  { key: 'cancelled' as Tab, label: 'ملغي' },
  { key: 'all' as Tab, label: 'الكل' },
]);

const { data, status: loadState, error, refresh } = await useAsyncData(
  'admin-orders',
  () =>
    admin.orders.list({
      page: page.value,
      limit: PAGE_SIZE,
      status: status.value === 'all' ? undefined : status.value,
      search: searchTerm.value || undefined,
    }),
  { server: false, lazy: true, watch: [page, status, searchTerm] },
);
const { data: settings } = await useAsyncData('admin-orders-settings', () => admin.settings.get(), { server: false, lazy: true });
keepPageInRange(() => data.value?.meta.totalPages);
// A new order, or a colleague moved one.
watch(version, () => refresh());

function replace(order: AdminOrder) {
  if (data.value) data.value = { ...data.value, data: data.value.data.map((o) => (o.id === order.id ? order : o)) };
  void check();
}

const printing = ref<AdminOrder | null>(null);
async function print(order: AdminOrder) {
  printing.value = order;
  await nextTick();
  window.print();
}

useHead({ title: 'الطلبات' });
</script>

<template>
  <AdminPage title="الطلبات" description="تتحدث تلقائيًا، وتسمع تنبيهًا عند وصول طلب جديد.">
    <div class="bar">
      <BaseTabs v-model="status" :tabs="tabs" />
      <BaseInput v-model="search" icon="ph:magnifying-glass" placeholder="رقم الطلب أو الجوال" inputmode="numeric" class="bar__search" />
    </div>

    <div v-if="!data && loadState !== 'error'" class="grid" aria-hidden="true"><div v-for="n in 4" :key="n" class="skeleton grid__skeleton" /></div>
    <BaseEmptyState v-else-if="error || !data" icon="ph:wifi-slash" title="تعذّر تحميل الطلبات">
      <BaseButton variant="secondary" @click="refresh()">حاول مرة ثانية</BaseButton>
    </BaseEmptyState>
    <BaseEmptyState
      v-else-if="!data.data.length"
      icon="ph:receipt"
      :title="searchTerm ? 'لا يوجد طلب بهذا الرقم' : 'لا توجد طلبات هنا'"
      :description="status === 'open' && !searchTerm ? 'أول ما يصل طلب يظهر هنا مباشرة.' : undefined"
    />
    <template v-else>
      <div class="grid" :class="{ 'is-stale': loadState === 'pending' }">
        <OrderCard v-for="order in data.data" :key="order.id" :order="order" :settings="settings ?? null" @updated="replace" @print="print" />
      </div>
      <BasePagination v-model:page="page" :total-pages="data.meta.totalPages" />
    </template>

    <OrderSlip v-if="printing" :order="printing" />
  </AdminPage>
</template>

<style scoped>
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}
.bar__search {
  inline-size: min(18rem, 100%);
}
.grid {
  display: grid;
  gap: var(--space-4);
  grid-template-columns: repeat(auto-fill, minmax(min(24rem, 100%), 1fr));
}
.grid__skeleton {
  block-size: 16rem;
  border-radius: var(--radius-lg);
}
.is-stale {
  opacity: 0.6;
}
</style>
