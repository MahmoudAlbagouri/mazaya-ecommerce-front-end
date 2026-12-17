<script setup lang="ts">
import type { NuxtError } from '#app';

const props = defineProps<{ error: NuxtError }>();
const { t } = useI18n();
const { brandName, logo } = useBrand();
/** 503: the API did not answer (a dropped connection, usually). Trying again is the cure. */
const kind = computed(() => ({ 404: 'notFound', 503: 'offline' })[props.error.statusCode ?? 0] ?? 'server');
const title = computed(() => t(`errors.${kind.value}Title`));
const retry = () => window.location.reload();
const localeHead = useLocaleHead();

useHead({
  title: () => `${title.value} | ${brandName.value}`,
  htmlAttrs: {
    lang: () => localeHead.value.htmlAttrs?.lang,
    dir: () => localeHead.value.htmlAttrs?.dir as 'ltr' | 'rtl' | undefined,
  },
  meta: [{ name: 'robots', content: 'noindex' }],
});
</script>

<template>
  <main class="oops">
    <img :src="logo" :alt="brandName" width="311" height="260" />
    <Icon v-if="kind === 'offline'" name="ph:wifi-slash-bold" class="oops__icon" aria-hidden="true" />
    <p v-else class="oops__code">{{ error.statusCode }}</p>
    <h1>{{ title }}</h1>
    <p>{{ t(`errors.${kind}Text`) }}</p>
    <div class="oops__actions">
      <BaseButton v-if="kind !== 'notFound'" variant="secondary" size="lg" icon="ph:arrow-clockwise-bold" @click="retry">{{ t('common.retry') }}</BaseButton>
      <BaseButton :variant="kind === 'notFound' ? 'secondary' : 'outline'" size="lg" @click="clearError({ redirect: '/' })">{{ t('errors.goHome') }}</BaseButton>
    </div>
  </main>
</template>

<style scoped>
.oops {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  min-block-size: 100dvh;
  padding: var(--space-6);
  background: var(--yellow) url('/images/pattern-yellow.svg');
  text-align: center;
}
.oops img {
  inline-size: 150px;
}
.oops__icon {
  font-size: 4rem;
}
.oops__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3);
}
.oops__code {
  font-size: 4.5rem;
  font-weight: var(--weight-black);
  line-height: 1;
}
</style>
