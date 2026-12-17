<script setup lang="ts">
import type { Settings } from '~/types/models';

const admin = useAdminService();
const toast = useToast();
const v = useValidators();

const TEXT_FIELDS = [
  'branchNameAr', 'branchNameEn', 'addressAr', 'addressEn', 'hoursAr', 'hoursEn', 'prepTimeAr', 'prepTimeEn',
  'announcementAr', 'announcementEn', 'mapUrl', 'phone', 'whatsapp', 'instagram', 'tiktok', 'snapchat', 'x',
  'commercialRegister', 'vatNumber',
] as const;
type TextField = (typeof TEXT_FIELDS)[number];

const toForm = (s: Settings | null) => ({
  ...(Object.fromEntries(TEXT_FIELDS.map((key) => [key, s?.[key] ?? ''])) as Record<TextField, string>),
  acceptingOrders: s?.acceptingOrders ?? true,
  minOrder: s?.minOrder ?? (0 as number | null),
});

const url = (value: unknown) => !value || /^https?:\/\/\S+\.\S+/.test(String(value)) || 'رابط كامل يبدأ بـ https://';
const form = useForm(() => toForm(null), {
  mapUrl: [url],
  instagram: [url],
  tiktok: [url],
  snapchat: [url],
  x: [url],
  minOrder: [v.min(0)],
});

const { status, error, refresh } = await useAsyncData(
  'admin-settings',
  async () => {
    const settings = await admin.settings.get();
    form.reset(toForm(settings));
    return settings;
  },
  { server: false, lazy: true },
);

const submit = form.handleSubmit(async (values) => {
  const saved = await admin.settings.update({ ...values, minOrder: values.minOrder || 0 });
  form.reset(toForm(saved));
  toast.success('تم حفظ الإعدادات');
});

// --- Password ---
const password = useForm(() => ({ currentPassword: '', newPassword: '' }), {
  currentPassword: [v.required('اكتب كلمة المرور الحالية')],
  newPassword: [v.required('اكتب كلمة المرور الجديدة'), v.minLength(8)],
});
const changePassword = password.handleSubmit(async (values) => {
  await admin.changePassword(values);
  password.reset({ currentPassword: '', newPassword: '' });
  toast.success('تم تغيير كلمة المرور، وسُجّل خروج الأجهزة الأخرى');
});

useHead({ title: 'الفرع والإعدادات' });
</script>

<template>
  <AdminPage title="الفرع والإعدادات" description="أي حقل فارغ لا يظهر للعميل.">
    <template #actions><BaseButton icon="ph:floppy-disk-fill" :loading="form.submitting.value" @click="submit">حفظ</BaseButton></template>

    <BaseEmptyState v-if="error" icon="ph:wifi-slash" title="تعذّر تحميل الإعدادات">
      <BaseButton variant="secondary" @click="refresh()">حاول مرة ثانية</BaseButton>
    </BaseEmptyState>
    <div v-else-if="status === 'pending' || status === 'idle'" class="skeleton settings__skeleton" aria-hidden="true" />
    <template v-else>
      <form class="settings" novalidate @submit.prevent="submit">
        <BaseAlert v-if="form.formError.value" tone="danger">{{ form.formError.value }}</BaseAlert>

        <section class="card card-pad">
          <h2>الطلبات</h2>
          <BaseCheckbox v-model="form.values.acceptingOrders" switch label="استقبال الطلبات" description="عند الإيقاف تظهر المنتجات ولا يمكن الطلب." />
          <div class="form-grid">
            <BaseInput v-model="form.values.minOrder" type="number" label="الحد الأدنى للطلب" min="0" step="0.01" hint="0 = بدون حد أدنى" :error="form.errors.minOrder"><template #suffix>ر.س</template></BaseInput>
            <span />
            <BaseInput v-model="form.values.prepTimeAr" label="مدة التجهيز" placeholder="مثال: جاهز خلال ساعتين" :maxlength="120" :error="form.errors.prepTimeAr" />
            <BaseInput v-model="form.values.prepTimeEn" label="مدة التجهيز (إنجليزي)" dir="ltr" :maxlength="120" />
            <BaseInput v-model="form.values.announcementAr" label="شريط الإعلان أعلى الموقع" placeholder="اطلب أونلاين واستلم من الفرع" :maxlength="160" />
            <BaseInput v-model="form.values.announcementEn" label="شريط الإعلان (إنجليزي)" dir="ltr" :maxlength="160" />
          </div>
        </section>

        <section class="card card-pad">
          <h2>الفرع</h2>
          <div class="form-grid">
            <BaseInput v-model="form.values.branchNameAr" label="اسم الفرع" :maxlength="120" />
            <BaseInput v-model="form.values.branchNameEn" label="اسم الفرع (إنجليزي)" dir="ltr" :maxlength="120" />
            <BaseInput v-model="form.values.addressAr" label="العنوان" :maxlength="300" :error="form.errors.addressAr" />
            <BaseInput v-model="form.values.addressEn" label="العنوان (إنجليزي)" dir="ltr" :maxlength="300" />
            <BaseInput v-model="form.values.hoursAr" label="أوقات العمل" :maxlength="200" />
            <BaseInput v-model="form.values.hoursEn" label="أوقات العمل (إنجليزي)" dir="ltr" :maxlength="200" />
            <BaseInput v-model="form.values.mapUrl" label="رابط الموقع على خرائط جوجل" dir="ltr" placeholder="https://maps.app.goo.gl/…" :error="form.errors.mapUrl" class="form-grid__full" />
            <BaseInput v-model="form.values.phone" label="هاتف الفرع" dir="ltr" inputmode="tel" :error="form.errors.phone" />
            <BaseInput v-model="form.values.whatsapp" label="واتساب" dir="ltr" inputmode="tel" :error="form.errors.whatsapp" />
          </div>
        </section>

        <section class="card card-pad">
          <h2>حسابات التواصل</h2>
          <div class="form-grid">
            <BaseInput v-model="form.values.instagram" label="Instagram" dir="ltr" placeholder="https://instagram.com/…" :error="form.errors.instagram" />
            <BaseInput v-model="form.values.tiktok" label="TikTok" dir="ltr" placeholder="https://tiktok.com/@…" :error="form.errors.tiktok" />
            <BaseInput v-model="form.values.snapchat" label="Snapchat" dir="ltr" placeholder="https://snapchat.com/add/…" :error="form.errors.snapchat" />
            <BaseInput v-model="form.values.x" label="X" dir="ltr" placeholder="https://x.com/…" :error="form.errors.x" />
          </div>
        </section>

        <section class="card card-pad">
          <h2>البيانات النظامية</h2>
          <div class="form-grid">
            <BaseInput v-model="form.values.commercialRegister" label="رقم السجل التجاري" dir="ltr" inputmode="numeric" :maxlength="30" />
            <BaseInput v-model="form.values.vatNumber" label="الرقم الضريبي" dir="ltr" inputmode="numeric" :maxlength="30" />
          </div>
        </section>
        <BaseButton type="submit" size="lg" :loading="form.submitting.value">حفظ الإعدادات</BaseButton>
      </form>

      <form class="card card-pad settings__password" novalidate @submit.prevent="changePassword">
        <h2>كلمة مرور لوحة التحكم</h2>
        <BaseAlert v-if="password.formError.value" tone="danger">{{ password.formError.value }}</BaseAlert>
        <div class="form-grid">
          <BaseInput v-model="password.values.currentPassword" type="password" label="كلمة المرور الحالية" autocomplete="current-password" dir="ltr" :error="password.errors.currentPassword" />
          <BaseInput v-model="password.values.newPassword" type="password" label="كلمة المرور الجديدة" autocomplete="new-password" dir="ltr" :error="password.errors.newPassword" />
        </div>
        <BaseButton type="submit" variant="secondary" :loading="password.submitting.value">تغيير كلمة المرور</BaseButton>
      </form>
    </template>
  </AdminPage>
</template>

<style scoped>
.settings,
.settings section,
.settings__password {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.settings h2,
.settings__password h2 {
  font-size: var(--text-lg);
}
.settings > .btn,
.settings__password > .btn {
  align-self: flex-start;
}
.settings__skeleton {
  block-size: 40rem;
  border-radius: var(--radius-lg);
}
</style>
