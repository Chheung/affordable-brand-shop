<template>
  <div>
    <label v-if="label" :for="id" class="label">
      {{ label }} <span v-if="optional" class="font-normal text-muted">(optional)</span>
    </label>
    <slot :id="id" :invalid="!!error" />
    <p v-if="error" class="mt-1.5 flex items-center gap-1 text-[13px] font-medium text-danger">
      <Icon name="lucide:circle-alert" class="h-3.5 w-3.5 shrink-0" />{{ error }}
    </p>
    <p v-else-if="hint" class="mt-1.5 text-[13px] text-muted">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label?: string; error?: string; hint?: string; optional?: boolean }>();
const id = useId();
</script>
