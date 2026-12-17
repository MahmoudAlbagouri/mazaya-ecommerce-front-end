<script setup lang="ts">
/** The roof of the logo, used to join two bands of color (as on the bags and boxes). */
withDefaults(defineProps<{ color?: string; outline?: string }>(), { color: 'var(--navy)', outline: '#fff' });
</script>

<template>
  <svg class="roof" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 110V88L672 8Q720 1 768 8L1440 88V110Z" :fill="outline" />
    <path d="M0 110V104L672 24Q720 17 768 24L1440 104V110Z" :fill="color" />
  </svg>
</template>

<style scoped>
.roof {
  inline-size: 100%;
  block-size: clamp(38px, 7vw, 104px);
  /* No hairline between the roof and the band below it. */
  margin-block-end: -1px;
}
</style>
