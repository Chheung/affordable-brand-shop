<script setup lang="ts">
const props = defineProps<{ modelValue: string | null | undefined; label?: string; aspect?: "square" | "portrait" }>();
const emit = defineEmits<{ "update:modelValue": [v: string | null] }>();
const { upload } = useApi();
const img = useImg();
const busy = ref(false);
const input = ref<HTMLInputElement>();

async function onFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  (e.target as HTMLInputElement).value = "";
  if (!file) return;
  busy.value = true;
  try {
    const res = await upload(file);
    emit("update:modelValue", res.url);
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="flex items-center gap-4">
    <div
      class="relative grid shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-paper"
      :class="aspect === 'portrait' ? 'h-24 w-20' : 'size-20'"
    >
      <img v-if="props.modelValue" :src="img(props.modelValue)" alt="" class="size-full object-cover" />
      <Icon v-else name="lucide:image" class="size-6 text-muted" />
      <div v-if="busy" class="absolute inset-0 grid place-items-center bg-white/70">
        <Icon name="lucide:loader-circle" class="size-5 animate-spin" />
      </div>
    </div>
    <div class="flex flex-wrap gap-2">
      <button type="button" class="btn btn-secondary btn-sm" :disabled="busy" @click="input?.click()">
        <Icon name="lucide:upload" class="size-4" /> {{ modelValue ? "Replace" : "Upload" }}
      </button>
      <button v-if="modelValue" type="button" class="btn btn-ghost btn-sm text-danger" @click="emit('update:modelValue', null)">
        Remove
      </button>
      <input ref="input" type="file" accept="image/*" class="hidden" @change="onFile" />
    </div>
  </div>
</template>
