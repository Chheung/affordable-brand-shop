<script setup lang="ts">
useHead({ title: "Dashboard · Affordable Brands Admin" });
const { api } = useApi();
const { user } = useAuth();
const img = useImg();

const { data, pending, refresh } = useAsyncData("dashboard", () => api<any>("/admin/dashboard"));

const greeting = computed(() => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
});

const statusOrder = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const statusColors: Record<string, string> = {
  pending: "#B45309",
  confirmed: "#1D4ED8",
  shipped: "#6D28D9",
  delivered: "#15803D",
  cancelled: "#A8A29E",
};
const statusTotal = computed(() =>
  statusOrder.reduce((s, k) => s + (data.value?.status_counts?.[k] || 0), 0),
);
const last14 = computed(() => (data.value?.sales_by_day || []).reduce((s: number, d: any) => s + d.revenue, 0));
</script>

<template>
  <div>
    <PageHeader :title="`${greeting}, ${(user?.name || user?.username || '').split(' ')[0]}`" subtitle="Here's how the store is doing.">
      <button class="btn btn-secondary btn-sm hidden sm:inline-flex" :disabled="pending" @click="() => refresh()">
        <Icon name="lucide:refresh-cw" class="size-4" :class="{ 'animate-spin': pending }" /> Refresh
      </button>
      <NuxtLink to="/products/new" class="btn btn-primary btn-sm">
        <Icon name="lucide:plus" class="size-4" /> Product
      </NuxtLink>
    </PageHeader>

    <div v-if="!data" class="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
      <div v-for="i in 6" :key="i" class="card h-[118px] animate-pulse bg-surface" />
    </div>

    <template v-else>
      <div class="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Revenue today" :value="formatMoney(data.kpis.revenue_today)" :hint="`${data.kpis.orders_today} ${data.kpis.orders_today === 1 ? 'order' : 'orders'}`" icon="lucide:sun" accent />
        <KpiCard label="Revenue · 30d" :value="formatMoneyCompact(data.kpis.revenue_30d)" :change="data.kpis.revenue_30d_change" hint="vs prior" icon="lucide:wallet" />
        <KpiCard label="Orders · 30d" :value="formatNumber(data.kpis.orders_30d)" :change="data.kpis.orders_30d_change" hint="vs prior" icon="lucide:shopping-bag" />
        <KpiCard label="Avg. order" :value="formatMoney(data.kpis.avg_order_value_30d)" hint="last 30 days" icon="lucide:receipt" />
        <KpiCard label="Pending" :value="formatNumber(data.kpis.pending_orders)" hint="awaiting confirmation" icon="lucide:clock" to="/orders?status=pending" />
        <KpiCard label="Customers" :value="formatNumber(data.kpis.customers_total)" :hint="`+${data.kpis.customers_new_30d} in 30d`" icon="lucide:users" />
      </div>

      <div class="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section class="card p-4 sm:p-5">
          <div class="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 class="section-title">Revenue, last 14 days</h2>
              <p class="mt-0.5 text-[13px] text-muted">Excludes cancelled orders · today in orange</p>
            </div>
            <p class="num font-display text-[20px] font-bold">{{ formatMoney(last14) }}</p>
          </div>
          <RevenueChart :data="data.sales_by_day" />
        </section>

        <section class="card p-4 sm:p-5">
          <h2 class="section-title">Order status</h2>
          <p class="mt-0.5 text-[13px] text-muted">All time · {{ formatNumber(statusTotal) }} orders</p>
          <div class="mt-5 flex h-3 overflow-hidden rounded-full bg-paper">
            <div
              v-for="s in statusOrder"
              v-show="data.status_counts[s]"
              :key="s"
              class="h-full border-r-2 border-surface last:border-r-0"
              :style="{ width: `${((data.status_counts[s] || 0) / (statusTotal || 1)) * 100}%`, background: statusColors[s] }"
            />
          </div>
          <ul class="mt-5 space-y-1">
            <li v-for="s in statusOrder" :key="s">
              <NuxtLink :to="`/orders?status=${s}`" class="-mx-2 flex h-10 items-center gap-3 rounded-lg px-2 text-sm hover:bg-paper">
                <span class="size-2.5 rounded-full" :style="{ background: statusColors[s] }" />
                <span class="flex-1 capitalize">{{ s }}</span>
                <span class="num font-semibold">{{ data.status_counts[s] || 0 }}</span>
                <Icon name="lucide:chevron-right" class="size-4 text-muted" />
              </NuxtLink>
            </li>
          </ul>
        </section>
      </div>

      <div class="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">
        <section class="card overflow-hidden xl:col-span-1">
          <div class="flex items-center justify-between px-4 pt-4 pb-2 sm:px-5">
            <h2 class="section-title">Recent orders</h2>
            <NuxtLink to="/orders" class="text-[13px] font-semibold text-muted hover:text-ink">View all</NuxtLink>
          </div>
          <ul class="divide-y divide-line">
            <li v-for="o in data.recent_orders" :key="o.id">
              <NuxtLink :to="`/orders/${o.id}`" class="flex items-center gap-3 px-4 py-3 hover:bg-paper/60 sm:px-5">
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold">{{ o.customer_name }}</p>
                  <p class="num truncate text-[12.5px] text-muted">{{ o.code }} · {{ formatDateTime(o.created_at) }}</p>
                </div>
                <div class="flex flex-col items-end gap-1">
                  <p class="num text-sm font-semibold">{{ formatMoney(o.total) }}</p>
                  <StatusBadge :status="o.status" />
                </div>
              </NuxtLink>
            </li>
          </ul>
          <EmptyState v-if="!data.recent_orders.length" title="No orders yet" icon="lucide:receipt-text" />
        </section>

        <section class="card overflow-hidden">
          <div class="px-4 pt-4 pb-2 sm:px-5">
            <h2 class="section-title">Top products</h2>
            <p class="text-[13px] text-muted">By units sold, last 30 days</p>
          </div>
          <ol class="divide-y divide-line">
            <li v-for="(p, i) in data.top_products" :key="p.product_id ?? i">
              <component
                :is="p.product_id ? resolveComponent('NuxtLink') : 'div'"
                :to="p.product_id ? `/products/${p.product_id}` : undefined"
                class="flex items-center gap-3 px-4 py-3 hover:bg-paper/60 sm:px-5"
              >
                <span class="num w-4 text-[13px] font-semibold text-muted">{{ i + 1 }}</span>
                <img v-if="p.image_url" :src="img(p.image_url)" alt="" class="size-11 rounded-lg bg-sand object-cover" loading="lazy" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold">{{ p.name }}</p>
                  <p class="truncate text-[12.5px] text-muted">{{ p.brand || "—" }}</p>
                </div>
                <div class="text-right">
                  <p class="num text-sm font-semibold">{{ p.quantity }} sold</p>
                  <p class="num text-[12.5px] text-muted">{{ formatMoney(p.revenue) }}</p>
                </div>
              </component>
            </li>
          </ol>
          <EmptyState v-if="!data.top_products.length" title="No sales yet" icon="lucide:trophy" />
        </section>

        <section class="card overflow-hidden lg:col-span-2 xl:col-span-1">
          <div class="flex items-center justify-between px-4 pt-4 pb-2 sm:px-5">
            <div>
              <h2 class="section-title">Low stock</h2>
              <p class="text-[13px] text-muted">Sizes with 3 or fewer left</p>
            </div>
            <NuxtLink to="/products?status=low_stock" class="text-[13px] font-semibold text-muted hover:text-ink">View all</NuxtLink>
          </div>
          <ul class="divide-y divide-line">
            <li v-for="v in data.low_stock" :key="v.variant_id">
              <NuxtLink :to="`/products/${v.product_id}`" class="flex items-center gap-3 px-4 py-3 hover:bg-paper/60 sm:px-5">
                <img v-if="v.image_url" :src="img(v.image_url)" alt="" class="size-11 rounded-lg bg-sand object-cover" loading="lazy" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold">{{ v.product_name }}</p>
                  <p class="text-[12.5px] text-muted">Size {{ v.variant_name }}</p>
                </div>
                <span
                  class="num rounded-full px-2.5 py-1 text-[12px] font-bold"
                  :class="v.stock === 0 ? 'bg-red-50 text-danger' : 'bg-amber-50 text-warn'"
                >
                  {{ v.stock === 0 ? "Sold out" : `${v.stock} left` }}
                </span>
              </NuxtLink>
            </li>
          </ul>
          <EmptyState v-if="!data.low_stock.length" title="All stocked up" icon="lucide:package-check" />
        </section>
      </div>
    </template>
  </div>
</template>
