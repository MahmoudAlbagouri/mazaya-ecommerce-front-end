<script setup lang="ts">
/** Where to collect and how to reach the branch. Shows only what the dashboard has. */
defineProps<{ compact?: boolean }>();

const { t } = useI18n();
const branch = useBranch();
const chat = computed(() => whatsappLink(branch.value.whatsapp));
const isEmpty = computed(() => {
  const b = branch.value;
  return !b.address && !b.hours && !b.phone && !b.whatsapp && !b.mapUrl;
});
</script>

<template>
  <ul class="branch" :class="{ 'branch--compact': compact }">
    <li v-if="isEmpty" class="branch__soon">{{ t('branch.soon') }}</li>
    <li v-if="branch.address || branch.mapUrl">
      <Icon name="ph:map-pin-fill" aria-hidden="true" />
      <div>
        <span v-if="!compact" class="branch__label">{{ t('branch.address') }}</span>
        <p v-if="branch.address">{{ branch.address }}</p>
        <a v-if="branch.mapUrl" :href="branch.mapUrl" target="_blank" rel="noopener noreferrer" class="branch__link">{{ t('branch.directions') }}</a>
      </div>
    </li>
    <li v-if="branch.hours">
      <Icon name="ph:clock-fill" aria-hidden="true" />
      <div>
        <span v-if="!compact" class="branch__label">{{ t('branch.hours') }}</span>
        <p>{{ branch.hours }}</p>
      </div>
    </li>
    <li v-if="branch.prepTime && !compact">
      <Icon name="ph:timer-fill" aria-hidden="true" />
      <div>
        <span class="branch__label">{{ t('branch.prepTime') }}</span>
        <p>{{ branch.prepTime }}</p>
      </div>
    </li>
    <li v-if="branch.phone">
      <Icon name="ph:phone-fill" aria-hidden="true" />
      <div>
        <span v-if="!compact" class="branch__label">{{ t('branch.phone') }}</span>
        <a :href="`tel:${branch.phone}`" class="branch__link"><bdi>{{ displayPhone(branch.phone) }}</bdi></a>
      </div>
    </li>
    <li v-if="chat">
      <Icon name="ph:whatsapp-logo-fill" aria-hidden="true" />
      <div>
        <span v-if="!compact" class="branch__label">{{ t('branch.whatsapp') }}</span>
        <a :href="chat" target="_blank" rel="noopener noreferrer" class="branch__link">{{ t('branch.chat') }}</a>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.branch {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.branch--compact {
  gap: var(--space-2);
}
.branch li:not(.branch__soon) {
  display: flex;
  gap: var(--space-3);
}
.branch li > :first-child:not(div) {
  flex-shrink: 0;
  margin-block-start: 0.15rem;
  font-size: 1.25rem;
  color: var(--amber);
}
.branch--compact li > :first-child:not(div) {
  color: var(--yellow);
}
.branch__label {
  display: block;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
.branch__link {
  font-weight: var(--weight-bold);
  color: var(--color-link);
}
.branch--compact .branch__link {
  color: inherit;
}
.branch__link:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}
</style>
