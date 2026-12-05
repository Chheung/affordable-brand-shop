<script setup lang="ts">
defineProps<{ modelValue: boolean; label?: string; description?: string; disabled?: boolean; ariaLabel?: string }>();
const emit = defineEmits<{ "update:modelValue": [v: boolean] }>();
</script>

<template>
  <label class="flex cursor-pointer items-center justify-between gap-4" :class="{ 'opacity-50': disabled }">
    <span v-if="label || description" class="min-w-0">
      <span class="block text-sm font-medium">{{ label }}</span>
      <span v-if="description" class="block text-[13px] text-muted">{{ description }}</span>
    </span>
    <button
      type="button"
      role="switch"
      :aria-checked="modelValue"
      :aria-label="label || ariaLabel || 'Toggle'"
      :disabled="disabled"
      class="relative h-7 w-12 shrink-0 rounded-full transition-colors"
      :class="modelValue ? 'bg-ink' : 'bg-line'"
      @click.prevent="emit('update:modelValue', !modelValue)"
    >
      <span
        class="absolute top-1 left-1 size-5 rounded-full bg-white shadow-sm transition-transform"
        :class="modelValue ? 'translate-x-5' : ''"
      />
    </button>
  </label>
</template>
