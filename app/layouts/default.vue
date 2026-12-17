<script setup lang="ts">
const categoriesOpen = ref(false);
await loadStore();
</script>

<template>
  <div class="shell">
    <AppHeader />
    <main id="main" class="shell__main">
      <slot />
    </main>
    <AppFooter />
    <MobileTabBar @categories="categoriesOpen = true" />
    <CategorySheet v-model="categoriesOpen" />
  </div>
</template>

<style scoped>
.shell {
  display: flex;
  flex-direction: column;
  min-block-size: 100dvh;
}
.shell__main {
  flex: 1;
}
</style>
