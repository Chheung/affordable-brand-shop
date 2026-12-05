export function useTotals(discount: Ref<number> = ref(0)) {
  const cart = useCart();
  const config = useStoreConfig();

  const afterDiscount = computed(() => Math.max(0, cart.subtotal.value - discount.value));
  const shipping = computed(() =>
    !cart.purchasable.value.length || afterDiscount.value >= config.value.free_shipping_threshold
      ? 0
      : config.value.shipping_fee,
  );
  const total = computed(() => Math.round((afterDiscount.value + shipping.value) * 100) / 100);
  const progress = computed(() =>
    Math.min(100, (afterDiscount.value / config.value.free_shipping_threshold) * 100),
  );
  const gap = computed(() =>
    Math.max(0, Math.round((config.value.free_shipping_threshold - afterDiscount.value) * 100) / 100),
  );

  return { shipping, total, progress, gap, afterDiscount };
}
