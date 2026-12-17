<script setup lang="ts">
import type { AdminOrder, OrderStatus, Settings } from '~/types/models';

const props = defineProps<{ order: AdminOrder; settings: Settings | null }>();
const emit = defineEmits<{ updated: [order: AdminOrder]; print: [order: AdminOrder] }>();

const admin = useAdminService();
const toast = useToast();
const { confirm } = useConfirm();
const { price, dateTime, relative } = useLocalized();
const { brand } = useAppConfig();

const NEXT: Partial<Record<OrderStatus, { status: OrderStatus; label: string; icon: string }>> = {
  new: { status: 'preparing', label: 'ابدأ التجهيز', icon: 'ph:package-fill' },
  preparing: { status: 'ready', label: 'جاهز للاستلام', icon: 'ph:storefront-fill' },
  ready: { status: 'completed', label: 'سُلِّم للعميل', icon: 'ph:check-circle-fill' },
};
const BACK: Partial<Record<OrderStatus, OrderStatus>> = { preparing: 'new', ready: 'preparing', completed: 'ready' };

const meta = computed(() => ORDER_STATUS_META[props.order.status]);
const next = computed(() => NEXT[props.order.status]);
const back = computed(() => BACK[props.order.status]);
const pieces = computed(() => props.order.items.reduce((sum, item) => sum + item.quantity, 0));
const busy = ref(false);

async function setStatus(status: OrderStatus) {
  busy.value = true;
  try {
    const updated = await admin.orders.setStatus(props.order.id, status);
    emit('updated', updated);
    toast.success(`طلب ${updated.number}: ${ORDER_STATUS_META[updated.status].label}`);
  } catch (error) {
    toast.fromError(error);
    // The customer may have cancelled it a moment ago.
    await admin.orders.get(props.order.id).then((order) => emit('updated', order), () => undefined);
  } finally {
    busy.value = false;
  }
}

async function cancel() {
  const ok = await confirm({
    title: `إلغاء الطلب ${props.order.number}؟`,
    message: 'ترجع الكميات للمخزون، ولا يمكن إعادة فتح الطلب بعد الإلغاء.',
    confirmText: 'إلغاء الطلب',
    cancelText: 'رجوع',
    tone: 'danger',
  });
  if (ok) await setStatus('cancelled');
}

/** Written in the language the customer ordered in. */
const message = computed(() => {
  const { order, settings } = props;
  const english = order.language === 'en';
  const address = english ? settings?.addressEn || settings?.addressAr : settings?.addressAr;
  const hours = english ? settings?.hoursEn || settings?.hoursAr : settings?.hoursAr;
  const total = formatPrice(order.total, order.language);
  const lines = english
    ? [
        order.status === 'ready' ? `Hello, your order ${order.number} from ${brand.name.en} is ready to collect.` : `Hello, about your order ${order.number} from ${brand.name.en}.`,
        `Total to pay: ${total}`,
      ]
    : [
        order.status === 'ready' ? `السلام عليكم، طلبك رقم ${order.number} من ${brand.name.ar} جاهز للاستلام.` : `السلام عليكم، بخصوص طلبك رقم ${order.number} من ${brand.name.ar}.`,
        `المطلوب: ${total}`,
      ];
  if (order.status === 'ready') lines.push(...[address, hours, settings?.mapUrl].filter((x): x is string => !!x));
  return whatsappLink(order.phone, lines.join('\n'));
});
</script>

<template>
  <article class="order" :class="`order--${order.status}`">
    <header class="order__head">
      <bdi class="order__number">{{ order.number }}</bdi>
      <BaseBadge :tone="meta.tone" :icon="meta.icon">{{ meta.label }}</BaseBadge>
      <span v-if="order.cancelledBy" class="order__by">{{ order.cancelledBy === 'customer' ? 'ألغاه العميل' : 'ألغاه الفرع' }}</span>
      <time class="order__time" :datetime="order.createdAt" :title="dateTime(order.createdAt)">{{ relative(order.createdAt) }} · {{ dateTime(order.createdAt) }}</time>
    </header>

    <div class="order__phone">
      <a :href="`tel:${order.phone}`"><Icon name="ph:phone-fill" aria-hidden="true" /><bdi>{{ displayPhone(order.phone) }}</bdi></a>
      <a v-if="message" :href="message" target="_blank" rel="noopener" class="order__wa" :class="{ 'is-hot': order.status === 'ready' }">
        <Icon name="ph:whatsapp-logo-fill" aria-hidden="true" />{{ order.status === 'ready' ? 'أبلغه أن الطلب جاهز' : 'واتساب' }}
      </a>
    </div>

    <ul class="order__items">
      <li v-for="item in order.items" :key="item.id">
        <BaseImage :src="item.image" alt="" :width="48" :height="48" ratio="1" fit="contain" class="order__image" />
        <strong class="order__qty">{{ item.quantity }}×</strong>
        <span class="order__name">{{ item.name }}<small v-if="item.size"> {{ item.size }}</small><small v-if="item.sku" class="ltr"> {{ item.sku }}</small></span>
        <span class="order__price">{{ price(item.unitPrice * item.quantity) }}</span>
      </li>
    </ul>

    <footer class="order__foot">
      <p class="order__total">{{ pieces }} قطعة · <strong>{{ price(order.total) }}</strong></p>
      <div class="order__actions">
        <BaseButton v-if="next" :icon="next.icon" :loading="busy" @click="setStatus(next.status)">{{ next.label }}</BaseButton>
        <BaseButton variant="outline" icon="ph:printer" icon-only label="طباعة ورقة التجهيز" @click="emit('print', order)" />
        <BaseButton v-if="back" variant="outline" icon="ph:arrow-u-up-right" icon-only :label="`رجوع إلى: ${ORDER_STATUS_META[back].label}`" :disabled="busy" @click="setStatus(back)" />
        <BaseButton v-if="order.status !== 'cancelled' && order.status !== 'completed'" variant="outline" icon="ph:x-circle" icon-only label="إلغاء الطلب" :disabled="busy" @click="cancel" />
      </div>
    </footer>
  </article>
</template>

<style scoped>
.order {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  border-block-start: 5px solid var(--color-border-strong);
  background: #fff;
}
.order--new {
  border-block-start-color: var(--yellow);
}
.order--preparing {
  border-block-start-color: var(--sky);
}
.order--ready {
  border-block-start-color: #18a558;
}
.order__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
}
.order__number {
  font-size: 1.7rem;
  font-weight: var(--weight-black);
  letter-spacing: 0.04em;
  line-height: 1.1;
}
.order__time,
.order__by {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
.order__time {
  inline-size: 100%;
}
.order__phone {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
.order__phone a {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-block-size: 2.5rem;
  padding-inline: 0.75rem;
  border-radius: var(--radius-md);
  background: var(--color-surface-sunken);
  font-weight: var(--weight-bold);
}
.order__wa {
  color: var(--color-success);
}
.order__wa.is-hot {
  background: var(--color-success) !important;
  color: #fff;
}
.order__items li {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding-block: 0.35rem;
  border-block-end: 1px solid var(--color-border);
  font-size: var(--text-sm);
}
.order__image {
  flex-shrink: 0;
  inline-size: 2.75rem;
}
.order__qty {
  min-inline-size: 2rem;
  font-size: var(--text-lg);
  font-weight: var(--weight-black);
}
.order__name {
  flex: 1;
  min-inline-size: 0;
}
.order__name small {
  margin-inline-start: 0.5em;
  color: var(--color-text-muted);
}
.order__price {
  white-space: nowrap;
}
.order__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin-block-start: auto;
}
.order__total strong {
  font-size: var(--text-xl);
  font-weight: var(--weight-black);
}
.order__actions {
  display: flex;
  gap: var(--space-2);
}
</style>
