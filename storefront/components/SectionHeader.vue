<template>
  <div class="mb-4 flex items-end justify-between gap-4 md:mb-6">
    <div>
      <p v-if="eyebrow" class="eyebrow mb-1">{{ eyebrow }}</p>
      <h2 class="text-[26px] font-bold leading-[1.05] md:text-4xl">
        <slot>{{ title }}</slot>
      </h2>
    </div>
    <NuxtLink
      v-if="to"
      :to="to"
      class="group flex shrink-0 items-center gap-1 text-sm font-semibold md:mr-28"
    >
      {{ linkLabel }}
      <Icon name="lucide:arrow-right" class="h-4 w-4 transition group-hover:translate-x-0.5" />
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ title?: string; eyebrow?: string; to?: string; linkLabel?: string }>(), {
  linkLabel: "See all",
});
</script>
