<script setup lang="ts">
const admin = useAdminService();
const { price, number, relative } = useLocalized();
const { version } = useOrdersPulse();

const { data: stats, status, refresh } = await useAsyncData('admin-stats', () => admin.stats(), { server: false, lazy: true });
const { data: settings } = await useAsyncData('admin-settings-check', () => admin.settings.get(), { server: false, lazy: true });
watch(version, () => refresh());

/** What customers would look for and not find. */
const todo = computed(() => {
  const s = settings.value;
  if (!s) return [];
  return [
    !s.addressAr && 'عنوان الفرع',
    !s.mapUrl && 'رابط الخريطة',
    !s.hoursAr && 'أوقات العمل',
    !s.phone && !s.whatsapp && 'رقم الهاتف أو الواتساب',
  ].filter((item): item is string => !!item);
});

useHead({ title: 'الرئيسية' });
</script>

<template>
  <AdminPage title="الرئيسية">
    <BaseAlert v-if="todo.length" tone="warning" title="أكمل بيانات الفرع ليعرف العميل من أين يستلم">
      ناقص: {{ todo.join('، ') }}.
      <template #action><BaseButton to="/admin/settings" size="sm" variant="secondary">إكمال البيانات</BaseButton></template>
    </BaseAlert>
    <BaseAlert v-if="settings && !settings.acceptingOrders" tone="danger" title="استقبال الطلبات متوقف">
      العملاء يتصفحون المنتجات ولا يستطيعون الطلب.
      <template #action><BaseButton to="/admin/settings" size="sm" variant="secondary">الإعدادات</BaseButton></template>
    </BaseAlert>

    <div v-if="!stats && status !== 'error'" class="tiles" aria-hidden="true">
      <div v-for="n in 4" :key="n" class="skeleton tiles__skeleton" />
    </div>
    <BaseEmptyState v-else-if="!stats" icon="ph:wifi-slash" title="تعذّر تحميل البيانات">
      <BaseButton variant="secondary" @click="refresh()">حاول مرة ثانية</BaseButton>
    </BaseEmptyState>

    <template v-else>
      <div class="tiles">
        <StatTile label="طلبات جديدة" :value="number(stats.pulse.new)" icon="ph:bell-ringing-fill" to="/admin/orders?status=new" />
        <StatTile label="قيد التجهيز" :value="number(stats.pulse.preparing)" icon="ph:package-fill" to="/admin/orders?status=preparing" />
        <StatTile label="جاهزة للاستلام" :value="number(stats.pulse.ready)" icon="ph:storefront-fill" to="/admin/orders?status=ready" />
        <StatTile label="مبيعات اليوم" :value="price(stats.today.revenue)" icon="ph:coins-fill" :hint="`${number(stats.today.orders)} طلب`" />
      </div>

      <div class="card card-pad"><RevenueChart :data="stats.days" /></div>

      <div class="cols">
        <section class="card card-pad">
          <header class="section-head">
            <h2>آخر الطلبات</h2>
            <NuxtLink to="/admin/orders" class="link">كل الطلبات</NuxtLink>
          </header>
          <BaseEmptyState v-if="!stats.recentOrders.length" compact icon="ph:receipt" title="لا توجد طلبات بعد" />
          <ul v-else class="list">
            <li v-for="order in stats.recentOrders" :key="order.id">
              <NuxtLink :to="`/admin/orders?q=${order.number}&status=all`" class="list__row">
                <bdi class="list__number">{{ order.number }}</bdi>
                <small>{{ relative(order.createdAt) }}</small>
                <BaseBadge :tone="ORDER_STATUS_META[order.status].tone">{{ ORDER_STATUS_META[order.status].label }}</BaseBadge>
                <strong>{{ price(order.total) }}</strong>
              </NuxtLink>
            </li>
          </ul>
        </section>

        <section class="card card-pad">
          <header class="section-head">
            <h2>كميات قاربت على النفاد</h2>
            <NuxtLink to="/admin/products?stock=low" class="link">عرض ({{ number(stats.lowStock.total) }})</NuxtLink>
          </header>
          <BaseEmptyState v-if="!stats.lowStock.items.length" compact icon="ph:check-circle" title="كل المنتجات متوفرة" />
          <ul v-else class="list">
            <li v-for="product in stats.lowStock.items" :key="product.id">
              <NuxtLink :to="`/admin/products/${product.id}`" class="list__row">
                <span class="list__name line-clamp-1">{{ product.name }}</span>
                <BaseBadge :tone="product.stock ? 'warning' : 'danger'">{{ product.stock ? `باقي ${product.stock}` : 'نفد' }}</BaseBadge>
              </NuxtLink>
            </li>
          </ul>
        </section>
      </div>
    </template>
  </AdminPage>
</template>

<style scoped>
.tiles {
  display: grid;
  gap: var(--space-3);
  grid-template-columns: repeat(auto-fit, minmax(min(13rem, 46%), 1fr));
}
.tiles__skeleton {
  block-size: 6rem;
  border-radius: var(--radius-lg);
}
.cols {
  display: grid;
  gap: var(--space-5);
  grid-template-columns: repeat(auto-fit, minmax(min(22rem, 100%), 1fr));
  align-items: start;
}
.cols h2 {
  font-size: var(--text-lg);
}
.list__row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-block-size: 3rem;
  border-block-end: 1px solid var(--color-border);
  font-size: var(--text-sm);
}
.list__row:hover {
  background: var(--cream);
}
.list__number {
  font-weight: var(--weight-black);
  letter-spacing: 0.03em;
}
.list__row small {
  color: var(--color-text-muted);
}
.list__row strong,
.list__name + * {
  margin-inline-start: auto;
}
.list__row strong {
  white-space: nowrap;
}
</style>
