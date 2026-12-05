<script setup lang="ts">
interface Day {
  date: string;
  revenue: number;
  orders: number;
}
const props = defineProps<{ data: Day[] }>();

const wrap = ref<HTMLElement>();
const W = ref(640);
const H = computed(() => (W.value < 500 ? 200 : 240));
const PAD = { top: 12, right: 18, bottom: 26, left: 44 };
const plotW = computed(() => W.value - PAD.left - PAD.right);
const plotH = computed(() => H.value - PAD.top - PAD.bottom);

let ro: ResizeObserver | undefined;
onMounted(() => {
  ro = new ResizeObserver(([e]) => (W.value = Math.max(280, Math.round(e.contentRect.width))));
  if (wrap.value) ro.observe(wrap.value);
});
onBeforeUnmount(() => ro?.disconnect());

const active = ref<number | null>(null);

function niceMax(v: number) {
  if (v <= 0) return 100;
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / exp;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * exp;
}

const max = computed(() => niceMax(Math.max(...props.data.map((d) => d.revenue), 0)));
const ticks = computed(() => [0, 0.25, 0.5, 0.75, 1].map((t) => t * max.value));
const band = computed(() => plotW.value / Math.max(props.data.length, 1));
const labelStep = computed(() => Math.max(1, Math.ceil(46 / band.value)));
const barW = computed(() => Math.min(24, band.value - 6));

const bars = computed(() =>
  props.data.map((d, i) => {
    const h = max.value ? (d.revenue / max.value) * plotH.value : 0;
    const x = PAD.left + i * band.value + (band.value - barW.value) / 2;
    return { ...d, i, x, y: PAD.top + plotH.value - h, h, isToday: i === props.data.length - 1 };
  }),
);

function barPath(x: number, y: number, w: number, h: number) {
  if (h <= 0) return "";
  const r = Math.min(4, h, w / 2);
  const b = y + h;
  return `M${x},${b} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${b} Z`;
}

const dayLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
function parse(d: string) {
  const [y, m, dd] = d.split("-").map(Number);
  return new Date(y, m - 1, dd);
}
function axisMoney(v: number) {
  return v >= 1000 ? `$${Math.round(v / 100) / 10}K` : `$${Math.round(v)}`;
}

const tip = computed(() => (active.value == null ? null : bars.value[active.value]));
const tipLeft = computed(() => {
  if (!tip.value) return "0%";
  const pct = ((tip.value.x + barW.value / 2) / W.value) * 100;
  return `${Math.min(Math.max(pct, 14), 86)}%`;
});
const total = computed(() => props.data.reduce((s, d) => s + d.revenue, 0));
</script>

<template>
  <div>
    <div ref="wrap" class="relative" @mouseleave="active = null">
      <svg :viewBox="`0 0 ${W} ${H}`" :width="W" :height="H" class="block" role="img" :aria-label="`Revenue for the last ${data.length} days, total ${formatMoney(total)}`">
        <g>
          <g v-for="t in ticks" :key="t">
            <line :x1="PAD.left" :x2="W - PAD.right" :y1="PAD.top + plotH - (t / max) * plotH" :y2="PAD.top + plotH - (t / max) * plotH" stroke="#ECE6DC" stroke-width="1" />
            <text :x="PAD.left - 8" :y="PAD.top + plotH - (t / max) * plotH + 4" text-anchor="end" class="num fill-muted text-[11px]">{{ axisMoney(t) }}</text>
          </g>
        </g>
        <g v-for="b in bars" :key="b.date">
          <rect
            :x="PAD.left + b.i * band"
            :y="PAD.top"
            :width="band"
            :height="plotH"
            :fill="active === b.i ? '#F5F2EC' : 'transparent'"
            class="cursor-pointer"
            @mouseenter="active = b.i"
            @click="active = active === b.i ? null : b.i"
          />
          <path :d="barPath(b.x, b.y, barW, b.h)" :fill="b.isToday ? '#FF4D1C' : active === b.i ? '#111111' : '#3A3632'" class="pointer-events-none transition-colors" />
          <text
            v-if="(data.length - 1 - b.i) % labelStep === 0"
            :x="b.x + barW / 2"
            :y="H - 8"
            text-anchor="middle"
            class="num text-[11px]"
            :class="b.isToday ? 'fill-ink font-semibold' : 'fill-muted'"
          >
            {{ b.isToday ? "Today" : dayLabel.format(parse(b.date)) }}
          </text>
        </g>
        <line :x1="PAD.left" :x2="W - PAD.right" :y1="PAD.top + plotH" :y2="PAD.top + plotH" stroke="#E2DCD1" stroke-width="1" />
      </svg>

      <div
        v-if="tip"
        class="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl bg-ink px-3 py-2 text-white shadow-lg"
        :style="{ left: tipLeft }"
      >
        <p class="text-[11.5px] whitespace-nowrap text-white/60">{{ weekday.format(parse(tip.date)) }}</p>
        <p class="num text-[15px] font-semibold whitespace-nowrap">{{ formatMoney(tip.revenue) }}</p>
        <p class="num text-[11.5px] whitespace-nowrap text-white/60">{{ tip.orders }} {{ tip.orders === 1 ? "order" : "orders" }}</p>
      </div>
    </div>

    <table class="sr-only">
      <caption>Daily revenue</caption>
      <thead><tr><th>Date</th><th>Revenue</th><th>Orders</th></tr></thead>
      <tbody>
        <tr v-for="d in data" :key="d.date"><td>{{ d.date }}</td><td>{{ formatMoney(d.revenue) }}</td><td>{{ d.orders }}</td></tr>
      </tbody>
    </table>
  </div>
</template>
