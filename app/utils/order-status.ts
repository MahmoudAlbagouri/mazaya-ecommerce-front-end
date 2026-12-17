import type { OrderStatus } from '~/types/models';

export type Tone = 'neutral' | 'info' | 'warning' | 'success' | 'danger' | 'primary';

interface StatusMeta {
  tone: Tone;
  icon: string;
  /** Position on the customer's progress tracker (-1 = off-track). */
  step: number;
  /** Back-office label (Arabic only). */
  label: string;
}

/** Single source of truth for how each order status looks. Customer labels live in i18n. */
export const ORDER_STATUS_META: Record<OrderStatus, StatusMeta> = {
  new: { tone: 'warning', icon: 'ph:bell-ringing', step: 0, label: 'جديد' },
  preparing: { tone: 'info', icon: 'ph:package', step: 1, label: 'جاري التجهيز' },
  ready: { tone: 'primary', icon: 'ph:storefront', step: 2, label: 'جاهز للاستلام' },
  completed: { tone: 'success', icon: 'ph:check-circle', step: 3, label: 'تم الاستلام' },
  cancelled: { tone: 'danger', icon: 'ph:x-circle', step: -1, label: 'ملغي' },
};

export const ORDER_PROGRESS: OrderStatus[] = ['new', 'preparing', 'ready', 'completed'];
export const isOpenOrder = (status: OrderStatus) => ['new', 'preparing', 'ready'].includes(status);
