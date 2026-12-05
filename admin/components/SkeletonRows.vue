<script setup lang="ts">
withDefaults(defineProps<{ rows?: number }>(), { rows: 6 });
</script>

<template>
  <div class="divide-y divide-line">
    <div v-for="i in rows" :key="i" class="flex items-center gap-4 px-4 py-4">
      <div class="size-11 shrink-0 animate-pulse rounded-xl bg-sand" />
      <div class="flex-1 space-y-2">
        <div class="h-3.5 w-2/5 animate-pulse rounded bg-sand" />
        <div class="h-3 w-1/4 animate-pulse rounded bg-sand/70" />
      </div>
      <div class="h-3.5 w-16 animate-pulse rounded bg-sand" />
    </div>
  </div>
</template>
