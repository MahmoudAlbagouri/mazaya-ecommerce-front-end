<script setup lang="ts">
const { t } = useI18n();
const steps = computed(() => [
  { title: t('home.step1'), text: t('home.step1Text') },
  { title: t('home.step2'), text: t('home.step2Text') },
  { title: t('home.step3'), text: t('home.step3Text') },
]);
</script>

<template>
  <section class="hero">
    <div class="container hero__inner">
      <div class="hero__copy">
        <h1 class="hero__title">{{ t('home.heroTitle') }}</h1>
        <p class="hero__text">{{ t('home.heroText') }}</p>
        <BaseButton to="/products" variant="secondary" size="lg" icon-end="ph:arrow-right-bold">{{ t('home.heroCta') }}</BaseButton>
      </div>
      <img src="/images/mark.webp" alt="" width="420" height="436" class="hero__art" fetchpriority="high" />
    </div>
    <RoofDivider />
  </section>
  <section class="steps" :aria-label="t('home.stepsTitle')">
    <ol class="container steps__list">
      <li v-for="(step, index) in steps" :key="index">
        <span class="steps__number" aria-hidden="true">{{ index + 1 }}</span>
        <div>
          <strong>{{ step.title }}</strong>
          <p>{{ step.text }}</p>
        </div>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.hero {
  background: var(--yellow) url('/images/pattern-yellow.svg') center top;
  overflow: hidden;
}
.hero__inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-4);
  padding-block: clamp(1.5rem, 1rem + 3vw, 3rem) var(--space-2);
}
.hero__copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
}
.hero__title {
  max-inline-size: 13ch;
  font-size: var(--text-hero);
  font-weight: var(--weight-black);
  line-height: 1.15;
}
.hero__text {
  max-inline-size: 44ch;
  font-size: var(--text-lg);
  font-weight: var(--weight-medium);
}
.hero__art {
  inline-size: clamp(8rem, 30vw, 24rem);
}
@media (max-width: 640px) {
  .hero__inner {
    grid-template-columns: minmax(0, 1fr);
    padding-block-end: 0;
  }
  .hero__text {
    font-size: var(--text-base);
    max-inline-size: none;
  }
  /* The cart peeks from behind the headline instead of taking a screen of its own. */
  .hero__art {
    position: absolute;
    inset-block-start: 1.25rem;
    inset-inline-end: var(--gutter);
    inline-size: 7.75rem;
  }
  .hero__inner {
    position: relative;
  }
  .hero__title {
    max-inline-size: 8ch;
    min-block-size: 7.6rem;
  }
}
.steps {
  padding-block: var(--space-2) var(--space-6);
  background: var(--navy);
  color: #fff;
}
.steps__list {
  display: grid;
  gap: var(--space-4);
  grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr));
}
.steps__list li {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}
@media (min-width: 768px) {
  .steps__list li {
    justify-content: center;
  }
}
.steps__number {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  inline-size: 3rem;
  block-size: 3rem;
  border-radius: 50%;
  background: var(--yellow);
  color: var(--navy);
  font-size: 1.4rem;
  font-weight: var(--weight-black);
}
.steps__list strong {
  color: var(--yellow);
  font-size: var(--text-lg);
}
.steps__list p {
  font-size: var(--text-sm);
}
</style>
