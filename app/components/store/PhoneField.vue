<script setup lang="ts">
const model = defineModel<string>({ required: true });
defineProps<{ label: string; hint?: string; error?: string }>();

const { t } = useI18n();
const id = useId();
</script>

<template>
  <div class="phone" :class="{ 'has-error': error }">
    <label :for="id" class="phone__label">{{ label }}</label>
    <div class="phone__box" dir="ltr">
      <span class="phone__code" aria-hidden="true">+966</span>
      <input
        :id="id"
        v-model="model"
        type="tel"
        inputmode="tel"
        autocomplete="tel"
        name="phone"
        :placeholder="t('cart.phonePlaceholder')"
        maxlength="24"
        :aria-invalid="!!error || undefined"
        :aria-describedby="error || hint ? `${id}-hint` : undefined"
      />
    </div>
    <p v-if="error" :id="`${id}-hint`" class="phone__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" :id="`${id}-hint`" class="phone__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.phone__label {
  display: block;
  margin-block-end: var(--space-2);
  font-weight: var(--weight-bold);
}
.phone__box {
  display: flex;
  align-items: stretch;
  border-radius: var(--radius-md);
  border: 2px solid var(--color-border-strong);
  background: #fff;
  overflow: hidden;
}
.phone__box:focus-within {
  border-color: var(--navy);
  box-shadow: var(--ring);
}
.phone__code {
  display: grid;
  place-items: center;
  padding-inline: var(--space-3);
  background: var(--color-surface-sunken);
  font-weight: var(--weight-bold);
}
.phone__box input {
  flex: 1;
  min-inline-size: 0;
  block-size: 3.25rem;
  padding-inline: var(--space-3);
  border: none;
  outline: none;
  background: none;
  font-size: 1.25rem;
  font-weight: var(--weight-bold);
  letter-spacing: 0.04em;
}
.phone__box input::placeholder {
  color: var(--color-text-subtle);
  font-weight: var(--weight-regular);
  opacity: 0.75;
}
.has-error .phone__box {
  border-color: var(--color-danger);
}
.phone__error,
.phone__hint {
  margin-block-start: var(--space-1);
  font-size: var(--text-xs);
}
.phone__error {
  color: var(--color-danger);
  font-weight: var(--weight-bold);
}
.phone__hint {
  color: var(--color-text-muted);
}
</style>
