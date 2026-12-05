<script setup lang="ts">
import type { Paginated } from "~/composables/useApi";

const props = defineProps<{ meta?: Paginated<any>["meta"] | null }>();
const emit = defineEmits<{ change: [page: number] }>();

const range = computed(() => {
  if (!props.meta) return "";
  const { current_page: p, items_per_page: l, total_count: t } = props.meta;
  if (!t) return "No results";
  return `${(p - 1) * l + 1}–${Math.min(p * l, t)} of ${formatNumber(t)}`;
});
</script>

<template>
  <div v-if="meta && meta.total_count > 0" class="flex items-center justify-between gap-3 px-1 pt-4">
    <p class="num text-[13px] text-muted">{{ range }}</p>
    <div v-if="meta.total_pages > 1" class="flex items-center gap-1.5">
      <button
        class="btn btn-secondary btn-sm h-10 w-10 px-0"
        :disabled="meta.current_page <= 1"
        aria-label="Previous page"
        @click="emit('change', meta.current_page - 1)"
      >
        <Icon name="lucide:chevron-left" class="size-4" />
      </button>
      <span class="num min-w-16 text-center text-[13px] font-medium">{{ meta.current_page }} / {{ meta.total_pages }}</span>
      <button
        class="btn btn-secondary btn-sm h-10 w-10 px-0"
        :disabled="meta.current_page >= meta.total_pages"
        aria-label="Next page"
        @click="emit('change', meta.current_page + 1)"
      >
        <Icon name="lucide:chevron-right" class="size-4" />
      </button>
    </div>
  </div>
</template>
