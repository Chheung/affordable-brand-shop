export interface StoreConfig {
  currency: string;
  shipping_fee: number;
  free_shipping_threshold: number;
  max_qty_per_item: number;
  bank_transfer: { bank_name: string; account_name: string; account_number: string };
}

export function useStoreConfig() {
  return useState<StoreConfig>("store-config", () => ({
    currency: "USD",
    shipping_fee: 2.5,
    free_shipping_threshold: 50,
    max_qty_per_item: 20,
    bank_transfer: { bank_name: "", account_name: "", account_number: "" },
  }));
}

export function useCategories() {
  return useState<any[]>("categories", () => []);
}

export function useUi() {
  return {
    menuOpen: useState("menu-open", () => false),
  };
}
