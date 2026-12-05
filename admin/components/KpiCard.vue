<script setup lang="ts">
defineProps<{ label: string; value: string; change?: number | null; hint?: string; icon: string; to?: string; accent?: boolean }>();
</script>

<template>
  <component
    :is="to ? resolveComponent('NuxtLink') : 'div'"
    :to="to"
    class="card flex flex-col justify-between gap-4 p-4 sm:p-5"
    :class="to ? 'transition hover:border-ink/30' : ''"
  >
    <div class="flex items-center justify-between gap-2">
      <p class="text-[13px] font-medium text-muted">{{ label }}</p>
      <span class="grid size-8 place-items-center rounded-lg" :class="accent ? 'bg-tag-soft text-tag' : 'bg-paper text-ink'">
        <Icon :name="icon" class="size-4" />
      </span>
    </div>
    <div>
      <p class="num font-display text-[24px] leading-none font-bold tracking-tight sm:text-[28px]">{{ value }}</p>
      <p class="mt-2 flex items-center gap-1.5 text-[12.5px] text-muted">
        <span
          v-if="change != null"
          class="num inline-flex items-center gap-0.5 font-semibold"
          :class="change > 0 ? 'text-success' : change < 0 ? 'text-danger' : 'text-muted'"
        >
          <Icon :name="change > 0 ? 'lucide:trending-up' : change < 0 ? 'lucide:trending-down' : 'lucide:minus'" class="size-3.5" />
          {{ change > 0 ? "+" : "" }}{{ change }}%
        </span>
        <span class="truncate">{{ hint }}</span>
      </p>
    </div>
  </component>
</template>
