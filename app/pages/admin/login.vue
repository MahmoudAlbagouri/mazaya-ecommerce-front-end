<script setup lang="ts">
definePageMeta({ layout: 'blank' });

const route = useRoute();
const auth = useAuthStore();
const v = useValidators();
const { brandName, logo } = useBrand();

const form = useForm(() => ({ email: '', password: '' }), {
  email: [v.required(), v.email()],
  password: [v.required()],
});
const submit = form.handleSubmit(async ({ email, password }) => {
  await auth.login(email.trim(), password);
  const redirect = String(route.query.redirect ?? '');
  // Only back into the dashboard, never to another site.
  await navigateTo(/^\/admin(?!\/login)(\/|$|\?)/.test(redirect) ? redirect : '/admin');
});

useHead({ title: 'دخول لوحة التحكم', htmlAttrs: { lang: 'ar', dir: 'rtl' } });
</script>

<template>
  <div class="login" dir="rtl" lang="ar">
    <form class="login__card" novalidate @submit.prevent="submit">
      <img :src="logo" :alt="brandName" width="311" height="260" />
      <h1>لوحة التحكم</h1>
      <BaseInput v-model="form.values.email" label="البريد الإلكتروني" type="email" autocomplete="username" dir="ltr" icon="ph:envelope-simple" :error="form.errors.email" />
      <BaseInput v-model="form.values.password" label="كلمة المرور" type="password" autocomplete="current-password" dir="ltr" icon="ph:lock-simple" :error="form.errors.password" />
      <BaseAlert v-if="form.formError.value" tone="danger">{{ form.formError.value }}</BaseAlert>
      <BaseButton type="submit" size="lg" block :loading="form.submitting.value">دخول</BaseButton>
    </form>
  </div>
</template>

<style scoped>
.login {
  display: grid;
  place-items: center;
  min-block-size: 100dvh;
  padding: var(--space-4);
  background: var(--yellow) url('/images/pattern-yellow.svg');
}
.login__card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  inline-size: min(26rem, 100%);
  padding: var(--space-8) var(--space-6);
  border-radius: var(--radius-xl);
  background: #fff;
  box-shadow: var(--shadow-lg);
}
.login__card img {
  inline-size: 140px;
  margin-inline: auto;
}
.login__card h1 {
  text-align: center;
  font-size: var(--text-2xl);
}
</style>
