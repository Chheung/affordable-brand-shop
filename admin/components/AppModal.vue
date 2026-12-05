<script setup lang="ts">
const props = withDefaults(defineProps<{ open: boolean; title?: string; size?: "sm" | "md" | "lg" }>(), {
  size: "md",
});
const emit = defineEmits<{ close: [] }>();

function onKey(e: KeyboardEvent) {
  if (e.key === "Escape" && props.open) emit("close");
}
onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKey);
  document.body.style.overflow = "";
});
watch(
  () => props.open,
  (v) => (document.body.style.overflow = v ? "hidden" : ""),
);
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="fixed inset-0 z-[80] bg-ink/40 backdrop-blur-[2px]" @click="emit('close')" />
    </Transition>
    <Transition name="sheet">
      <div
        v-if="open"
        class="fixed inset-x-0 bottom-0 z-[90] flex max-h-[92dvh] flex-col rounded-t-[24px] bg-surface sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[85vh] sm:w-full sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[20px]"
        :class="{ 'sm:max-w-md': size === 'sm', 'sm:max-w-lg': size === 'md', 'sm:max-w-2xl': size === 'lg' }"
        role="dialog"
        aria-modal="true"
      >
        <div class="mx-auto mt-2.5 h-1 w-10 rounded-full bg-line sm:hidden" />
        <div class="flex items-center justify-between gap-4 px-5 pt-3 pb-2 sm:px-6 sm:pt-5">
          <h2 class="section-title text-[19px]">{{ title }}</h2>
          <button class="btn-icon -mr-2" aria-label="Close" @click="emit('close')">
            <Icon name="lucide:x" class="size-5" />
          </button>
        </div>
        <div class="flex-1 overflow-y-auto px-5 pb-4 sm:px-6">
          <slot />
        </div>
        <div v-if="$slots.footer" class="flex gap-2 border-t border-line px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)] sm:justify-end sm:px-6 sm:pb-4">
          <slot name="footer" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
