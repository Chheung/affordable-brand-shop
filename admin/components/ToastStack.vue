<script setup lang="ts">
const { toasts, dismiss } = useToast();
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+84px)] z-[100] flex flex-col-reverse items-center gap-2 px-4 sm:top-0 sm:bottom-auto sm:flex-col sm:items-end sm:pt-5 sm:pr-6"
    aria-live="polite"
  >
    <TransitionGroup name="toast">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)]"
      >
        <Icon
          :name="t.type === 'success' ? 'lucide:circle-check' : 'lucide:circle-alert'"
          class="mt-0.5 size-[18px] shrink-0"
          :class="t.type === 'success' ? 'text-emerald-400' : 'text-tag'"
        />
        <p class="flex-1 leading-snug">{{ t.message }}</p>
        <button class="-mr-1 text-white/60 hover:text-white" aria-label="Dismiss" @click="dismiss(t.id)">
          <Icon name="lucide:x" class="size-4" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
