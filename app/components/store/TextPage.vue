<script setup lang="ts">
/** A page of titled paragraphs kept in the locale files (`privacy`, `terms`). */
const props = defineProps<{ name: 'privacy' | 'terms' }>();

const { t, tm, rt } = useI18n();
const sections = computed(() =>
  (tm(`${props.name}.sections`) as { title: string; text: string }[]).map((s) => ({ title: rt(s.title), text: rt(s.text) })),
);

usePageSeo(() => ({ title: t(`${props.name}.title`), description: t(`${props.name}.intro`) }));
</script>

<template>
  <div class="container container--narrow text">
    <BaseBreadcrumbs :items="[{ label: t(`${name}.title`) }]" />
    <h1>{{ t(`${name}.title`) }}</h1>
    <p class="text__intro">{{ t(`${name}.intro`) }}</p>
    <section v-for="section in sections" :key="section.title">
      <h2>{{ section.title }}</h2>
      <p>{{ section.text }}</p>
    </section>
  </div>
</template>

<style scoped>
.text {
  padding-block-start: var(--space-6);
}
.text h1 {
  margin-block: var(--space-2);
  font-size: var(--text-4xl);
  font-weight: var(--weight-black);
}
.text__intro {
  font-size: var(--text-lg);
  color: var(--color-text-muted);
}
.text section {
  margin-block-start: var(--space-6);
  line-height: var(--leading-relaxed);
}
.text h2 {
  font-size: var(--text-xl);
}
</style>
