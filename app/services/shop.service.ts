import type { CartQuote, OrderLink, OrderView, StoredLine } from '~/types/models';

/** The cart and the orders of a visitor (there are no accounts). */
export function useShopService() {
  const api = useApi();
  const post = <T>(url: string, body: object) => api<T>(url, { method: 'POST', body });
  return {
    quote: (items: StoredLine[]) => post<CartQuote>('/cart/quote', { items }),
    placeOrder: (order: { phone: string; items: StoredLine[]; idempotencyKey: string; contactNote?: string }) =>
      post<{ order: OrderView; token: string }>('/orders', order),
    track: ({ orderId, token }: OrderLink) => post<OrderView>('/orders/track', { orderId, token }),
    lookup: (number: string, phone: string) => post<OrderView>('/orders/lookup', { number, phone }),
    cancel: ({ orderId, token }: OrderLink) => post<OrderView>('/orders/cancel', { orderId, token }),
  };
}
