<template>
  <div class="flex flex-col items-center px-6 py-16 text-center">
    <div class="relative mb-6">
      <div class="flex h-20 w-20 items-center justify-center rounded-[26px] bg-sand">
        <Icon :name="icon" class="h-9 w-9 text-ink" />
      </div>
      <span class="absolute -right-1.5 -top-1.5 h-5 w-5 rounded-full border-4 border-paper bg-tag" />
    </div>
    <h2 class="text-2xl font-bold">{{ title }}</h2>
    <p v-if="text" class="mt-2 max-w-xs text-[15px] leading-relaxed text-muted">{{ text }}</p>
    <div class="mt-6"><slot /></div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ icon: string; title: string; text?: string }>();
</script>
