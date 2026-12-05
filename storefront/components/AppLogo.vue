<template>
  <span class="inline-flex items-center gap-2 select-none" aria-label="Affordable Brands">
    <svg
      viewBox="0 0 32 32"
      :class="markClass"
      aria-hidden="true"
    >
      <path
        d="M4 6a2 2 0 0 1 2-2h11.17a2 2 0 0 1 1.42.59l9.82 9.82a2 2 0 0 1 0 2.83L17.24 28.41a2 2 0 0 1-2.83 0L4.59 18.59A2 2 0 0 1 4 17.17V6z"
        fill="#FF4D1C"
      />
      <circle cx="10" cy="10" r="2.5" :fill="inverted ? '#111111' : '#F5F2EC'" />
    </svg>
    <span
      v-if="variant === 'full'"
      class="font-display font-extrabold uppercase leading-[0.88] tracking-[-0.01em]"
      :class="[inverted ? 'text-white' : 'text-ink', size === 'lg' ? 'text-[19px]' : 'text-[13.5px]']"
    >
      <span class="block">Affordable</span>
      <span class="block">Brands</span>
    </span>
  </span>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{ variant?: "full" | "mark"; inverted?: boolean; size?: "md" | "lg" }>(),
  { variant: "full", inverted: false, size: "md" },
);
const markClass = computed(() => (props.size === "lg" ? "h-10 w-10" : "h-7 w-7"));
</script>
