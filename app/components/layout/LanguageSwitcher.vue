<script setup lang="ts">
const { locale, locales, setLocale } = useI18n();
const target = computed(() => locales.value.find((l) => l.code !== locale.value));
</script>

<template>
  <button v-if="target" type="button" class="lang" :lang="target.code" @click="setLocale(target.code)">
    <Icon name="ph:globe" aria-hidden="true" />{{ target.name }}
  </button>
</template>

<style scoped>
.lang {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
}
.lang:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}
</style>
