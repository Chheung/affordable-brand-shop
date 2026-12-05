<template>
  <dl class="space-y-2.5 text-[15px]">
    <div class="flex justify-between">
      <dt class="text-muted">Subtotal</dt>
      <dd class="font-medium tabular">{{ money(subtotal) }}</dd>
    </div>
    <div v-if="savings > 0" class="flex justify-between text-tag">
      <dt>You're saving</dt>
      <dd class="font-semibold tabular">−{{ money(savings) }}</dd>
    </div>
    <div v-if="discount > 0" class="flex justify-between text-success">
      <dt class="flex items-center gap-1.5">
        Promo <span v-if="couponCode" class="rounded-md bg-success-soft px-1.5 py-0.5 text-xs font-bold">{{ couponCode }}</span>
      </dt>
      <dd class="font-semibold tabular">−{{ money(discount) }}</dd>
    </div>
    <div class="flex justify-between">
      <dt class="text-muted">Delivery</dt>
      <dd class="font-medium tabular" :class="{ 'text-success': shipping === 0 }">{{ shipping === 0 ? "Free" : money(shipping) }}</dd>
    </div>
    <div class="flex items-baseline justify-between border-t border-line pt-3">
      <dt class="font-semibold">Total</dt>
      <dd class="font-display text-2xl font-bold tabular">{{ money(total) }}</dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    subtotal: number;
    shipping: number;
    total: number;
    discount?: number;
    savings?: number;
    couponCode?: string | null;
  }>(),
  { discount: 0, savings: 0, couponCode: null },
);
</script>
