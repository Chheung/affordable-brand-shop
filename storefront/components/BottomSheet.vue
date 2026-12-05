<template>
  <Teleport to="body">
    <Transition name="sheet-bg">
      <div v-if="modelValue" class="fixed inset-0 z-50 bg-ink/45 backdrop-blur-[2px]" @click="close" />
    </Transition>
    <Transition :name="side === 'left' ? 'drawer' : 'sheet'">
      <div
        v-if="modelValue"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
        class="fixed z-50 flex flex-col bg-paper shadow-2xl"
        :class="
          side === 'left'
            ? 'inset-y-0 left-0 w-[86%] max-w-sm'
            : 'inset-x-0 bottom-0 max-h-[88vh] rounded-t-[28px] md:inset-x-auto md:left-1/2 md:bottom-auto md:top-1/2 md:w-full md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[28px]'
        "
      >
        <div v-if="side !== 'left'" class="flex justify-center pt-2.5 md:hidden">
          <span class="h-1.5 w-10 rounded-full bg-line" />
        </div>
        <div class="flex items-center justify-between px-5 pb-2 pt-3 md:pt-5" :class="side === 'left' ? 'pt-safe' : ''">
          <slot name="header">
            <h2 class="text-xl font-bold">{{ title }}</h2>
          </slot>
          <button class="icon-btn -mr-2.5" aria-label="Close" @click="close">
            <Icon name="lucide:x" class="h-[22px] w-[22px]" />
          </button>
        </div>
        <div class="flex-1 overflow-y-auto overscroll-contain px-5 pb-4">
          <slot />
        </div>
        <div v-if="$slots.footer" class="border-t border-line px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <slot name="footer" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{ modelValue: boolean; title?: string; side?: "bottom" | "left" }>(),
  { title: "", side: "bottom" },
);
const emit = defineEmits<{ "update:modelValue": [boolean] }>();

function close() {
  emit("update:modelValue", false);
}

function onKey(e: KeyboardEvent) {
  if (e.key === "Escape") close();
}

watch(
  () => props.modelValue,
  (open) => {
    if (!import.meta.client) return;
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) window.addEventListener("keydown", onKey);
    else window.removeEventListener("keydown", onKey);
  },
);

onBeforeUnmount(() => {
  if (!import.meta.client) return;
  document.documentElement.style.overflow = "";
  window.removeEventListener("keydown", onKey);
});
</script>

<style scoped>
.sheet-bg-enter-active,
.sheet-bg-leave-active {
  transition: opacity 0.25s ease;
}
.sheet-bg-enter-from,
.sheet-bg-leave-to {
  opacity: 0;
}
.sheet-enter-active,
.sheet-leave-active,
.drawer-enter-active,
.drawer-leave-active {
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s;
}
.sheet-enter-from,
.sheet-leave-to {
  transform: translateY(100%);
}
.drawer-enter-from,
.drawer-leave-to {
  transform: translateX(-100%);
}
@media (min-width: 768px) {
  .sheet-enter-from,
  .sheet-leave-to {
    transform: translate(-50%, -46%);
    opacity: 0;
  }
}
</style>
