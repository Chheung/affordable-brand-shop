<template>
  <span class="inline-flex flex-wrap items-baseline gap-x-2 tabular">
    <span class="font-bold" :class="[onSale ? 'text-tag' : 'text-ink', size === 'lg' ? 'text-[26px] font-display tracking-tight' : 'text-[15px]']">
      {{ money(price) }}
    </span>
    <s v-if="onSale" class="text-muted" :class="size === 'lg' ? 'text-base' : 'text-[13px]'">{{ money(compare) }}</s>
  </span>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{ price: number; compare?: number | null; size?: "md" | "lg" }>(),
  { compare: null, size: "md" },
);
const onSale = computed(() => !!props.compare && props.compare > props.price);
</script>
