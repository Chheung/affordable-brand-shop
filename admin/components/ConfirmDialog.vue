<script setup lang="ts">
withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    message?: string;
    confirmText?: string;
    danger?: boolean;
    loading?: boolean;
  }>(),
  { confirmText: "Confirm", danger: false, loading: false },
);
const emit = defineEmits<{ close: []; confirm: [] }>();
</script>

<template>
  <AppModal :open="open" :title="title" size="sm" @close="emit('close')">
    <p v-if="message" class="text-[15px] leading-relaxed text-muted">{{ message }}</p>
    <slot />
    <template #footer>
      <button class="btn btn-secondary flex-1 sm:flex-none" @click="emit('close')">Cancel</button>
      <button
        class="btn flex-1 sm:flex-none"
        :class="danger ? 'btn-danger' : 'btn-primary'"
        :disabled="loading"
        @click="emit('confirm')"
      >
        <Icon v-if="loading" name="lucide:loader-circle" class="size-4 animate-spin" />
        {{ confirmText }}
      </button>
    </template>
  </AppModal>
</template>
