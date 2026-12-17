<script setup lang="ts">
const open = defineModel<boolean>({ required: true });

const { t } = useI18n();
const categories = useCategories();
</script>

<template>
  <BaseModal v-model="open" :title="t('nav.categories')" size="lg">
    <ul class="sheet">
      <li v-for="category in categories" :key="category.id">
        <NuxtLink :to="`/category/${category.slug}`" class="sheet__item" @click="open = false">
          <BaseImage :src="category.image" alt="" :width="120" :height="120" ratio="1" fit="contain" class="sheet__image" />
          <span>{{ category.name }}</span>
        </NuxtLink>
      </li>
    </ul>
    <BaseButton to="/products" variant="outline" block @click="open = false">{{ t('nav.allProducts') }}</BaseButton>
  </BaseModal>
</template>

<style scoped>
.sheet {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(6.2rem, 1fr));
  gap: var(--space-3);
  margin-block-end: var(--space-4);
}
.sheet__item {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  block-size: 100%;
  padding: var(--space-2);
  border-radius: var(--radius-lg);
  background: var(--cream);
  text-align: center;
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
  line-height: 1.3;
}
.sheet__image {
  border-radius: var(--radius-md);
}
</style>
