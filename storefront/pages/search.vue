<template>
  <div class="container-x pt-4 md:pt-8">
    <form class="relative" role="search" @submit.prevent="commit">
      <Icon name="lucide:search" class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
      <input
        ref="input"
        v-model="q"
        type="search"
        enterkeyhint="search"
        placeholder="Search products, brands, categories"
        class="field !h-14 !rounded-2xl !pl-12 !pr-12 !text-[17px]"
        aria-label="Search"
      />
      <button v-if="q" type="button" class="icon-btn absolute right-1.5 top-1/2 -translate-y-1/2" aria-label="Clear" @click="q = ''">
        <Icon name="lucide:x" class="h-5 w-5" />
      </button>
    </form>

    <div v-if="!term" class="mt-8 space-y-8">
      <div v-if="recent.length">
        <div class="mb-3 flex items-center justify-between">
          <p class="eyebrow">Recent searches</p>
          <button class="text-xs font-semibold text-muted hover:text-ink" @click="clearRecent">Clear</button>
        </div>
        <div class="flex flex-wrap gap-2">
          <button v-for="r in recent" :key="r" class="chip" @click="q = r">
            <Icon name="lucide:history" class="h-3.5 w-3.5 text-muted" />{{ r }}
          </button>
        </div>
      </div>
      <div>
        <p class="eyebrow mb-3">Popular right now</p>
        <div class="flex flex-wrap gap-2">
          <button v-for="t in popular" :key="t" class="chip" @click="q = t">
            <Icon name="lucide:trending-up" class="h-3.5 w-3.5 text-tag" />{{ t }}
          </button>
        </div>
      </div>
      <div>
        <p class="eyebrow mb-3">Browse categories</p>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <NuxtLink
            v-for="c in categories"
            :key="c.id"
            :to="{ path: '/shop', query: { category: c.slug } }"
            class="group relative aspect-[5/3] overflow-hidden rounded-2xl bg-sand"
          >
            <img :src="img(c.image_url, 400)" :alt="c.name" class="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
            <span class="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
            <span class="absolute bottom-2.5 left-3 font-display text-[17px] font-bold text-white">{{ c.name }}</span>
          </NuxtLink>
        </div>
      </div>
    </div>

    <div v-else class="mt-6">
      <div class="mb-4 flex items-center justify-between">
        <p class="text-sm text-muted">
          <template v-if="loading">Searching…</template>
          <template v-else>{{ total }} {{ total === 1 ? "result" : "results" }} for <b class="text-ink">“{{ term }}”</b></template>
        </p>
        <NuxtLink v-if="total > results.length" :to="{ path: '/shop', query: { q: term } }" class="text-sm font-semibold" @click="saveRecent(term)">
          See all
        </NuxtLink>
      </div>
      <ProductGrid :products="results" :loading="loading" :skeletons="4" />
      <EmptyState v-if="!loading && !results.length" icon="lucide:search-x" title="No matches" text="Try a different word — like “tee”, “denim” or a brand name." />
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({ title: "Search" });
const RECENT_KEY = "ab_recent_searches";
const { api } = useApi();
const { img } = useImg();
const categories = useCategories();

const input = ref<HTMLInputElement>();
const q = ref("");
const term = ref("");
const results = ref<any[]>([]);
const total = ref(0);
const loading = ref(false);
const recent = ref<string[]>([]);
const popular = ["Tee", "Sneakers", "Jeans", "Hoodie", "Backpack", "Sunglasses"];

let timer: ReturnType<typeof setTimeout> | undefined;
let seq = 0;

watch(q, (v) => {
  clearTimeout(timer);
  timer = setTimeout(() => search(v.trim()), 280);
});

async function search(value: string) {
  term.value = value;
  if (!value) return;
  const id = ++seq;
  loading.value = true;
  try {
    const res = await api<any>("/public/products", { query: { q: value, limit: 12, sort: "popular" } });
    if (id !== seq) return;
    results.value = res.results;
    total.value = res.meta.total_count;
  } finally {
    if (id === seq) loading.value = false;
  }
}

function saveRecent(v: string) {
  if (!v) return;
  recent.value = [v, ...recent.value.filter((r) => r.toLowerCase() !== v.toLowerCase())].slice(0, 8);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent.value));
}

function commit() {
  const v = q.value.trim();
  if (!v) return;
  saveRecent(v);
  input.value?.blur();
  navigateTo({ path: "/shop", query: { q: v } });
}

function clearRecent() {
  recent.value = [];
  localStorage.removeItem(RECENT_KEY);
}

onMounted(() => {
  try {
    recent.value = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
  } catch {
    recent.value = [];
  }
  input.value?.focus();
});
</script>
