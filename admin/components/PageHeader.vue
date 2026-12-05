<script setup lang="ts">
defineProps<{ title: string; subtitle?: string; back?: string }>();
</script>

<template>
  <div class="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-6">
    <div class="min-w-0">
      <NuxtLink v-if="back" :to="back" class="mb-2 inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-ink">
        <Icon name="lucide:arrow-left" class="size-4" /> Back
      </NuxtLink>
      <h1 class="page-title truncate">{{ title }}</h1>
      <p v-if="subtitle" class="mt-1 text-sm text-muted">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.default" class="flex items-center gap-2">
      <slot />
    </div>
  </div>
</template>
