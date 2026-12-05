<template>
  <div class="rounded-2xl bg-surface p-4">
    <p class="flex items-center gap-2 text-sm">
      <Icon :name="gap > 0 ? 'lucide:truck' : 'lucide:party-popper'" class="h-[18px] w-[18px] shrink-0" :class="gap > 0 ? '' : 'text-tag'" />
      <span v-if="gap > 0">You're <b class="tabular">{{ money(gap) }}</b> away from <b>free delivery</b></span>
      <span v-else><b>Nice!</b> You've unlocked free delivery</span>
    </p>
    <div class="mt-3 h-2 overflow-hidden rounded-full bg-sand">
      <div class="h-full rounded-full bg-tag transition-all duration-500" :style="{ width: `${progress}%` }" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ gap: number; progress: number }>();
</script>
