<script setup lang="ts">
import type { Paginated } from "~/composables/useApi";

useHead({ title: "Products · Affordable Brands Admin" });
const { api } = useApi();
const toast = useToast();
const route = useRoute();
const router = useRouter();
const img = useImg();
const { categories, brands, load } = useCatalogOptions();
onMounted(() => load());

const SORTS: Record<string, { label: string; field: string; dir: string }> = {
  newest: { label: "Newest", field: "created_at", dir: "DESC" },
  price_desc: { label: "Price: high to low", field: "price", dir: "DESC" },
  price_asc: { label: "Price: low to high", field: "price", dir: "ASC" },
  best: { label: "Best selling", field: "sold_count", dir: "DESC" },
  name: { label: "Name A–Z", field: "name", dir: "ASC" },
};
const STATUSES = [
  { key: "", label: "All" },
  { key: "active", label: "Active" },
  { key: "inactive", label: "Hidden" },
  { key: "featured", label: "Featured" },
  { key: "low_stock", label: "Low stock" },
  { key: "out_of_stock", label: "Sold out" },
];

const f = reactive({
  q: (route.query.q as string) || "",
  status: (route.query.status as string) || "",
  category_id: (route.query.category_id as string) || "",
  brand_id: (route.query.brand_id as string) || "",
  sort: (route.query.sort as string) || "newest",
  page: +(route.query.page || 1),
});

const query = computed(() => {
  const s = SORTS[f.sort] || SORTS.newest;
  const q: Record<string, any> = { page: f.page, limit: 20, order_by: s.dir, order_by_field: s.field };
  if (f.q) q.q = f.q;
  if (f.status) q.status = f.status;
  if (f.category_id) q.category_id = f.category_id;
  if (f.brand_id) q.brand_id = f.brand_id;
  return q;
});

const { data, pending, refresh } = useAsyncData("products", () => api<Paginated<any>>("/admin/products", { query: query.value }), {
  watch: [query],
});

watch(
  () => ({ ...f }),
  (v) => {
    router.replace({
      query: Object.fromEntries(
        Object.entries(v).filter(([k, x]) => x && !(k === "page" && x === 1) && !(k === "sort" && x === "newest")),
      ),
    });
  },
);
watch(() => [f.q, f.status, f.category_id, f.brand_id, f.sort], () => (f.page = 1));

const busy = ref<number | null>(null);
async function toggleActive(p: any) {
  busy.value = p.id;
  const next = !p.is_active;
  try {
    await api(`/admin/products/${p.id}`, { method: "PATCH", body: { is_active: next } });
    p.is_active = next;
    toast.success(next ? "Product is live" : "Product hidden from store");
  } finally {
    busy.value = null;
  }
}
</script>

<template>
  <div>
    <PageHeader title="Products" :subtitle="data ? `${formatNumber(data.meta.total_count)} products` : ' '">
      <NuxtLink to="/products/new" class="btn btn-primary"><Icon name="lucide:plus" class="size-4" /> New product</NuxtLink>
    </PageHeader>

    <div class="no-scrollbar -mx-4 mb-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <button
        v-for="s in STATUSES"
        :key="s.key"
        class="inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-[13.5px] font-semibold transition"
        :class="f.status === s.key ? 'border-ink bg-ink text-white' : 'border-line bg-surface hover:border-ink/30'"
        @click="f.status = s.key"
      >
        {{ s.label }}
      </button>
    </div>

    <div class="card overflow-hidden">
      <div class="grid gap-2 border-b border-line p-3 sm:grid-cols-[1fr_180px_180px_190px] sm:p-4">
        <SearchInput v-model="f.q" placeholder="Search products or brands" />
        <select v-model="f.category_id" class="input" aria-label="Category">
          <option value="">All categories</option>
          <option v-for="c in categories" :key="c.id" :value="String(c.id)">{{ c.name }}</option>
        </select>
        <select v-model="f.brand_id" class="input" aria-label="Brand">
          <option value="">All brands</option>
          <option v-for="b in brands" :key="b.id" :value="String(b.id)">{{ b.name }}</option>
        </select>
        <select v-model="f.sort" class="input" aria-label="Sort">
          <option v-for="(s, k) in SORTS" :key="k" :value="k">{{ s.label }}</option>
        </select>
      </div>

      <SkeletonRows v-if="pending && !data" />
      <template v-else-if="data?.results.length">
        <table class="hidden w-full lg:table" :class="{ 'opacity-60': pending }">
          <thead class="border-b border-line">
            <tr>
              <th class="th">Product</th>
              <th class="th">Category</th>
              <th class="th text-right">Price</th>
              <th class="th text-right">Stock</th>
              <th class="th text-right">Sold</th>
              <th class="th text-center">Live</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-line">
            <tr v-for="p in data.results" :key="p.id" class="transition hover:bg-paper/60">
              <td class="td">
                <NuxtLink :to="`/products/${p.id}`" class="flex items-center gap-3">
                  <img v-if="p.images[0]" :src="img(p.images[0])" alt="" class="h-14 w-12 shrink-0 rounded-lg bg-sand object-cover" loading="lazy" />
                  <div v-else class="grid h-14 w-12 shrink-0 place-items-center rounded-lg bg-paper"><Icon name="lucide:image" class="size-4 text-muted" /></div>
                  <div class="min-w-0">
                    <p class="text-[11.5px] font-semibold tracking-wide text-muted uppercase">{{ p.brand?.name || "No brand" }}</p>
                    <p class="line-clamp-1 font-semibold hover:underline">{{ p.name }}</p>
                    <p v-if="p.is_featured" class="mt-0.5 inline-flex items-center gap-1 text-[11.5px] font-semibold text-tag"><Icon name="lucide:star" class="size-3" /> Featured</p>
                  </div>
                </NuxtLink>
              </td>
              <td class="td text-muted">{{ p.category?.name || "—" }}</td>
              <td class="td num text-right">
                <p class="font-semibold">{{ formatMoney(p.price) }}</p>
                <p v-if="p.compare_at_price" class="text-[12px] text-muted line-through">{{ formatMoney(p.compare_at_price) }}</p>
              </td>
              <td class="td num text-right">
                <span v-if="p.total_stock === 0" class="font-semibold text-danger">Sold out</span>
                <span v-else :class="p.low_stock ? 'font-semibold text-warn' : ''">
                  <Icon v-if="p.low_stock" name="lucide:triangle-alert" class="mr-1 size-3.5 align-[-2px]" />{{ p.total_stock }}
                </span>
                <p class="text-[12px] text-muted">{{ p.variants.length }} {{ p.variants.length === 1 ? "variant" : "variants" }}</p>
              </td>
              <td class="td num text-right">{{ formatNumber(p.sold_count) }}</td>
              <td class="td">
                <div class="flex justify-center"><AppToggle :model-value="p.is_active" :disabled="busy === p.id" aria-label="Visible in store" @update:model-value="toggleActive(p)" /></div>
              </td>
            </tr>
          </tbody>
        </table>

        <ul class="divide-y divide-line lg:hidden" :class="{ 'opacity-60': pending }">
          <li v-for="p in data.results" :key="p.id" class="flex gap-3 px-4 py-3.5">
            <NuxtLink :to="`/products/${p.id}`" class="shrink-0">
              <img v-if="p.images[0]" :src="img(p.images[0])" alt="" class="h-[76px] w-16 rounded-lg bg-sand object-cover" loading="lazy" />
              <div v-else class="grid h-[76px] w-16 place-items-center rounded-lg bg-paper"><Icon name="lucide:image" class="size-5 text-muted" /></div>
            </NuxtLink>
            <NuxtLink :to="`/products/${p.id}`" class="min-w-0 flex-1">
              <p class="text-[11px] font-semibold tracking-wide text-muted uppercase">{{ p.brand?.name || "No brand" }}</p>
              <p class="line-clamp-2 text-[14px] leading-snug font-semibold">{{ p.name }}</p>
              <p class="num mt-1 text-[13px]">
                <span class="font-semibold">{{ formatMoney(p.price) }}</span>
                <span v-if="p.compare_at_price" class="ml-1 text-muted line-through">{{ formatMoney(p.compare_at_price) }}</span>
                <span class="mx-1.5 text-line">|</span>
                <span :class="p.total_stock === 0 ? 'font-semibold text-danger' : p.low_stock ? 'font-semibold text-warn' : 'text-muted'">
                  {{ p.total_stock === 0 ? "Sold out" : `${p.total_stock} in stock` }}
                </span>
              </p>
            </NuxtLink>
            <div class="flex items-center">
              <AppToggle :model-value="p.is_active" :disabled="busy === p.id" aria-label="Visible in store" @update:model-value="toggleActive(p)" />
            </div>
          </li>
        </ul>
      </template>
      <EmptyState v-else title="No products match" message="Adjust filters or add a new product." icon="lucide:shirt">
        <NuxtLink to="/products/new" class="btn btn-primary"><Icon name="lucide:plus" class="size-4" /> New product</NuxtLink>
      </EmptyState>
    </div>

    <AppPagination :meta="data?.meta" @change="(p) => (f.page = p)" />
  </div>
</template>
