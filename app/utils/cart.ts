import type { RememberedOrder, StoredLine } from '~/types/models';

/** Same limits as the API (`cart/cart-lines.ts`). */
export const MAX_PER_LINE = 50;
const MAX_LINES = 50;

const asRecord = (raw: unknown) => (raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {});
const asText = (raw: unknown) => (typeof raw === 'string' ? raw : '');

/** The visitor's cart: ids and quantities only, never prices. */
export const cartStorage = createBrowserStore<StoredLine[]>({
  key: 'mazaya:cart',
  area: 'local',
  parse: (raw) => {
    const seen = new Set<string>();
    return (Array.isArray(raw) ? raw : [])
      .map(asRecord)
      .filter((line) => isUuid(line.productId) && !seen.has(line.productId) && !!seen.add(line.productId))
      .map((line) => ({
        productId: line.productId as string,
        quantity: Math.min(MAX_PER_LINE, Math.max(1, Math.round(Number(line.quantity)) || 1)),
      }))
      .slice(0, MAX_LINES);
  },
});

/** The number typed last time, so the next order is one tap. */
export const phoneStorage = createBrowserStore<string>({
  key: 'mazaya:phone',
  area: 'local',
  parse: (raw) => (normalizeSaudiMobile(asText(raw)) ? asText(raw) : ''),
});

/** Last searches, newest first. */
export const searchesStorage = createBrowserStore<string[]>({
  key: 'mazaya:searches',
  area: 'local',
  parse: (raw) => (Array.isArray(raw) ? raw : []).map(asText).filter(Boolean),
});

const MAX_REMEMBERED_ORDERS = 10;

/** Private links of the orders placed from this browser, newest first. */
export const ordersStorage = createBrowserStore<RememberedOrder[]>({
  key: 'mazaya:orders',
  area: 'local',
  parse: (raw) =>
    (Array.isArray(raw) ? raw : [])
      .map(asRecord)
      .filter((order) => isUuid(order.orderId) && asText(order.token))
      .map((order) => ({
        orderId: order.orderId as string,
        token: order.token as string,
        number: asText(order.number),
        at: asText(order.at),
      }))
      .slice(0, MAX_REMEMBERED_ORDERS),
});

export function rememberOrder(order: RememberedOrder): void {
  const others = ordersStorage.read().filter((o) => o.orderId !== order.orderId);
  ordersStorage.write([order, ...others].slice(0, MAX_REMEMBERED_ORDERS));
}

export function forgetOrder(orderId: string): void {
  ordersStorage.write(ordersStorage.read().filter((o) => o.orderId !== orderId));
}
