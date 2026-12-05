<template>
  <div class="container-x pt-4 md:pt-8">
    <!-- Title -->
    <div class="mb-4 md:mb-6">
      <nav class="mb-2 flex items-center gap-1.5 text-xs text-muted" aria-label="Breadcrumb">
        <NuxtLink to="/" class="hover:text-ink">Home</NuxtLink>
        <Icon name="lucide:chevron-right" class="h-3 w-3" />
        <span class="text-ink">{{ heading }}</span>
      </nav>
      <h1 class="text-[34px] font-extrabold leading-none md:text-5xl">{{ heading }}</h1>
      <p v-if="subheading" class="mt-2 max-w-xl text-sm text-muted">{{ subheading }}</p>
    </div>

    <!-- Category chips -->
    <div class="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
      <button class="chip" :class="{ 'is-active': !query.category }" @click="setQuery({ category: undefined })">All</button>
      <button
        v-for="c in categories"
        :key="c.id"
        class="chip"
        :class="{ 'is-active': query.category === c.slug }"
        @click="setQuery({ category: query.category === c.slug ? undefined : c.slug })"
      >
        {{ c.name }}
      </button>
    </div>

    <!-- Toolbar -->
    <div class="sticky top-14 z-30 -mx-4 mb-5 flex items-center gap-2 border-b border-line bg-paper/95 px-4 py-2.5 backdrop-blur-xl md:top-[68px] md:mx-0 md:px-0">
      <button class="chip !h-10" @click="filtersOpen = true">
        <Icon name="lucide:sliders-horizontal" class="h-4 w-4" />
        Filters
        <span v-if="activeFilterCount" class="flex h-5 min-w-5 items-center justify-center rounded-full bg-tag px-1 text-[11px] font-bold text-white">
          {{ activeFilterCount }}
        </span>
      </button>
      <label class="chip relative !h-10 !pr-9">
        <span class="text-muted">Sort:</span>
        <span>{{ sortLabel }}</span>
        <Icon name="lucide:chevron-down" class="pointer-events-none absolute right-3 h-4 w-4" />
        <select
          class="absolute inset-0 cursor-pointer opacity-0"
          :value="query.sort || 'newest'"
          aria-label="Sort products"
          @change="setQuery({ sort: ($event.target as HTMLSelectElement).value })"
        >
          <option v-for="s in sorts" :key="s.value" :value="s.value">{{ s.label }}</option>
        </select>
      </label>
      <p class="ml-auto whitespace-nowrap text-xs font-medium text-muted tabular">
        <template v-if="meta">{{ meta.total_count }} {{ meta.total_count === 1 ? "item" : "items" }}</template>
      </p>
    </div>

    <!-- Active filter pills -->
    <div v-if="activePills.length" class="mb-5 flex flex-wrap gap-2">
      <button
        v-for="p in activePills"
        :key="p.key"
        class="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white"
        @click="setQuery(p.clear)"
      >
        {{ p.label }}
        <Icon name="lucide:x" class="h-3.5 w-3.5" />
      </button>
      <button class="px-2 text-xs font-semibold underline underline-offset-2" @click="clearAll">Clear all</button>
    </div>

    <!-- Grid -->
    <ProductGrid :products="products" :loading="pending" />

    <EmptyState
      v-if="!pending && !products.length"
      icon="lucide:search-x"
      title="Nothing here… yet"
      text="Try removing a filter or searching for something else."
    >
      <button class="btn btn-primary" @click="clearAll">Clear filters</button>
    </EmptyState>

    <!-- Load more -->
    <div v-if="meta && products.length" class="mt-10 flex flex-col items-center gap-3">
      <p class="text-xs font-medium text-muted tabular">Showing {{ products.length }} of {{ meta.total_count }}</p>
      <div class="h-1 w-48 overflow-hidden rounded-full bg-line">
        <div class="h-full rounded-full bg-ink transition-all" :style="{ width: `${(products.length / meta.total_count) * 100}%` }" />
      </div>
      <button v-if="hasMore" class="btn btn-outline mt-2 w-full max-w-xs" :disabled="loadingMore" @click="loadMore">
        <Icon v-if="loadingMore" name="lucide:loader-circle" class="h-4 w-4 animate-spin" />
        {{ loadingMore ? "Loading" : "Load more" }}
      </button>
    </div>

    <!-- Filters sheet -->
    <BottomSheet v-model="filtersOpen" title="Filters">
      <div class="space-y-7 pt-2">
        <div>
          <p class="mb-3 font-semibold">Price</p>
          <div class="mb-3 flex flex-wrap gap-2">
            <button
              v-for="r in priceRanges"
              :key="r.label"
              class="chip"
              :class="{ 'is-active': draft.min_price === r.min && draft.max_price === r.max }"
              @click="Object.assign(draft, { min_price: r.min, max_price: r.max })"
            >
              {{ r.label }}
            </button>
          </div>
          <div class="flex items-center gap-3">
            <input v-model="draft.min_price" type="number" inputmode="decimal" min="0" placeholder="Min $" class="field" aria-label="Minimum price" />
            <span class="text-muted">–</span>
            <input v-model="draft.max_price" type="number" inputmode="decimal" min="0" placeholder="Max $" class="field" aria-label="Maximum price" />
          </div>
        </div>

        <div>
          <p class="mb-3 font-semibold">Brand</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="b in brands || []"
              :key="b.id"
              class="chip"
              :class="{ 'is-active': draft.brands.includes(b.slug) }"
              @click="toggleBrand(b.slug)"
            >
              {{ b.name }}
            </button>
          </div>
        </div>

        <div class="space-y-1">
          <label v-for="t in toggles" :key="t.key" class="flex cursor-pointer items-center justify-between py-2">
            <span>
              <span class="block font-semibold">{{ t.label }}</span>
              <span class="block text-sm text-muted">{{ t.text }}</span>
            </span>
            <input v-model="draft[t.key]" type="checkbox" class="peer sr-only" />
            <span class="relative h-7 w-12 shrink-0 rounded-full bg-line transition peer-checked:bg-ink after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
          </label>
        </div>
      </div>
      <template #footer>
        <div class="flex gap-3">
          <button class="btn btn-ghost flex-1" @click="resetDraft">Reset</button>
          <button class="btn btn-primary flex-[2]" @click="applyFilters">Show results</button>
        </div>
      </template>
    </BottomSheet>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const { api } = useApi();
const categories = useCategories();

const sorts = [
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Best selling" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];
const priceRanges = [
  { label: "Under $10", min: "", max: "10" },
  { label: "$10 – $20", min: "10", max: "20" },
  { label: "$20 – $50", min: "20", max: "50" },
  { label: "$50+", min: "50", max: "" },
];
const toggles = [
  { key: "on_sale" as const, label: "On sale", text: "Only show marked-down items" },
  { key: "in_stock" as const, label: "In stock", text: "Hide sold-out items" },
];

const query = computed(() => route.query as Record<string, string | undefined>);
const PAGE_SIZE = 24;

const { data: brands } = await useAsyncData("brands", () => api<any[]>("/public/brands"));

const page = ref(1);
const products = ref<any[]>([]);
const meta = ref<any>(null);
const loadingMore = ref(false);

function params(p: number) {
  const q = query.value;
  return {
    page: p,
    limit: PAGE_SIZE,
    ...(q.q ? { q: q.q } : {}),
    ...(q.category ? { category: q.category } : {}),
    ...(q.brand ? { brand: q.brand } : {}),
    ...(q.min_price ? { min_price: q.min_price } : {}),
    ...(q.max_price ? { max_price: q.max_price } : {}),
    ...(q.on_sale === "true" ? { on_sale: "true" } : {}),
    ...(q.in_stock === "true" ? { in_stock: "true" } : {}),
    sort: q.sort || "newest",
  };
}

const { data, pending } = await useAsyncData(
  "shop",
  () => api<any>("/public/products", { query: params(1) }),
  { watch: [query] },
);

watch(
  data,
  (d) => {
    page.value = 1;
    products.value = d?.results || [];
    meta.value = d?.meta || null;
  },
  { immediate: true },
);

const hasMore = computed(() => meta.value && page.value < meta.value.total_pages);

async function loadMore() {
  loadingMore.value = true;
  try {
    const next = await api<any>("/public/products", { query: params(page.value + 1) });
    page.value += 1;
    const seen = new Set(products.value.map((p) => p.id));
    products.value.push(...next.results.filter((p: any) => !seen.has(p.id)));
    meta.value = next.meta;
  } finally {
    loadingMore.value = false;
  }
}

function setQuery(patch: Record<string, string | undefined>) {
  const next: Record<string, string> = {};
  for (const [k, v] of Object.entries({ ...query.value, ...patch })) {
    if (v !== undefined && v !== "" && v !== null) next[k] = v as string;
  }
  navigateTo({ path: "/shop", query: next }, { replace: true });
}

function clearAll() {
  navigateTo({ path: "/shop", query: query.value.q ? { q: query.value.q } : {} });
}

/* ------------------------------------------------------ */
/*                       Filter sheet                     */
/* ------------------------------------------------------ */
const filtersOpen = ref(false);
const draft = reactive({
  min_price: "",
  max_price: "",
  brands: [] as string[],
  on_sale: false,
  in_stock: false,
});

function syncDraft() {
  draft.min_price = query.value.min_price || "";
  draft.max_price = query.value.max_price || "";
  draft.brands = query.value.brand ? query.value.brand.split(",") : [];
  draft.on_sale = query.value.on_sale === "true";
  draft.in_stock = query.value.in_stock === "true";
}
watch(filtersOpen, (open) => open && syncDraft());

function toggleBrand(slug: string) {
  draft.brands = draft.brands.includes(slug) ? draft.brands.filter((b) => b !== slug) : [...draft.brands, slug];
}

function resetDraft() {
  Object.assign(draft, { min_price: "", max_price: "", brands: [], on_sale: false, in_stock: false });
}

function applyFilters() {
  setQuery({
    min_price: draft.min_price ? String(draft.min_price) : undefined,
    max_price: draft.max_price ? String(draft.max_price) : undefined,
    brand: draft.brands.length ? draft.brands.join(",") : undefined,
    on_sale: draft.on_sale ? "true" : undefined,
    in_stock: draft.in_stock ? "true" : undefined,
  });
  filtersOpen.value = false;
}

/* ------------------------------------------------------ */
/*                         Labels                         */
/* ------------------------------------------------------ */
const currentCategory = computed(() => categories.value.find((c) => c.slug === query.value.category));
const selectedBrands = computed(() =>
  (query.value.brand?.split(",") || []).map((s) => brands.value?.find((b) => b.slug === s)).filter(Boolean),
);

const heading = computed(() => {
  if (query.value.q) return `“${query.value.q}”`;
  if (currentCategory.value) return currentCategory.value.name;
  if (selectedBrands.value.length === 1) return selectedBrands.value[0].name;
  if (query.value.on_sale === "true") return "Deals";
  if (query.value.sort === "newest" && Object.keys(query.value).length === 1) return "New in";
  if (query.value.sort === "popular" && Object.keys(query.value).length === 1) return "Best sellers";
  return "Shop all";
});

const subheading = computed(() => {
  if (query.value.q) return "Search results";
  if (selectedBrands.value.length === 1 && !currentCategory.value) return selectedBrands.value[0].description;
  return currentCategory.value?.description || "";
});

const sortLabel = computed(() => sorts.find((s) => s.value === (query.value.sort || "newest"))?.label);

const activePills = computed(() => {
  const q = query.value;
  const pills: { key: string; label: string; clear: Record<string, undefined> }[] = [];
  if (q.q) pills.push({ key: "q", label: `Search: ${q.q}`, clear: { q: undefined } });
  if (q.min_price || q.max_price) {
    const label = q.min_price && q.max_price ? `$${q.min_price} – $${q.max_price}` : q.min_price ? `From $${q.min_price}` : `Under $${q.max_price}`;
    pills.push({ key: "price", label, clear: { min_price: undefined, max_price: undefined } });
  }
  selectedBrands.value.forEach((b: any) =>
    pills.push({
      key: `b-${b.slug}`,
      label: b.name,
      clear: { brand: (q.brand!.split(",").filter((s) => s !== b.slug).join(",") || undefined) as undefined },
    }),
  );
  if (q.on_sale === "true") pills.push({ key: "sale", label: "On sale", clear: { on_sale: undefined } });
  if (q.in_stock === "true") pills.push({ key: "stock", label: "In stock", clear: { in_stock: undefined } });
  return pills;
});

const activeFilterCount = computed(() => activePills.value.filter((p) => p.key !== "q").length);

useSeoMeta({
  title: () => heading.value.replace(/[“”]/g, ""),
  description: () => subheading.value || "Shop real brands at fair prices.",
});
</script>
