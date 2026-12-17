interface StoredKey {
  fingerprint: string;
  key: string;
}

const store = createBrowserStore<StoredKey | null>({
  key: 'mazaya:order-key',
  area: 'session',
  parse: (raw) => {
    const value = raw as Partial<StoredKey> | null | undefined;
    return typeof value?.fingerprint === 'string' && isUuid(value.key) ? (value as StoredKey) : null;
  },
});

/**
 * The key that makes retrying an order safe: the same order keeps its key
 * (double click, lost connection, page reload) so the API returns the first
 * one; changing anything in it produces a new key.
 */
export function useIdempotencyKey() {
  return {
    keyFor(order: unknown): string {
      const fingerprint = JSON.stringify(order);
      const stored = store.read();
      if (stored?.fingerprint === fingerprint) return stored.key;
      const key = randomUuid();
      store.write({ fingerprint, key });
      return key;
    },
    /** Once the order went through, buying the same thing again is a new order. */
    done: () => store.clear(),
  };
}
