<template>
  <div class="inline-flex items-center rounded-full border-[1.5px] border-line bg-surface" :class="small ? 'h-9' : 'h-12'">
    <button
      type="button"
      class="flex h-full items-center justify-center rounded-l-full transition hover:bg-sand disabled:opacity-35"
      :class="small ? 'w-9' : 'w-12'"
      :disabled="modelValue <= min"
      :aria-label="modelValue <= 1 && min === 0 ? 'Remove' : 'Decrease quantity'"
      @click="$emit('update:modelValue', modelValue - 1)"
    >
      <Icon :name="modelValue <= 1 && min === 0 ? 'lucide:trash-2' : 'lucide:minus'" class="h-4 w-4" />
    </button>
    <span class="min-w-7 text-center text-[15px] font-semibold tabular" aria-live="polite">{{ modelValue }}</span>
    <button
      type="button"
      class="flex h-full items-center justify-center rounded-r-full transition hover:bg-sand disabled:opacity-35"
      :class="small ? 'w-9' : 'w-12'"
      :disabled="modelValue >= max"
      aria-label="Increase quantity"
      @click="$emit('update:modelValue', modelValue + 1)"
    >
      <Icon name="lucide:plus" class="h-4 w-4" />
    </button>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ modelValue: number; min?: number; max?: number; small?: boolean }>(), {
  min: 1,
  max: 20,
  small: false,
});
defineEmits<{ "update:modelValue": [number] }>();
</script>
