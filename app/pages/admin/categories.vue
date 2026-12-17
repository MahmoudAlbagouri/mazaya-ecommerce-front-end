<script setup lang="ts">
import type { AdminCategory } from '~/types/models';

const admin = useAdminService();
const { items, loading, modalOpen, editing, form, openCreate, openEdit, submit, remove } = useAdminCrud({
  key: 'admin-categories',
  list: () => admin.categories.list(),
  toForm: (category: AdminCategory | null) => ({
    text: fromTranslations(category?.translations, (tr) => ({ name: tr?.name ?? '', description: tr?.description ?? '' })),
    parentId: category?.parentId ?? '',
    image: category?.image ?? (null as string | null),
    order: category?.order ?? (0 as number | null),
    isActive: category?.isActive ?? true,
    showInHome: category?.showInHome ?? true,
  }),
  rules: {
    text: [(value) => !!(value as { ar: { name: string } }).ar.name.trim() || 'اسم القسم بالعربي مطلوب'],
  },
  save: (values, category) => {
    const body = {
      translations: toTranslations(values.text),
      parentId: values.parentId || null,
      image: values.image,
      order: values.order ?? 0,
      isActive: values.isActive,
      showInHome: values.showInHome,
    };
    return category ? admin.categories.update(category.id, body) : admin.categories.create(body);
  },
  remove: (category) => admin.categories.remove(category.id),
  describe: (category) => arabicName(category),
});

/** Each main category followed by its sub-categories. */
const rows = computed(() =>
  items.value
    .filter((c) => !c.parentId)
    .flatMap((parent) => [parent, ...items.value.filter((c) => c.parentId === parent.id)]),
);
const hasChildren = (category: AdminCategory | null) => !!category && items.value.some((c) => c.parentId === category.id);
const parents = computed(() => [
  { value: '', label: 'قسم رئيسي' },
  ...items.value.filter((c) => !c.parentId && c.id !== editing.value?.id).map((c) => ({ value: c.id, label: `داخل: ${arabicName(c)}` })),
]);

const columns = [
  { key: 'name', label: 'القسم' },
  { key: 'order', label: 'الترتيب', align: 'center' as const },
  { key: 'home', label: 'صف في الرئيسية', align: 'center' as const },
  { key: 'active', label: 'الحالة', align: 'center' as const },
  { key: 'actions', label: '', align: 'end' as const },
];

useHead({ title: 'الأقسام' });
</script>

<template>
  <AdminPage title="الأقسام" description="حذف القسم لا يحذف منتجاته.">
    <template #actions><BaseButton icon="ph:plus-bold" @click="openCreate">قسم جديد</BaseButton></template>

    <DataTable :columns="columns" :rows="rows" :loading="loading" empty-title="لا توجد أقسام بعد">
      <template #cell-name="{ row }">
        <span class="name" :class="{ 'name--child': row.parentId }">
          <BaseImage :src="row.image" alt="" :width="48" :height="48" ratio="1" fit="contain" class="name__image" />{{ arabicName(row) }}
        </span>
      </template>
      <template #cell-order="{ row }">{{ row.order }}</template>
      <template #cell-home="{ row }">{{ row.parentId ? '' : row.showInHome ? 'نعم' : 'لا' }}</template>
      <template #cell-active="{ row }"><BaseBadge :tone="row.isActive ? 'success' : 'neutral'">{{ row.isActive ? 'ظاهر' : 'مخفي' }}</BaseBadge></template>
      <template #cell-actions="{ row }">
        <BaseButton variant="ghost" size="sm" icon="ph:pencil-simple" icon-only label="تعديل" @click="openEdit(row)" />
        <BaseButton variant="ghost" size="sm" icon="ph:trash" icon-only label="حذف" @click="remove(row)" />
      </template>
    </DataTable>

    <BaseModal v-model="modalOpen" :title="editing ? 'تعديل قسم' : 'قسم جديد'" persistent>
      <form id="category-form" class="form" novalidate @submit.prevent="submit">
        <BaseAlert v-if="form.formError.value" tone="danger">{{ form.formError.value }}</BaseAlert>
        <TranslationTabs v-slot="{ lang }" :errors="{ ar: !!form.errors.text }">
          <BaseInput v-model="form.values.text[lang].name" label="اسم القسم" :required="lang === 'ar'" :error="lang === 'ar' ? form.errors.text : undefined" :maxlength="150" />
          <BaseTextarea v-model="form.values.text[lang].description" label="وصف (اختياري)" :rows="2" :maxlength="2000" />
        </TranslationTabs>
        <BaseSelect v-model="form.values.parentId" label="المستوى" :options="parents" :disabled="hasChildren(editing)" :hint="hasChildren(editing) ? 'تحته أقسام فرعية، فيبقى رئيسيًا.' : undefined" />
        <ImageUploader v-model="form.values.image" folder="categories" label="الصورة" hint="مربعة بخلفية بيضاء." />
        <BaseInput v-model="form.values.order" type="number" label="الترتيب" min="0" step="1" hint="الأصغر يظهر أولًا." />
        <BaseCheckbox v-model="form.values.isActive" switch label="ظاهر في المتجر" />
        <BaseCheckbox v-if="!form.values.parentId" v-model="form.values.showInHome" switch label="صف منتجات في الصفحة الرئيسية" />
      </form>
      <template #footer>
        <BaseButton variant="outline" @click="modalOpen = false">إلغاء</BaseButton>
        <BaseButton type="submit" form="category-form" :loading="form.submitting.value">حفظ</BaseButton>
      </template>
    </BaseModal>
  </AdminPage>
</template>

<style scoped>
.name {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  font-weight: var(--weight-bold);
}
.name--child {
  margin-inline-start: var(--space-8);
  font-weight: var(--weight-regular);
}
.name__image {
  flex-shrink: 0;
  inline-size: 2.75rem;
  border-radius: var(--radius-sm);
}
.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
</style>
