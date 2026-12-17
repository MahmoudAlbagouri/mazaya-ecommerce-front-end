import { ApiError } from '~/types/api';

/** Everything an order needs: the cart and a mobile number. */
export function useCheckout() {
  const { t } = useI18n();
  const shop = useShopService();
  const cart = useCartStore();
  const branch = useBranch();
  const toast = useToast();
  const v = useValidators();
  const idempotency = useIdempotencyKey();

  const form = useForm(() => ({ phone: '', contactNote: '' }), {
    phone: [v.required(), v.saudiMobile()],
  });
  onMounted(() => (form.values.phone = phoneStorage.read()));

  /** How much is missing to reach the branch's minimum order (0 = nothing). */
  const missing = computed(() => Math.max(0, Math.round((branch.value.minOrder - cart.total) * 100) / 100));
  const canOrder = computed(() => branch.value.acceptingOrders && cart.count > 0 && !missing.value);
  /** Stays on until the next page is there, so the button can never be pressed twice. */
  const placing = ref(false);

  const submit = form.handleSubmit(async ({ phone, contactNote }) => {
    if (placing.value || !canOrder.value) return;
    placing.value = true;
    try {
      const order = { phone: normalizeSaudiMobile(phone) ?? phone, items: cart.lines };
      const { order: placed, token } = await shop.placeOrder({
        ...order,
        contactNote: contactNote || undefined,
        idempotencyKey: idempotency.keyFor(order),
      });
      idempotency.done();
      phoneStorage.write(phone);
      rememberOrder({ orderId: placed.id, token, number: placed.number, at: placed.createdAt });
      // Leave first: emptying the cart here would flash "your cart is empty".
      await navigateTo({ path: `/order/${placed.id}`, query: { new: '1' } });
      cart.clear();
    } catch (error) {
      placing.value = false;
      // Prices or stock may have changed: show the fresh numbers.
      void cart.sync();
      if (error instanceof ApiError && error.fieldErrors.phone) throw error;
      toast.fromError(error, t('errors.generic'));
    }
  });

  return { form, missing, canOrder, placing, submit };
}
