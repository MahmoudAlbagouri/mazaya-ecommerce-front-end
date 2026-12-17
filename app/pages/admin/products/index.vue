<script setup lang="ts">
import type { Product, ProductQuery } from '~/types/models';

const admin = useAdminService();
const toast = useToast();
const { confirm } = useConfirm();
const { price, number } = useLocalized();
const { page, filter, search, searchTerm, keepPageInRange } = useAdminListQuery();
const categoryId = filter('category');
const stock = filter<'' | 'low' | 'out'>('stock');
const categories = useCategoryOptions();

const { data, status, refresh } = await useAsyncData(
  'admin-products',
  () => {
    const query: ProductQuery = {
      page: page.value,
      limit: 20,
      searchTerm: searchTerm.value || undefined,
      categoryId: categoryId.value || undefined,
      stock: stock.value || undefined,
    };
    return admin.products.search(query);
  },
  { server: false, lazy: true, watch: [page, searchTerm, categoryId, stock] },
);
keepPageInRange(() => data.value?.meta.totalPages);

const columns = [
  { key: 'product', label: 'المنتج' },
  { key: 'category', label: 'القسم', hideMobile: true },
  { key: 'price', label: 'السعر' },
  { key: 'stock', label: 'الكمية', width: '9rem' },
  { key: 'active', label: 'ظاهر' },
  { key: 'actions', label: '', align: 'end' as const },
];

async function quickEdit(product: Product, patch: { stock?: number; isActive?: boolean }) {
  const before = { stock: product.stock, isActive: product.isActive };
  Object.assign(product, patch);
  try {
    await admin.products.quickEdit(product.id, patch);
    toast.success('تم الحفظ');
  } catch (error) {
    Object.assign(product, before);
    toast.fromError(error);
  }
}

function setStock(product: Product, event: Event) {
  const input = event.target as HTMLInputElement;
  const value = Math.round(Number(toLatinDigits(input.value)));
  if (!Number.isFinite(value) || value < 0 || input.value.trim() === '') {
    input.value = String(product.stock);
    return;
  }
  input.value = String(value);
  if (value !== product.stock) void quickEdit(product, { stock: value });
}

async function remove(product: Product) {
  const ok = await confirm({
    title: `حذف «${product.name}»؟`,
    message: 'الطلبات السابقة تحتفظ ببياناتها. إذا كان سيرجع لاحقًا فالأفضل إخفاؤه.',
    confirmText: 'حذف',
    cancelText: 'رجوع',
    tone: 'danger',
  });
  if (!ok) return;
  try {
    await admin.products.remove(product.id);
    toast.success('تم الحذف');
    await refresh();
  } catch (error) {
    toast.fromError(error);
  }
}

useHead({ title: 'المنتجات' });
</script>

<template>
  <AdminPage title="المنتجات" :description="data ? `${number(data.meta.totalItems)} منتج` : undefined">
    <template #actions>
      <BaseButton to="/admin/products/new" icon="ph:plus-bold">منتج جديد</BaseButton>
    </template>

    <div class="filters">
      <BaseInput v-model="search" icon="ph:magnifying-glass" placeholder="الاسم أو الباركود" />
      <BaseSelect v-model="categoryId" :options="[{ value: '', label: 'كل الأقسام' }, ...categories]" />
      <BaseSelect v-model="stock" :options="[{ value: '', label: 'كل الكميات' }, { value: 'low', label: 'قاربت على النفاد' }, { value: 'out', label: 'نفدت' }]" />
    </div>

    <DataTable :columns="columns" :rows="data?.data ?? []" :loading="status === 'pending' || status === 'idle'" empty-title="لا توجد منتجات" empty-icon="ph:package">
      <template #cell-product="{ row }">
        <NuxtLink :to="`/admin/products/${row.id}`" class="cell">
          <BaseImage :src="row.mainImage" alt="" :width="56" :height="56" ratio="1" fit="contain" class="cell__image" />
          <span><strong>{{ row.name }}</strong><small>{{ row.size }}</small></span>
        </NuxtLink>
      </template>
      <template #cell-category="{ row }">{{ row.category?.name ?? 'بدون قسم' }}</template>
      <template #cell-price="{ row }">
        <span class="cell__price" :class="{ 'is-sale': displayPrice(row).compareAt }">{{ price(displayPrice(row).price) }}</span>
        <s v-if="displayPrice(row).compareAt" class="cell__old">{{ price(displayPrice(row).compareAt) }}</s>
      </template>
      <template #cell-stock="{ row }">
        <input
          :value="row.stock"
          inputmode="numeric"
          class="cell__stock"
          :class="{ 'is-low': row.stock <= 5 }"
          :aria-label="`كمية ${row.name}`"
          @change="setStock(row, $event)"
          @keydown.enter="($event.target as HTMLInputElement).blur()"
        />
      </template>
      <template #cell-active="{ row }">
        <BaseCheckbox switch :model-value="row.isActive" :aria-label="`إظهار ${row.name}`" @update:model-value="quickEdit(row, { isActive: $event })" />
      </template>
      <template #cell-actions="{ row }">
        <div class="cell__actions">
          <BaseButton :to="`/admin/products/${row.id}`" variant="ghost" size="sm" icon="ph:pencil-simple" icon-only label="تعديل" />
          <BaseButton variant="ghost" size="sm" icon="ph:trash" icon-only label="حذف" @click="remove(row)" />
        </div>
      </template>
    </DataTable>
    <BasePagination v-if="data" v-model:page="page" :total-pages="data.meta.totalPages" />
  </AdminPage>
</template>

<style scoped>
.filters {
  display: grid;
  gap: var(--space-3);
  grid-template-columns: repeat(auto-fit, minmax(min(13rem, 100%), 1fr));
}
.cell {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  text-align: start;
}
.cell__image {
  flex-shrink: 0;
  inline-size: 3.25rem;
  border-radius: var(--radius-sm);
}
.cell strong {
  display: block;
  font-weight: var(--weight-bold);
  line-height: 1.35;
}
.cell small {
  color: var(--color-text-muted);
}
.cell__price {
  font-weight: var(--weight-bold);
  white-space: nowrap;
}
.cell__price.is-sale {
  color: var(--color-sale);
}
.cell__old {
  display: block;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  white-space: nowrap;
}
.cell__stock {
  inline-size: 5rem;
  min-block-size: 2.5rem;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  background: #fff;
  text-align: center;
  font-weight: var(--weight-bold);
}
.cell__stock.is-low {
  border-color: var(--color-warning);
  background: var(--color-warning-soft);
}
.cell__actions {
  display: inline-flex;
}
</style>
