/** Reads the browser's cart once the page is up, and follows other tabs. */
export default defineNuxtPlugin(() => {
  const cart = useCartStore();

  // After hydration, so the server-rendered markup is matched first.
  onNuxtReady(() => void cart.load());

  window.addEventListener('storage', (event) => {
    if (event.key === cartStorage.key || event.key === null) void cart.load();
  });
  // Prices and stock may have changed while the phone was in a pocket.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && cart.ready && cart.lines.length) void cart.sync();
  });
});
