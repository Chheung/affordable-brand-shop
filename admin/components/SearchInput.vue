<script setup lang="ts">
const props = withDefaults(defineProps<{ modelValue?: string; placeholder?: string }>(), {
  modelValue: "",
  placeholder: "Search",
});
const emit = defineEmits<{ "update:modelValue": [v: string] }>();

const local = ref(props.modelValue);
let timer: ReturnType<typeof setTimeout> | undefined;
watch(local, (v) => {
  clearTimeout(timer);
  timer = setTimeout(() => emit("update:modelValue", v.trim()), 350);
});
watch(
  () => props.modelValue,
  (v) => {
    if (v !== local.value.trim()) local.value = v;
  },
);
</script>

<template>
  <label class="relative block">
    <Icon name="lucide:search" class="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-muted" />
    <input v-model="local" type="search" class="input pr-9 pl-10" :placeholder="placeholder" />
    <button
      v-if="local"
      type="button"
      class="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-sand"
      aria-label="Clear search"
      @click="local = ''"
    >
      <Icon name="lucide:x" class="size-4" />
    </button>
  </label>
</template>
