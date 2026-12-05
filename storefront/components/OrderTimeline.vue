<template>
  <div v-if="status === 'cancelled'" class="flex items-start gap-3 rounded-2xl bg-sand p-4">
    <Icon name="lucide:circle-x" class="mt-0.5 h-5 w-5 shrink-0 text-muted" />
    <div>
      <p class="font-semibold">This order was cancelled</p>
      <p class="mt-0.5 text-sm text-muted">If you paid already, your refund is on its way. Questions? Reply to your confirmation or contact us.</p>
    </div>
  </div>
  <ol v-else class="relative grid grid-cols-4 gap-1">
    <li v-for="(s, i) in steps" :key="s.key" class="relative flex flex-col items-center text-center">
      <span
        v-if="i > 0"
        class="absolute right-1/2 top-[15px] h-[3px] w-full -translate-y-1/2 rounded-full"
        :class="i <= current ? 'bg-ink' : 'bg-line'"
      />
      <span
        class="relative z-10 flex h-[30px] w-[30px] items-center justify-center rounded-full border-[3px] transition"
        :class="
          i < current
            ? 'border-ink bg-ink text-white'
            : i === current
              ? 'border-tag bg-tag text-white ring-4 ring-tag/20'
              : 'border-line bg-surface text-muted'
        "
      >
        <Icon :name="i < current ? 'lucide:check' : s.icon" class="h-3.5 w-3.5" />
      </span>
      <span class="mt-2 text-[11.5px] font-semibold leading-tight" :class="i <= current ? 'text-ink' : 'text-muted'">{{ s.label }}</span>
      <span v-if="at(s.key)" class="mt-0.5 text-[10.5px] text-muted">{{ dateTime(at(s.key)!) }}</span>
    </li>
  </ol>
</template>

<script setup lang="ts">
const props = defineProps<{ status: string; history: { status: string; at: string }[] }>();

const steps = [
  { key: "pending", label: "Placed", icon: "lucide:receipt" },
  { key: "confirmed", label: "Confirmed", icon: "lucide:package-check" },
  { key: "shipped", label: "On the way", icon: "lucide:truck" },
  { key: "delivered", label: "Delivered", icon: "lucide:house" },
];

const current = computed(() => {
  const i = steps.findIndex((s) => s.key === props.status);
  return props.status === "delivered" ? steps.length : i;
});

function at(key: string) {
  return props.history?.find((h) => h.status === key)?.at;
}
</script>
