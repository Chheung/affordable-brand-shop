<script setup lang="ts">
const props = defineProps<{ status: string; kind?: "order" | "payment" | "active" }>();

const styles: Record<string, string> = {
  pending: "bg-amber-50 text-warn ring-amber-200",
  confirmed: "bg-blue-50 text-info ring-blue-200",
  shipped: "bg-violet-50 text-violet-700 ring-violet-200",
  delivered: "bg-emerald-50 text-success ring-emerald-200",
  cancelled: "bg-stone-100 text-stone-600 ring-stone-200",
  unpaid: "bg-amber-50 text-warn ring-amber-200",
  paid: "bg-emerald-50 text-success ring-emerald-200",
  refunded: "bg-stone-100 text-stone-600 ring-stone-200",
  active: "bg-emerald-50 text-success ring-emerald-200",
  inactive: "bg-stone-100 text-stone-600 ring-stone-200",
  scheduled: "bg-blue-50 text-info ring-blue-200",
  expired: "bg-stone-100 text-stone-600 ring-stone-200",
  blocked: "bg-red-50 text-danger ring-red-200",
};
const dots: Record<string, string> = {
  pending: "bg-warn",
  confirmed: "bg-info",
  shipped: "bg-violet-600",
  delivered: "bg-success",
  cancelled: "bg-stone-400",
  unpaid: "bg-warn",
  paid: "bg-success",
  refunded: "bg-stone-400",
  active: "bg-success",
  inactive: "bg-stone-400",
  scheduled: "bg-info",
  expired: "bg-stone-400",
  blocked: "bg-danger",
};
const cls = computed(() => styles[props.status] || "bg-stone-100 text-stone-600 ring-stone-200");
</script>

<template>
  <span
    class="inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold whitespace-nowrap ring-1 ring-inset"
    :class="cls"
  >
    <span class="size-1.5 rounded-full" :class="dots[status] || 'bg-stone-400'" />
    {{ capitalize(status) }}
  </span>
</template>
