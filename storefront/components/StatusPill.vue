<template>
  <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold" :class="tone">
    <span class="h-1.5 w-1.5 rounded-full bg-current" />
    {{ ORDER_STATUS_LABEL[status] || status }}
  </span>
</template>

<script setup lang="ts">
const props = defineProps<{ status: string }>();
const tone = computed(
  () =>
    ({
      pending: "bg-warn-soft text-warn",
      confirmed: "bg-info-soft text-info",
      shipped: "bg-[#f1ecfd] text-[#6d28d9]",
      delivered: "bg-success-soft text-success",
      cancelled: "bg-sand text-muted",
    })[props.status] || "bg-sand text-muted",
);
</script>
