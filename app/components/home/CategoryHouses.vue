<script setup lang="ts">
/** Category tiles shaped like the house of the logo. */
const { t } = useI18n();
const categories = useCategories();
</script>

<template>
  <section v-if="categories.length" class="section container">
    <h2 class="section-title houses__title">{{ t('home.categories') }}</h2>
    <ul class="houses">
      <li v-for="category in categories" :key="category.id">
        <NuxtLink :to="`/category/${category.slug}`" class="house">
          <svg class="house__roof" viewBox="0 0 200 64" preserveAspectRatio="none" aria-hidden="true">
            <path d="M22 64V47L100 10l78 37v17Z" fill="var(--cream)" />
            <path d="M8 54 94 11q6-3 12 0l86 43" fill="none" stroke="var(--yellow)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span class="house__body">
            <span class="house__photo">
              <BaseImage :src="category.image" alt="" :width="220" :height="220" ratio="1" fit="contain" sizes="xs:40vw sm:25vw lg:140px" />
            </span>
            <span class="house__name">{{ category.name }}</span>
          </span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.houses__title {
  margin-block-end: var(--space-4);
}
.houses {
  display: grid;
  gap: var(--space-4) clamp(0.5rem, 0.3rem + 1vw, 1rem);
  grid-template-columns: repeat(auto-fill, minmax(min(8.2rem, 29%), 1fr));
}
.house {
  display: flex;
  flex-direction: column;
  block-size: 100%;
}
.house__roof {
  inline-size: 100%;
  block-size: clamp(34px, 9vw, 52px);
  margin-block-end: -1px;
  transition: transform var(--duration-base) var(--ease-spring);
  overflow: visible;
}
.house__body {
  display: flex;
  flex-direction: column;
  flex: 1;
  margin-inline: 11%;
  padding: 0 8% var(--space-3);
  border-radius: 0 0 var(--radius-lg) var(--radius-lg);
  background: var(--cream);
}
/* The photos have a white background; on cream only the product shows. */
.house__photo {
  mix-blend-mode: multiply;
}
.house__photo :deep(.img-frame) {
  background: none;
}
.house__name {
  margin-block-start: var(--space-1);
  margin-inline: -8%;
  text-align: center;
  font-size: clamp(0.75rem, 0.68rem + 0.35vw, 0.95rem);
  font-weight: var(--weight-bold);
  line-height: 1.25;
}
@media (hover: hover) {
  .house:hover .house__roof {
    transform: translateY(-5px);
  }
}
</style>
