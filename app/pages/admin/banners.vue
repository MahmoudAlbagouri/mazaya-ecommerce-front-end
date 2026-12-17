<script setup lang="ts">
import type { Banner } from '~/types/models';

const admin = useAdminService();
const v = useValidators();
const { items, loading, modalOpen, editing, form, openCreate, openEdit, submit, remove } = useAdminCrud({
  key: 'admin-banners',
  list: () => admin.banners.list(),
  toForm: (banner: Banner | null) => ({
    image: banner?.image ?? (null as string | null),
    mobileImage: banner?.mobileImage ?? (null as string | null),
    titleAr: banner?.titleAr ?? '',
    titleEn: banner?.titleEn ?? '',
    link: banner?.link ?? '',
    order: banner?.order ?? (0 as number | null),
    isActive: banner?.isActive ?? true,
  }),
  rules: {
    image: [v.required('أضف صورة البانر')],
    titleAr: [v.required('اكتب وصفًا قصيرًا للصورة')],
    link: [(value) => !value || /^(\/(?!\/)|https?:\/\/)\S*$/.test(String(value)) || 'يبدأ بـ / لصفحة في المتجر أو https://'],
  },
  save: (values, banner) => {
    const body = { ...values, titleEn: values.titleEn || null, link: values.link || null, order: values.order ?? 0 };
    return banner ? admin.banners.update(banner.id, body) : admin.banners.create(body);
  },
  remove: (banner) => admin.banners.remove(banner.id),
  describe: (banner) => banner.titleAr,
});

const columns = [
  { key: 'banner', label: 'البانر' },
  { key: 'link', label: 'الرابط', hideMobile: true },
  { key: 'order', label: 'الترتيب', align: 'center' as const },
  { key: 'active', label: 'الحالة', align: 'center' as const },
  { key: 'actions', label: '', align: 'end' as const },
];

useHead({ title: 'البانرات' });
</script>

<template>
  <AdminPage title="البانرات" description="صور عريضة في الصفحة الرئيسية. بدونها تظهر الرئيسية كاملة عادي.">
    <template #actions><BaseButton icon="ph:plus-bold" @click="openCreate">بانر جديد</BaseButton></template>

    <DataTable :columns="columns" :rows="items" :loading="loading" empty-title="لا توجد بانرات" empty-icon="ph:image">
      <template #cell-banner="{ row }">
        <span class="banner"><BaseImage :src="row.image" alt="" :width="160" :height="60" ratio="16/6" class="banner__image" />{{ row.titleAr }}</span>
      </template>
      <template #cell-link="{ row }"><bdi>{{ row.link ?? '' }}</bdi></template>
      <template #cell-order="{ row }">{{ row.order }}</template>
      <template #cell-active="{ row }"><BaseBadge :tone="row.isActive ? 'success' : 'neutral'">{{ row.isActive ? 'ظاهر' : 'مخفي' }}</BaseBadge></template>
      <template #cell-actions="{ row }">
        <BaseButton variant="ghost" size="sm" icon="ph:pencil-simple" icon-only label="تعديل" @click="openEdit(row)" />
        <BaseButton variant="ghost" size="sm" icon="ph:trash" icon-only label="حذف" @click="remove(row)" />
      </template>
    </DataTable>

    <BaseModal v-model="modalOpen" :title="editing ? 'تعديل بانر' : 'بانر جديد'" persistent>
      <form id="banner-form" class="form" novalidate @submit.prevent="submit">
        <BaseAlert v-if="form.formError.value" tone="danger">{{ form.formError.value }}</BaseAlert>
        <ImageUploader v-model="form.values.image" folder="banners" label="الصورة" required :error="form.errors.image" hint="1600 × 600 بكسل." />
        <ImageUploader v-model="form.values.mobileImage" folder="banners" label="صورة الجوال (اختياري)" hint="800 × 600 بكسل." />
        <BaseInput v-model="form.values.titleAr" label="وصف الصورة" required :error="form.errors.titleAr" :maxlength="150" hint="يقرؤه قارئ الشاشة ومحركات البحث." />
        <BaseInput v-model="form.values.titleEn" label="الوصف بالإنجليزي" dir="ltr" :maxlength="150" />
        <BaseInput v-model="form.values.link" label="عند الضغط يفتح" dir="ltr" placeholder="/offers" :error="form.errors.link" />
        <BaseInput v-model="form.values.order" type="number" label="الترتيب" min="0" step="1" />
        <BaseCheckbox v-model="form.values.isActive" switch label="ظاهر" />
      </form>
      <template #footer>
        <BaseButton variant="outline" @click="modalOpen = false">إلغاء</BaseButton>
        <BaseButton type="submit" form="banner-form" :loading="form.submitting.value">حفظ</BaseButton>
      </template>
    </BaseModal>
  </AdminPage>
</template>

<style scoped>
.banner {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  text-align: start;
}
.banner__image {
  flex-shrink: 0;
  inline-size: 8rem;
  border-radius: var(--radius-sm);
}
.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
</style>
