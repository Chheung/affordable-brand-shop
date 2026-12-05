<script setup lang="ts">
const props = defineProps<{ modelValue: number | null | undefined; placeholder?: string; invalid?: boolean; id?: string }>();
const emit = defineEmits<{ "update:modelValue": [v: number | null] }>();

const fmt = (v: number | null | undefined) => (v == null ? "" : v.toFixed(2));
const text = ref(fmt(props.modelValue));
watch(
  () => props.modelValue,
  (v) => {
    if (v == null && text.value !== "") text.value = "";
    else if (v != null && +text.value !== v) text.value = fmt(v);
  },
);

function onInput(e: Event) {
  const raw = (e.target as HTMLInputElement).value.replace(/[^0-9.]/g, "");
  text.value = raw;
  emit("update:modelValue", raw === "" || isNaN(+raw) ? null : Math.round(+raw * 100) / 100);
}
</script>

<template>
  <div class="relative">
    <span class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted">$</span>
    <input
      :id="id"
      :value="text"
      inputmode="decimal"
      class="input num pl-7"
      :class="{ 'input-error': invalid }"
      :placeholder="placeholder || '0.00'"
      @input="onInput"
      @blur="text = fmt(props.modelValue)"
    />
  </div>
</template>
