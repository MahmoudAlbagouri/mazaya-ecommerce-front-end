import { defineStore } from 'pinia';
import type { CartQuote, Product, StoredLine } from '~/types/models';

/** What the cart knows about a product between two answers of the API. */
interface Known {
  price: number;
  stock: number;
}

const QUOTE_DELAY = 250;

/**
 * The visitor's cart. The browser keeps ids and quantities; the API prices
 * them. Every tap shows its effect at once and is confirmed right after.
 */
export const useCartStore = defineStore('cart', () => {
  const shop = useShopService();

  const lines = ref<StoredLine[]>([]);
  const quote = ref<CartQuote | null>(null);
  const known = ref<Record<string, Known>>({});
  /** `false` until the browser's cart was read (always on the server). */
  const ready = ref(false);
  const syncing = ref(false);
  const failed = ref(false);
  /** Something the shelf could not give; shown once by app.vue. */
  const notice = ref<{ name: string | null; to: number } | null>(null);

  let timer: ReturnType<typeof setTimeout> | undefined;
  let latest = 0;

  const count = computed(() => lines.value.reduce((sum, line) => sum + line.quantity, 0));
  const quantities = computed(() => new Map(lines.value.map((l) => [l.productId, l.quantity])));
  const quantityOf = (productId: string): number => quantities.value.get(productId) ?? 0;

  /** Right away from known prices; the API's total is the one that counts. */
  const total = computed(() =>
    Math.round(lines.value.reduce((sum, l) => sum + (known.value[l.productId]?.price ?? 0) * l.quantity, 0) * 100) / 100,
  );
  /** The API has priced exactly what is in the cart. */
  const isPriced = computed(
    () =>
      !!quote.value &&
      quote.value.lines.length === lines.value.length &&
      quote.value.lines.every((line) => quantityOf(line.productId) === line.quantity),
  );

  /** Most pieces of a product one can have. */
  const maxOf = (productId: string, stock = known.value[productId]?.stock ?? MAX_PER_LINE): number =>
    Math.min(MAX_PER_LINE, Math.max(0, stock));

  function learn(product: Pick<Product, 'id' | 'price' | 'discountPrice' | 'stock'>): void {
    known.value[product.id] = { price: displayPrice(product).price, stock: product.stock };
  }

  function commit(next: StoredLine[]): void {
    lines.value = next;
    cartStorage.write(next);
    // Anything priced before this change is out of date.
    latest += 1;
    clearTimeout(timer);
    timer = setTimeout(() => void sync(), QUOTE_DELAY);
  }

  function setQuantity(productId: string, quantity: number): void {
    const next = Math.min(maxOf(productId), Math.max(0, Math.round(quantity) || 0));
    if (next === quantityOf(productId)) return;
    if (!next) commit(lines.value.filter((l) => l.productId !== productId));
    else if (quantityOf(productId)) {
      commit(lines.value.map((l) => (l.productId === productId ? { ...l, quantity: next } : l)));
    } else commit([...lines.value, { productId, quantity: next }]);
  }

  /** `false` when there is no more of it to add. */
  function add(product: Pick<Product, 'id' | 'price' | 'discountPrice' | 'stock'>, quantity = 1): boolean {
    learn(product);
    const before = quantityOf(product.id);
    setQuantity(product.id, before + quantity);
    return quantityOf(product.id) === before + quantity;
  }

  /** Asks the API for the real prices and stock of the current cart. */
  async function sync(): Promise<void> {
    clearTimeout(timer);
    const request = (latest += 1);
    if (!lines.value.length) {
      quote.value = null;
      syncing.value = false;
      failed.value = false;
      return;
    }

    syncing.value = true;
    try {
      const result = await shop.quote(lines.value);
      // The cart changed meanwhile: a newer request is on its way.
      if (request !== latest) return;
      quote.value = result;
      failed.value = false;
      for (const line of result.lines) {
        known.value[line.productId] = { price: line.effectivePrice, stock: line.available };
      }
      if (result.adjusted.length) {
        lines.value = result.lines.map(({ productId, quantity }) => ({ productId, quantity }));
        cartStorage.write(lines.value);
        const [first] = result.adjusted;
        notice.value = first ? { name: first.name, to: first.to } : null;
      }
    } catch {
      if (request === latest) failed.value = true;
    } finally {
      if (request === latest) syncing.value = false;
    }
  }

  /** Reads the browser's cart (on start, and when another tab changed it). */
  async function load(): Promise<void> {
    lines.value = cartStorage.read();
    ready.value = true;
    await sync();
  }

  function clear(): void {
    clearTimeout(timer);
    latest += 1;
    cartStorage.clear();
    lines.value = [];
    quote.value = null;
    syncing.value = false;
  }

  return {
    lines,
    quote,
    ready,
    syncing,
    failed,
    notice,
    count,
    total,
    isPriced,
    quantityOf,
    maxOf,
    learn,
    add,
    setQuantity,
    sync,
    load,
    clear,
  };
});
