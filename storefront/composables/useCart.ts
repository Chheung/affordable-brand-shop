export interface CartItem {
  variant_id: number;
  product_id: number;
  slug: string;
  name: string;
  brand: string | null;
  variant_name: string;
  price: number;
  compare_at_price: number | null;
  image: string | null;
  quantity: number;
  stock: number;
  available?: boolean;
}

const STORAGE_KEY = "ab_cart_v1";

export function useCart() {
  const items = useState<CartItem[]>("cart", () => []);
  const hydrated = useState("cart-hydrated", () => false);
  const config = useStoreConfig();
  const { api } = useApi();

  const count = computed(() => items.value.reduce((s, i) => s + i.quantity, 0));
  const purchasable = computed(() => items.value.filter((i) => i.available !== false));
  const subtotal = computed(() =>
    round(purchasable.value.reduce((s, i) => s + i.price * i.quantity, 0)),
  );
  const savings = computed(() =>
    round(
      purchasable.value.reduce(
        (s, i) =>
          s + (i.compare_at_price && i.compare_at_price > i.price ? (i.compare_at_price - i.price) * i.quantity : 0),
        0,
      ),
    ),
  );
  const freeShippingGap = computed(() =>
    Math.max(0, round(config.value.free_shipping_threshold - subtotal.value)),
  );

  function round(n: number) {
    return Math.round(n * 100) / 100;
  }

  function persist() {
    if (import.meta.client) localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value));
  }

  function hydrate() {
    if (!import.meta.client || hydrated.value) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) items.value = JSON.parse(raw);
    } catch {
      items.value = [];
    }
    hydrated.value = true;
  }

  function maxFor(stock: number) {
    return Math.min(stock, config.value.max_qty_per_item);
  }

  function add(item: Omit<CartItem, "quantity">, quantity = 1) {
    const existing = items.value.find((i) => i.variant_id === item.variant_id);
    const max = maxFor(item.stock);
    if (existing) {
      existing.quantity = Math.min(existing.quantity + quantity, max);
      Object.assign(existing, { ...item, quantity: existing.quantity, available: true });
    } else {
      items.value.unshift({ ...item, quantity: Math.min(quantity, max), available: true });
    }
    persist();
  }

  function setQuantity(variantId: number, quantity: number) {
    const item = items.value.find((i) => i.variant_id === variantId);
    if (!item) return;
    if (quantity <= 0) return remove(variantId);
    item.quantity = Math.min(quantity, maxFor(item.stock));
    persist();
  }

  function remove(variantId: number) {
    items.value = items.value.filter((i) => i.variant_id !== variantId);
    persist();
  }

  function clear() {
    items.value = [];
    persist();
  }

  async function refresh() {
    if (!items.value.length) return;
    try {
      const fresh = await api<any[]>("/public/cart", {
        method: "POST",
        body: { variant_ids: items.value.map((i) => i.variant_id) },
      });
      items.value = items.value
        .filter((i) => fresh.some((f) => f.variant_id === i.variant_id))
        .map((i) => {
          const f = fresh.find((x) => x.variant_id === i.variant_id)!;
          return {
            ...i,
            name: f.product.name,
            slug: f.product.slug,
            brand: f.product.brand,
            price: f.product.price,
            compare_at_price: f.product.compare_at_price,
            image: f.product.image,
            variant_name: f.variant_name,
            stock: f.stock,
            available: f.available,
            quantity: f.available ? Math.min(i.quantity, maxFor(f.stock)) : i.quantity,
          };
        });
      persist();
    } catch {
      /* keep local cart if the network fails */
    }
  }

  return {
    items,
    hydrated,
    count,
    purchasable,
    subtotal,
    savings,
    freeShippingGap,
    hydrate,
    add,
    setQuantity,
    remove,
    clear,
    refresh,
  };
}
