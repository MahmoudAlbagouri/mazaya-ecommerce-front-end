<script setup lang="ts">
import type { AdminProduct } from '~/types/models';

const route = useRoute();
const admin = useAdminService();
const toast = useToast();
const v = useValidators();
const categories = useCategoryOptions();

const id = computed(() => (route.params.id === 'new' ? null : String(route.params.id)));

const toForm = (product: AdminProduct | null) => ({
  text: fromTranslations(product?.translations, (tr) => ({
    name: tr?.name ?? '',
    size: tr?.size ?? '',
    brand: tr?.brand ?? '',
    summary: tr?.summary ?? '',
    description: tr?.description ?? '',
  })),
  categoryId: product?.categoryId ?? '',
  price: product?.price ?? (null as number | null),
  discountPrice: product?.discountPrice ?? (null as number | null),
  stock: product?.stock ?? (0 as number | null),
  sku: product?.sku ?? '',
  isActive: product?.isActive ?? true,
  images: product ? [product.mainImage, ...product.gallery] : ([] as string[]),
});

const twoDecimals = (value: unknown) =>
  value === null || value === '' || /^\d+(\.\d{1,2})?$/.test(String(value)) || 'رقم بحد أقصى خانتين عشريتين';

const form = useForm(() => toForm(null), {
  text: [(value) => !!(value as ReturnType<typeof toForm>['text']).ar.name.trim() || 'اسم المنتج بالعربي مطلوب'],
  categoryId: [v.required('اختر القسم')],
  price: [v.required('السعر مطلوب'), v.min(0), twoDecimals],
  discountPrice: [
    twoDecimals,
    (value, values) => !value || Number(value) < Number((values as ReturnType<typeof toForm>).price) || 'سعر العرض أقل من السعر الأساسي',
  ],
  stock: [v.required('الكمية مطلوبة'), v.min(0)],
  images: [(value) => (value as string[]).length > 0 || 'أضف صورة واحدة على الأقل'],
});

const { status, error } = await useAsyncData(
  () => `admin-product-${id.value ?? 'new'}`,
  async () => {
    const product = id.value ? await admin.products.get(id.value) : null;
    form.reset(toForm(product));
    return product;
  },
  { server: false, lazy: true },
);

const submit = form.handleSubmit(async (values) => {
  const [mainImage, ...gallery] = values.images;
  const body = {
    translations: toTranslations(values.text),
    categoryId: values.categoryId,
    price: values.price,
    discountPrice: values.discountPrice || null,
    stock: values.stock,
    sku: values.sku.trim() || null,
    isActive: values.isActive,
    mainImage,
    gallery,
  };
  if (id.value) await admin.products.update(id.value, body);
  else await admin.products.create(body);
  toast.success(id.value ? 'تم حفظ المنتج' : 'تمت إضافة المنتج');
  clearNuxtData('admin-products');
  await navigateTo('/admin/products');
});

const percent = computed(() => displayPrice({ price: form.values.price ?? 0, discountPrice: form.values.discountPrice }).discountPercent);

useHead({ title: () => (id.value ? 'تعديل منتج' : 'منتج جديد') });
</script>

<template>
  <AdminPage :title="id ? 'تعديل منتج' : 'منتج جديد'">
    <template #actions>
      <BaseButton to="/admin/products" variant="outline">رجوع</BaseButton>
      <BaseButton icon="ph:floppy-disk-fill" :loading="form.submitting.value" @click="submit">حفظ</BaseButton>
    </template>

    <BaseEmptyState v-if="error" icon="ph:package" title="المنتج غير موجود" />
    <div v-else-if="id && (status === 'pending' || status === 'idle')" class="skeleton editor__skeleton" aria-hidden="true" />
    <form v-else class="editor" novalidate @submit.prevent="submit">
      <div class="editor__main">
        <BaseAlert v-if="form.formError.value" tone="danger">{{ form.formError.value }}</BaseAlert>
        <section class="card card-pad">
          <TranslationTabs v-slot="{ lang }" :errors="{ ar: !!form.errors.text }">
            <BaseInput v-model="form.values.text[lang].name" label="اسم المنتج" :required="lang === 'ar'" :error="lang === 'ar' ? form.errors.text : undefined" :maxlength="200" />
            <div class="form-grid">
              <BaseInput v-model="form.values.text[lang].size" label="الحجم" placeholder="3 لتر، 750 مل، 12 حبة" :maxlength="60" />
              <BaseInput v-model="form.values.text[lang].brand" label="الماركة" :maxlength="100" />
            </div>
            <BaseTextarea v-model="form.values.text[lang].summary" label="وصف مختصر" :rows="2" :maxlength="400" hint="يظهر في محركات البحث وعند مشاركة الرابط." />
            <BaseTextarea v-model="form.values.text[lang].description" label="وصف المنتج" :rows="7" :maxlength="10000" hint="السطر الذي يبدأ بـ - يظهر كنقطة." />
          </TranslationTabs>
        </section>
        <section class="card card-pad">
          <ImageUploader v-model="form.values.images" folder="products" multiple :max="9" label="الصور" required :error="form.errors.images" hint="الأولى هي الرئيسية. الأفضل صورة مربعة بخلفية بيضاء." />
        </section>
      </div>

      <aside class="editor__side">
        <section class="card card-pad editor__fields">
          <BaseInput v-model="form.values.price" type="number" label="السعر (شامل الضريبة)" required min="0" step="0.01" inputmode="decimal" :error="form.errors.price"><template #suffix>ر.س</template></BaseInput>
          <BaseInput v-model="form.values.discountPrice" type="number" label="سعر العرض" min="0" step="0.01" inputmode="decimal" :error="form.errors.discountPrice" :hint="percent ? `خصم ${percent}%` : 'اتركه فارغًا إذا لا يوجد عرض'"><template #suffix>ر.س</template></BaseInput>
          <BaseInput v-model="form.values.stock" type="number" label="الكمية المتوفرة" required min="0" step="1" inputmode="numeric" :error="form.errors.stock" />
          <BaseSelect v-model="form.values.categoryId" label="القسم" required placeholder="اختر القسم" :options="categories" :error="form.errors.categoryId" />
          <BaseInput v-model="form.values.sku" label="الباركود / رمز المنتج" dir="ltr" :maxlength="64" :error="form.errors.sku" />
          <BaseCheckbox v-model="form.values.isActive" switch label="ظاهر في المتجر" />
        </section>
      </aside>
    </form>
  </AdminPage>
</template>

<style scoped>
.editor {
  display: grid;
  gap: var(--space-5);
  grid-template-columns: minmax(0, 1fr);
}
@media (min-width: 960px) {
  .editor {
    grid-template-columns: minmax(0, 1fr) 20rem;
    align-items: start;
  }
}
.editor__main,
.editor__fields {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}
.editor__skeleton {
  block-size: 30rem;
  border-radius: var(--radius-lg);
}
</style>
