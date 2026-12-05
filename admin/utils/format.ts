const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const moneyCompact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});
const dateTime = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const dateOnly = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatMoney(v: number | string | null | undefined) {
  return money.format(+(v || 0));
}

const moneyWhole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function formatMoneyCompact(v: number) {
  if (Math.abs(v) < 1000) return money.format(v);
  return Math.abs(v) < 100000 ? moneyWhole.format(v) : moneyCompact.format(v);
}

export function formatDateTime(v?: string | Date | null) {
  if (!v) return "—";
  return dateTime.format(new Date(v)).replace(",", ",");
}

export function formatDate(v?: string | Date | null) {
  if (!v) return "—";
  return dateOnly.format(new Date(v));
}

export function formatNumber(v: number) {
  return new Intl.NumberFormat("en-US").format(v);
}

export function discountPct(price?: number | null, compare?: number | null) {
  if (!price || !compare || compare <= price) return 0;
  return Math.round(((compare - price) / compare) * 100);
}

export function useImg() {
  const config = useRuntimeConfig();
  return (url?: string | null) => {
    if (!url) return "";
    return url.startsWith("/") ? `${config.public.apiBase}${url}` : url;
  };
}

export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

export const PAYMENT_LABEL: Record<string, string> = {
  cod: "Cash on delivery",
  bank_transfer: "Bank transfer",
};

export function capitalize(s: string) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}
