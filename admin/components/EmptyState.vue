<script setup lang="ts">
defineProps<{ icon?: string; title: string; message?: string }>();
</script>

<template>
  <div class="flex flex-col items-center px-6 py-14 text-center">
    <div class="mb-4 grid size-14 place-items-center rounded-2xl bg-paper">
      <Icon :name="icon || 'lucide:inbox'" class="size-6 text-muted" />
    </div>
    <p class="font-display text-[17px] font-bold">{{ title }}</p>
    <p v-if="message" class="mt-1 max-w-xs text-sm text-muted">{{ message }}</p>
    <div v-if="$slots.default" class="mt-5"><slot /></div>
  </div>
</template>
