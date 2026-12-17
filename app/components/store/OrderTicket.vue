<script setup lang="ts">
import { NuxtLink } from '#components';
import type { OrderLink, OrderView } from '~/types/models';

/** An order as a paper ticket: the number to say at the counter, its progress and what is in it. */
const props = defineProps<{ order: OrderView; link?: OrderLink | null; fresh?: boolean }>();
const emit = defineEmits<{ updated: [order: OrderView] }>();

const { t } = useI18n();
const { price, dateTime } = useLocalized();
const { confirm } = useConfirm();
const shop = useShopService();
const branch = useBranch();
const cart = useCartStore();
const toast = useToast();
const siteUrl = useSiteUrl();

const step = computed(() => ORDER_STATUS_META[props.order.status].step);
const isOpen = computed(() => isOpenOrder(props.order.status));
const chat = computed(() => whatsappLink(branch.value.whatsapp, t('order.whatsappText', { number: props.order.number })));
const knowsBranch = computed(() => {
  const { name, address, hours, mapUrl, phone } = branch.value;
  return !!(name || address || hours || mapUrl || phone || chat.value);
});
const canReorder = computed(() => props.order.items.some((item) => item.slug));

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(t('common.copied'));
  } catch {
    // Old browsers, or a page not on https: the text is on screen anyway.
    window.prompt('', text);
  }
}
// The token stays after the #, so it never reaches a server log.
const copyLink = () => props.link && copy(`${siteUrl}/order/${props.link.orderId}#${props.link.token}`);

const cancelling = ref(false);
async function cancel() {
  if (!props.link) return;
  const ok = await confirm({
    title: t('order.cancelTitle'),
    message: t('order.cancelText', { number: props.order.number }),
    confirmText: t('order.cancelConfirm'),
    cancelText: t('order.cancelKeep'),
    tone: 'danger',
  });
  if (!ok) return;
  cancelling.value = true;
  try {
    emit('updated', await shop.cancel(props.link));
    toast.success(t('order.cancelled'));
  } catch (error) {
    toast.fromError(error);
    await shop.track(props.link).then((order) => emit('updated', order), () => undefined);
  } finally {
    cancelling.value = false;
  }
}

const catalog = useCatalogService();
const reordering = ref(false);
async function reorder() {
  reordering.value = true;
  try {
    const items = props.order.items.filter((item) => item.slug);
    const found = await Promise.allSettled(items.map((item) => catalog.product(item.slug!)));
    found.forEach((result, index) => {
      if (result.status === 'fulfilled') cart.add(result.value, items[index]!.quantity);
    });
    await navigateTo('/cart');
  } finally {
    reordering.value = false;
  }
}
</script>

<template>
  <article class="ticket" :class="`ticket--${order.status}`">
    <header class="ticket__head">
      <div v-if="fresh" class="ticket__thanks">
        <Icon name="ph:check-circle-fill" aria-hidden="true" />
        <h1>{{ t('order.thanks') }}</h1>
        <p>{{ t('order.thanksText') }}</p>
      </div>
      <p class="ticket__label">{{ t('order.number') }}</p>
      <p class="ticket__number">
        <bdi>{{ order.number }}</bdi>
        <button type="button" :aria-label="t('order.copyNumber')" @click="copy(order.number)"><Icon name="ph:copy" /></button>
      </p>
    </header>

    <div class="ticket__cut" aria-hidden="true" />

    <div class="ticket__body">
      <section class="status" aria-live="polite">
        <p class="status__now">
          <Icon :name="ORDER_STATUS_META[order.status].icon" aria-hidden="true" />{{ t(`order.status_${order.status}`) }}
        </p>
        <p>{{ t(`order.text_${order.status}`) }}</p>
        <p v-if="isOpen && order.status !== 'ready' && branch.prepTime" class="status__time">
          <Icon name="ph:timer" aria-hidden="true" />{{ branch.prepTime }}
        </p>
        <ol v-if="step >= 0" class="progress" aria-hidden="true">
          <li v-for="(item, index) in ORDER_PROGRESS" :key="item" :class="{ 'is-done': index <= step, 'is-now': index === step }">
            <span><Icon :name="ORDER_STATUS_META[item].icon" /></span>
            {{ t(`order.status_${item}`) }}
          </li>
        </ol>
      </section>

      <section v-if="isOpen && knowsBranch" class="pickup">
        <h2>{{ t('order.pickup') }}<template v-if="branch.name">: {{ branch.name }}</template></h2>
        <p v-if="branch.address">{{ branch.address }}</p>
        <p v-if="branch.hours">{{ branch.hours }}</p>
        <div v-if="branch.mapUrl || branch.phone || chat" class="pickup__actions">
          <BaseButton v-if="branch.mapUrl" :href="branch.mapUrl" target="_blank" rel="noopener" variant="secondary" size="sm" icon="ph:navigation-arrow-fill">{{ t('order.directions') }}</BaseButton>
          <BaseButton v-if="branch.phone" :href="`tel:${branch.phone}`" variant="outline" size="sm" icon="ph:phone-fill">{{ t('order.call') }}</BaseButton>
          <BaseButton v-if="chat" :href="chat" target="_blank" rel="noopener" variant="outline" size="sm" icon="ph:whatsapp-logo-fill">{{ t('order.whatsapp') }}</BaseButton>
        </div>
      </section>

      <section>
        <h2>{{ t('order.items') }}</h2>
        <ul class="items">
          <li v-for="item in order.items" :key="item.id">
            <BaseImage :src="item.image" alt="" :width="64" :height="64" ratio="1" fit="contain" class="items__image" />
            <div class="items__name">
              <component :is="item.slug ? NuxtLink : 'span'" :to="item.slug ? `/product/${item.slug}` : undefined">{{ item.name }}</component>
              <small>{{ item.size }}</small>
            </div>
            <span class="items__qty">×{{ item.quantity }}</span>
            <strong>{{ price(item.unitPrice * item.quantity) }}</strong>
          </li>
        </ul>
        <div class="total">
          <span>{{ t('order.total') }}<small>{{ t('cart.vat') }}</small></span>
          <strong>{{ price(order.total) }}</strong>
        </div>
        <p v-if="order.savings > 0" class="saved">{{ t('order.savings', { amount: price(order.savings) }) }}</p>
      </section>

      <dl class="facts">
        <div><dt>{{ t('order.phone') }}</dt><dd><bdi>{{ displayPhone(order.phone) }}</bdi></dd></div>
        <div><dt>{{ t('order.placedAt') }}</dt><dd>{{ dateTime(order.createdAt) }}</dd></div>
      </dl>

      <div class="actions">
        <BaseButton v-if="link && isOpen" variant="outline" icon="ph:link" @click="copyLink">{{ t('order.copyLink') }}</BaseButton>
        <BaseButton v-if="!isOpen && canReorder" icon="ph:arrow-clockwise-bold" :loading="reordering" @click="reorder">{{ t('order.again') }}</BaseButton>
        <BaseButton v-if="link && order.canCancel" variant="ghost" icon="ph:x-circle" :loading="cancelling" @click="cancel">{{ t('order.cancel') }}</BaseButton>
      </div>
    </div>
  </article>
</template>

<style scoped>
.ticket {
  --head: var(--yellow);
  --notch: 13px;
  max-inline-size: 34rem;
  margin-inline: auto;
  filter: drop-shadow(0 6px 22px rgb(5 32 77 / 0.16));
}
.ticket--cancelled {
  --head: var(--color-surface-sunken);
}
.ticket__head {
  padding: var(--space-6) var(--space-5) var(--space-3);
  border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  background: var(--head);
  text-align: center;
}
.ticket__thanks {
  margin-block-end: var(--space-4);
}
.ticket__thanks > :first-child {
  margin-inline: auto;
  font-size: 3.25rem;
  color: var(--color-success);
  animation: pop 0.6s var(--ease-spring);
}
.ticket__thanks h1 {
  font-size: var(--text-3xl);
  font-weight: var(--weight-black);
}
.ticket__label {
  font-weight: var(--weight-bold);
}
.ticket__number {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  direction: ltr;
}
.ticket__number bdi {
  font-size: clamp(2.8rem, 2rem + 5vw, 4rem);
  font-weight: var(--weight-black);
  line-height: 1.1;
  letter-spacing: 0.06em;
}
.ticket__number button {
  display: grid;
  place-items: center;
  inline-size: 2.75rem;
  block-size: 2.75rem;
  font-size: 1.4rem;
}
/* Two half-circles cut out of the sides and a dashed line between them. */
.ticket__cut {
  position: relative;
  block-size: calc(var(--notch) * 2);
  background:
    radial-gradient(circle at 0 50%, transparent var(--notch), var(--head) calc(var(--notch) + 0.5px)) 0 0 / 51% 50% no-repeat,
    radial-gradient(circle at 100% 50%, transparent var(--notch), var(--head) calc(var(--notch) + 0.5px)) 100% 0 / 51% 50% no-repeat;
  background:
    radial-gradient(circle at 0 100%, transparent var(--notch), var(--head) calc(var(--notch) + 0.5px)) 0 0 / 51% 50% no-repeat,
    radial-gradient(circle at 100% 100%, transparent var(--notch), var(--head) calc(var(--notch) + 0.5px)) 100% 0 / 51% 50% no-repeat,
    radial-gradient(circle at 0 0, transparent var(--notch), #fff calc(var(--notch) + 0.5px)) 0 100% / 51% 50% no-repeat,
    radial-gradient(circle at 100% 0, transparent var(--notch), #fff calc(var(--notch) + 0.5px)) 100% 100% / 51% 50% no-repeat;
}
.ticket__cut::after {
  content: '';
  position: absolute;
  inset-inline: calc(var(--notch) + 8px);
  inset-block-start: calc(50% - 1px);
  border-block-start: 2px dashed var(--navy);
  opacity: 0.35;
}
.ticket__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-3) var(--space-5) var(--space-6);
  border-radius: 0 0 var(--radius-xl) var(--radius-xl);
  background: #fff;
}
.ticket h2 {
  font-size: var(--text-base);
  font-weight: var(--weight-heavy);
}
.status {
  text-align: center;
}
.status__now {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-2xl);
  font-weight: var(--weight-heavy);
}
.ticket--ready .status__now,
.ticket--completed .status__now {
  color: var(--color-success);
}
.ticket--cancelled .status__now {
  color: var(--color-danger);
}
.status__time {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
.progress {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin-block-start: var(--space-4);
  font-size: var(--text-2xs);
  color: var(--color-text-muted);
}
.progress li {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  text-align: center;
  line-height: 1.3;
}
.progress li + li::before {
  content: '';
  position: absolute;
  inset-block-start: 1.15rem;
  inset-inline-end: 50%;
  inline-size: 100%;
  block-size: 4px;
  background: var(--color-surface-sunken);
}
.progress li.is-done + li.is-done::before {
  background: var(--yellow);
}
.progress span {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  inline-size: 2.5rem;
  block-size: 2.5rem;
  border-radius: 50%;
  background: var(--color-surface-sunken);
  font-size: 1.2rem;
}
.progress .is-done span {
  background: var(--yellow);
  color: var(--navy);
}
.progress .is-now {
  color: var(--navy);
  font-weight: var(--weight-bold);
}
.progress .is-now span {
  background: var(--navy);
  color: var(--yellow);
}
.pickup {
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--cream);
  font-size: var(--text-sm);
}
.pickup__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-block-start: var(--space-3);
}
.items li {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding-block: var(--space-2);
  border-block-end: 1px solid var(--color-border);
  font-size: var(--text-sm);
}
.items__image {
  flex-shrink: 0;
  inline-size: 3.25rem;
}
.items__name {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-inline-size: 0;
  font-weight: var(--weight-medium);
  line-height: 1.35;
}
.items__name small {
  color: var(--color-text-muted);
}
.items__qty {
  font-weight: var(--weight-bold);
}
.items strong {
  min-inline-size: 5rem;
  text-align: end;
  white-space: nowrap;
}
.total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding-block-start: var(--space-4);
}
.total span {
  display: flex;
  flex-direction: column;
  font-weight: var(--weight-bold);
}
.total small {
  font-weight: var(--weight-regular);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
.total strong {
  padding: 0.2rem 0.9rem;
  border-radius: var(--radius-md);
  background: var(--yellow);
  font-size: var(--text-2xl);
  font-weight: var(--weight-black);
  white-space: nowrap;
}
.saved {
  margin-block-start: var(--space-1);
  color: var(--color-sale);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
}
.facts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-8);
  font-size: var(--text-sm);
}
.facts dt {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}
.facts dd {
  font-weight: var(--weight-bold);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
.actions:empty {
  display: none;
}
</style>
