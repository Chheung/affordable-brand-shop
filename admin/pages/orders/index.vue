<script setup lang="ts">
import type { Paginated } from "~/composables/useApi";

useHead({ title: "Orders · Affordable Brands Admin" });
const { api } = useApi();
const route = useRoute();
const router = useRouter();

const tabs = [
  { key: "", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

const filters = reactive({
  status: (route.query.status as string) || "",
  q: (route.query.q as string) || "",
  payment_status: (route.query.payment_status as string) || "",
  from: (route.query.from as string) || "",
  to: (route.query.to as string) || "",
  page: +(route.query.page || 1),
});
const showFilters = ref(!!(filters.payment_status || filters.from || filters.to));

const query = computed(() => {
  const q: Record<string, any> = { page: filters.page, limit: 20 };
  for (const k of ["status", "q", "payment_status", "from", "to"] as const) if (filters[k]) q[k] = filters[k];
  return q;
});

const { data, pending } = useAsyncData(
  "orders",
  () => api<Paginated<any> & { status_counts: Record<string, number> }>("/admin/orders", { query: query.value }),
  { watch: [query] },
);

watch(query, (q) => {
  const { limit, ...rest } = q;
  router.replace({ query: rest.page === 1 ? { ...rest, page: undefined } : rest });
});
watch(
  () => [filters.status, filters.q, filters.payment_status, filters.from, filters.to],
  () => (filters.page = 1),
);
watch(
  () => route.query.status,
  (s) => {
    if ((s || "") !== filters.status) filters.status = (s as string) || "";
  },
);

const counts = computed(() => data.value?.status_counts || {});
const allCount = computed(() => Object.values(counts.value).reduce((s, n) => s + n, 0));
const activeFilterCount = computed(() => [filters.payment_status, filters.from, filters.to].filter(Boolean).length);

function clearFilters() {
  filters.payment_status = "";
  filters.from = "";
  filters.to = "";
}
</script>

<template>
  <div>
    <PageHeader title="Orders" :subtitle="data ? `${formatNumber(data.meta.total_count)} ${filters.status || 'total'} orders` : ' '" />

    <div class="no-scrollbar -mx-4 mb-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <button
        v-for="t in tabs"
        :key="t.key"
        class="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[13.5px] font-semibold transition"
        :class="filters.status === t.key ? 'border-ink bg-ink text-white' : 'border-line bg-surface text-ink hover:border-ink/30'"
        @click="filters.status = t.key"
      >
        {{ t.label }}
        <span
          class="num rounded-full px-1.5 text-[11.5px]"
          :class="filters.status === t.key ? 'bg-white/15 text-white' : t.key === 'pending' && counts.pending ? 'bg-tag text-white' : 'bg-paper text-muted'"
        >
          {{ t.key ? counts[t.key] || 0 : allCount }}
        </span>
      </button>
    </div>

    <div class="card overflow-hidden">
      <div class="flex flex-col gap-3 border-b border-line p-3 sm:flex-row sm:items-center sm:p-4">
        <SearchInput v-model="filters.q" placeholder="Search code, name, phone or email" class="flex-1" />
        <button class="btn btn-secondary relative" @click="showFilters = !showFilters">
          <Icon name="lucide:sliders-horizontal" class="size-4" /> Filters
          <span v-if="activeFilterCount" class="num grid size-5 place-items-center rounded-full bg-tag text-[11px] text-white">{{ activeFilterCount }}</span>
        </button>
      </div>
      <div v-if="showFilters" class="grid gap-3 border-b border-line bg-paper/50 p-3 sm:grid-cols-4 sm:p-4">
        <div>
          <label class="label" for="pay">Payment</label>
          <select id="pay" v-model="filters.payment_status" class="input">
            <option value="">Any</option>
            <option value="unpaid">Unpaid</option>
            <option value="paid">Paid</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
        <div>
          <label class="label" for="from">From</label>
          <input id="from" v-model="filters.from" type="date" class="input" />
        </div>
        <div>
          <label class="label" for="to">To</label>
          <input id="to" v-model="filters.to" type="date" class="input" />
        </div>
        <div class="flex items-end">
          <button class="btn btn-ghost w-full" :disabled="!activeFilterCount" @click="clearFilters">Clear filters</button>
        </div>
      </div>

      <SkeletonRows v-if="pending && !data" />
      <template v-else-if="data?.results.length">
        <table class="hidden w-full md:table" :class="{ 'opacity-60': pending }">
          <thead class="border-b border-line">
            <tr>
              <th class="th">Order</th>
              <th class="th">Customer</th>
              <th class="th">Status</th>
              <th class="th">Payment</th>
              <th class="th text-right">Items</th>
              <th class="th text-right">Total</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-line">
            <tr
              v-for="o in data.results"
              :key="o.id"
              class="cursor-pointer transition hover:bg-paper/60"
              @click="navigateTo(`/orders/${o.id}`)"
            >
              <td class="td">
                <NuxtLink :to="`/orders/${o.id}`" class="num font-semibold" @click.stop>{{ o.code }}</NuxtLink>
                <p class="num text-[12.5px] text-muted">{{ formatDateTime(o.created_at) }}</p>
              </td>
              <td class="td">
                <p class="font-medium">{{ o.customer_name }}</p>
                <p class="num text-[12.5px] text-muted">{{ o.phone }} · {{ o.city }}</p>
              </td>
              <td class="td"><StatusBadge :status="o.status" /></td>
              <td class="td">
                <StatusBadge :status="o.payment_status" />
                <p class="mt-1 text-[12px] text-muted">{{ PAYMENT_LABEL[o.payment_method] }}</p>
              </td>
              <td class="td num text-right">{{ o.item_count }}</td>
              <td class="td num text-right font-semibold">{{ formatMoney(o.total) }}</td>
            </tr>
          </tbody>
        </table>

        <ul class="divide-y divide-line md:hidden" :class="{ 'opacity-60': pending }">
          <li v-for="o in data.results" :key="o.id">
            <NuxtLink :to="`/orders/${o.id}`" class="block px-4 py-3.5 active:bg-paper">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <p class="truncate font-semibold">{{ o.customer_name }}</p>
                  <p class="num text-[12.5px] text-muted">{{ o.code }} · {{ formatDateTime(o.created_at) }}</p>
                </div>
                <p class="num font-semibold">{{ formatMoney(o.total) }}</p>
              </div>
              <div class="mt-2.5 flex flex-wrap items-center gap-1.5">
                <StatusBadge :status="o.status" />
                <StatusBadge :status="o.payment_status" />
                <span class="ml-auto text-[12px] text-muted">{{ o.item_count }} {{ o.item_count === 1 ? "item" : "items" }} · {{ o.payment_method === "cod" ? "COD" : "Bank" }}</span>
              </div>
            </NuxtLink>
          </li>
        </ul>
      </template>
      <EmptyState v-else title="No orders found" message="Try a different status, search or date range." icon="lucide:receipt-text" />
    </div>

    <AppPagination :meta="data?.meta" @change="(p) => (filters.page = p)" />
  </div>
</template>
