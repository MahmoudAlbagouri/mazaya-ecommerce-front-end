/**
 * JSON in localStorage / sessionStorage that never throws: on the server it is
 * empty, and when the browser blocks storage (private mode, full disk) values
 * live in memory until the page is closed.
 */
export interface BrowserStore<T> {
  key: string;
  read(): T;
  write(value: T): void;
  clear(): void;
}

export function createBrowserStore<T>(options: {
  key: string;
  area: 'local' | 'session';
  /** Turns whatever was stored (possibly by an older version, or by hand) into a valid value. */
  parse: (raw: unknown) => T;
}): BrowserStore<T> {
  const { key, parse } = options;
  let memory: string | null = null;
  /** Once storage failed, stick to memory so reads never mix the two. */
  let blocked = false;

  const area = () => (options.area === 'local' ? window.localStorage : window.sessionStorage);

  function load(): string | null {
    if (!import.meta.client) return null;
    if (!blocked) {
      try {
        return area().getItem(key);
      } catch {
        blocked = true;
      }
    }
    return memory;
  }

  function save(text: string | null): void {
    if (!import.meta.client) return;
    if (!blocked) {
      try {
        if (text === null) area().removeItem(key);
        else area().setItem(key, text);
        return;
      } catch {
        blocked = true;
      }
    }
    memory = text;
  }

  return {
    key,
    read() {
      const text = load();
      if (!text) return parse(undefined);
      try {
        return parse(JSON.parse(text));
      } catch {
        return parse(undefined);
      }
    },
    write: (value) => save(JSON.stringify(value)),
    clear: () => save(null),
  };
}

/** `crypto.randomUUID()` only exists on https / localhost (not on a phone over LAN). */
export function randomUuid(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

export const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
