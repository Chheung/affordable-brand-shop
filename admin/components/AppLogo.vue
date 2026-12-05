<script setup lang="ts">
withDefaults(defineProps<{ variant?: "full" | "mark"; inverted?: boolean; size?: number }>(), {
  variant: "full",
  inverted: false,
  size: 30,
});
</script>

<template>
  <span class="inline-flex items-center gap-2.5" aria-label="Affordable Brands">
    <svg :width="size" :height="size" viewBox="0 0 32 32" aria-hidden="true" class="shrink-0">
      <path
        d="M4 6a2 2 0 0 1 2-2h11.17a2 2 0 0 1 1.42.59l9.82 9.82a2 2 0 0 1 0 2.83L17.24 28.41a2 2 0 0 1-2.83 0L4.59 18.59A2 2 0 0 1 4 17.17V6z"
        fill="#FF4D1C"
      />
      <circle cx="10" cy="10" r="2.5" :fill="inverted ? '#111111' : '#F5F2EC'" />
    </svg>
    <span
      v-if="variant === 'full'"
      class="font-display text-[13px] leading-[0.9] font-extrabold tracking-[-0.01em] uppercase"
      :class="inverted ? 'text-white' : 'text-ink'"
    >
      Affordable<br />Brands
    </span>
  </span>
</template>
