<script setup lang="ts">
const { t } = useI18n();
const branch = useBranch();
const steps = computed(() => [t('branch.how1'), t('branch.how2'), t('branch.how3')]);

usePageSeo(() => ({ title: t('branch.title'), description: branch.value.address || t('branch.intro') }));
</script>

<template>
  <div class="container container--narrow page">
    <BaseBreadcrumbs :items="[{ label: t('branch.title') }]" />
    <h1 class="page__title">{{ branch.name || t('branch.title') }}</h1>
    <p class="text-muted">{{ t('branch.intro') }}</p>

    <div class="page__grid">
      <section class="card card-pad"><BranchDetails /></section>
      <section class="how">
        <h2>{{ t('branch.howTitle') }}</h2>
        <ol>
          <li v-for="(step, index) in steps" :key="index"><span aria-hidden="true">{{ index + 1 }}</span>{{ step }}</li>
        </ol>
        <BaseButton to="/track" variant="secondary">{{ t('nav.track') }}</BaseButton>
      </section>
    </div>
  </div>
</template>

<style scoped>
.page {
  padding-block-start: var(--space-6);
}
.page__title {
  margin-block-start: var(--space-2);
  font-size: var(--text-4xl);
  font-weight: var(--weight-black);
}
.page__grid {
  display: grid;
  gap: var(--space-5);
  margin-block-start: var(--space-5);
  grid-template-columns: repeat(auto-fit, minmax(min(20rem, 100%), 1fr));
  align-items: start;
}
.how {
  padding: var(--space-5);
  border-radius: var(--radius-xl);
  background: var(--cream);
}
.how h2 {
  font-size: var(--text-xl);
}
.how ol {
  margin-block: var(--space-4);
}
.how li {
  display: flex;
  gap: var(--space-3);
  padding-block: var(--space-2);
}
.how li span {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  inline-size: 2rem;
  block-size: 2rem;
  border-radius: 50%;
  background: var(--yellow);
  font-weight: var(--weight-black);
}
</style>
