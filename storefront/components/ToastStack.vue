<template>
  <div class="pointer-events-none fixed inset-x-0 top-3 z-[60] flex flex-col items-center gap-2 px-4 pt-safe">
    <TransitionGroup name="toast">
      <div
        v-for="t in toasts"
        :key="t.id"
        role="status"
        class="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-xl shadow-ink/20"
      >
        <span
          class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
          :class="t.type === 'error' ? 'bg-danger' : t.type === 'success' ? 'bg-success' : 'bg-white/15'"
        >
          <Icon :name="t.type === 'error' ? 'lucide:x' : t.type === 'success' ? 'lucide:check' : 'lucide:info'" class="h-3.5 w-3.5" />
        </span>
        <span class="flex-1 font-medium leading-snug">{{ t.message }}</span>
        <NuxtLink v-if="t.action" :to="t.action.to" class="shrink-0 font-semibold text-tag underline-offset-2 hover:underline" @click="dismiss(t.id)">
          {{ t.action.label }}
        </NuxtLink>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
const { toasts, dismiss } = useToast();
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-12px) scale(0.97);
}
</style>
