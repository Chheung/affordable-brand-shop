<script setup lang="ts">
import type { Paginated } from "~/composables/useApi";

useHead({ title: "Customers · Affordable Brands Admin" });
const { api } = useApi();
const route = useRoute();
const router = useRouter();

const q = ref((route.query.q as string) || "");
const page = ref(+(route.query.page || 1));
watch(q, () => (page.value = 1));
const query = computed(() => ({ page: page.value, limit: 20, ...(q.value ? { q: q.value } : {}) }));
watch(query, (v) => router.replace({ query: { ...(v.q ? { q: v.q } : {}), ...(v.page > 1 ? { page: v.page } : {}) } }));

const { data, pending } = useAsyncData("customers", () => api<Paginated<any>>("/admin/customers", { query: query.value }), { watch: [query] });

function initials(n: string) {
  return n.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
}
</script>

<template>
  <div>
    <PageHeader title="Customers" :subtitle="data ? `${formatNumber(data.meta.total_count)} registered customers` : ' '" />

    <div class="card overflow-hidden">
      <div class="border-b border-line p-3 sm:p-4">
        <SearchInput v-model="q" placeholder="Search name, email or phone" class="sm:max-w-md" />
      </div>
      <SkeletonRows v-if="pending && !data" />
      <template v-else-if="data?.results.length">
        <table class="hidden w-full md:table" :class="{ 'opacity-60': pending }">
          <thead class="border-b border-line">
            <tr>
              <th class="th">Customer</th>
              <th class="th">Phone</th>
              <th class="th text-right">Orders</th>
              <th class="th text-right">Spent</th>
              <th class="th">Last order</th>
              <th class="th">Joined</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-line">
            <tr v-for="c in data.results" :key="c.id" class="cursor-pointer hover:bg-paper/60" @click="navigateTo(`/customers/${c.id}`)">
              <td class="td">
                <NuxtLink :to="`/customers/${c.id}`" class="flex items-center gap-3" @click.stop>
                  <span class="grid size-9 shrink-0 place-items-center rounded-full bg-sand text-[12.5px] font-bold">{{ initials(c.name) }}</span>
                  <span class="min-w-0">
                    <span class="flex items-center gap-2 font-semibold">{{ c.name }} <StatusBadge v-if="!c.is_active" status="blocked" /></span>
                    <span class="block truncate text-[12.5px] text-muted">{{ c.email }}</span>
                  </span>
                </NuxtLink>
              </td>
              <td class="td num text-muted">{{ c.phone || "—" }}</td>
              <td class="td num text-right">{{ c.order_count }}</td>
              <td class="td num text-right font-semibold">{{ formatMoney(c.total_spent) }}</td>
              <td class="td num text-muted">{{ c.last_order_at ? formatDate(c.last_order_at) : "—" }}</td>
              <td class="td num text-muted">{{ formatDate(c.created_at) }}</td>
            </tr>
          </tbody>
        </table>
        <ul class="divide-y divide-line md:hidden">
          <li v-for="c in data.results" :key="c.id">
            <NuxtLink :to="`/customers/${c.id}`" class="flex items-center gap-3 px-4 py-3.5 active:bg-paper">
              <span class="grid size-10 shrink-0 place-items-center rounded-full bg-sand text-[13px] font-bold">{{ initials(c.name) }}</span>
              <div class="min-w-0 flex-1">
                <p class="flex items-center gap-2 font-semibold"><span class="truncate">{{ c.name }}</span><StatusBadge v-if="!c.is_active" status="blocked" /></p>
                <p class="truncate text-[12.5px] text-muted">{{ c.email }}</p>
              </div>
              <div class="text-right">
                <p class="num text-sm font-semibold">{{ formatMoney(c.total_spent) }}</p>
                <p class="num text-[12px] text-muted">{{ c.order_count }} orders</p>
              </div>
            </NuxtLink>
          </li>
        </ul>
      </template>
      <EmptyState v-else title="No customers found" message="Customers appear here once they create an account." icon="lucide:users" />
    </div>
    <AppPagination :meta="data?.meta" @change="(p) => (page = p)" />
  </div>
</template>
