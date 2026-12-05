<script setup lang="ts">
defineProps<{ errors?: Record<string, string[]>; name: string }>();
</script>

<template>
  <p v-if="errors?.[name]?.length" class="field-error">{{ errors[name][0] }}</p>
</template>
