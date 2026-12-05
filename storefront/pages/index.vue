<template>
  <div>
    <!-- HERO -->
    <section class="container-x pt-3 md:pt-6">
      <div class="relative overflow-hidden rounded-[28px] bg-ink text-white md:grid md:min-h-[540px] md:grid-cols-2">
        <div class="relative h-[300px] md:order-2 md:h-full">
          <img
            :src="heroImage"
            alt="Racks of colourful branded clothing"
            class="h-full w-full object-cover"
            fetchpriority="high"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent md:bg-gradient-to-r md:from-ink md:via-transparent" />
          <div
            class="absolute right-4 top-4 flex h-[92px] w-[92px] rotate-[10deg] flex-col items-center justify-center rounded-full bg-tag text-center shadow-lg shadow-black/20 md:right-8 md:top-8 md:h-28 md:w-28"
          >
            <span class="text-[10px] font-bold uppercase tracking-[0.14em] text-white/85">From</span>
            <span class="font-display text-[26px] font-extrabold leading-none md:text-[32px]">$8.90</span>
          </div>
        </div>
        <div class="relative -mt-16 px-5 pb-7 md:order-1 md:mt-0 md:flex md:flex-col md:justify-center md:px-14 md:py-14">
          <p class="mb-3 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/70">
            <span class="h-1.5 w-1.5 rounded-full bg-tag" /> New season, small prices
          </p>
          <h1 class="font-display text-[44px] font-extrabold leading-[0.92] tracking-[-0.035em] md:text-[76px]">
            Real brands.<br />
            <span class="relative inline-block text-tag">Fair prices.</span>
          </h1>
          <p class="mt-4 max-w-sm text-[15px] leading-relaxed text-white/70 md:text-base">
            Tees, denim, sneakers and bags you actually want — without the markup. Pay cash on delivery.
          </p>
          <div class="mt-6 flex gap-3">
            <NuxtLink to="/shop?sort=newest" class="btn btn-accent flex-1 md:flex-none">Shop new in</NuxtLink>
            <NuxtLink to="/shop?on_sale=true" class="btn flex-1 border-[1.5px] border-white/25 text-white hover:bg-white hover:text-ink md:flex-none">
              View deals
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- PERKS -->
    <section class="container-x mt-4">
      <ul class="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:px-0">
        <li v-for="p in perks" :key="p.title" class="flex shrink-0 items-center gap-3 rounded-2xl bg-surface px-4 py-3 md:shrink">
          <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-tag-soft text-tag">
            <Icon :name="p.icon" class="h-[18px] w-[18px]" />
          </span>
          <span>
            <span class="block text-[13px] font-semibold leading-tight">{{ p.title }}</span>
            <span class="block text-xs text-muted">{{ p.text }}</span>
          </span>
        </li>
      </ul>
    </section>

    <template v-if="home">
      <!-- CATEGORIES -->
      <section class="container-x mt-10 md:mt-14">
        <SectionHeader title="Shop by category" to="/shop" link-label="Shop all" />
        <div class="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-8 md:gap-4 md:px-0">
          <NuxtLink
            v-for="c in home.categories"
            :key="c.id"
            :to="{ path: '/shop', query: { category: c.slug } }"
            class="group flex w-[76px] shrink-0 flex-col items-center gap-2 md:w-auto"
          >
            <span class="block aspect-square w-full overflow-hidden rounded-full bg-sand ring-2 ring-transparent ring-offset-2 ring-offset-paper transition group-hover:ring-tag">
              <img :src="img(c.image_url, 240)" :alt="c.name" class="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
            </span>
            <span class="text-center text-[12.5px] font-semibold leading-tight">{{ c.name }}</span>
          </NuxtLink>
        </div>
      </section>

      <!-- DEALS -->
      <section v-if="home.deals.length" class="container-x mt-12 md:mt-16">
        <SectionHeader eyebrow="Biggest markdowns" to="/shop?on_sale=true">
          Price <span class="text-tag">drops</span>
        </SectionHeader>
        <ProductRail :products="home.deals" />
      </section>

      <!-- UNDER $20 -->
      <section v-if="home.under_20.length" class="mt-12 bg-tag py-10 text-white md:mt-16 md:py-14">
        <div class="container-x">
          <div class="mb-6 flex items-end justify-between gap-4">
            <h2 class="font-display text-[40px] font-extrabold leading-[0.9] tracking-[-0.035em] md:text-7xl">
              Everything<br />under $20
            </h2>
            <NuxtLink to="/shop?max_price=20&sort=popular" class="btn btn-sm shrink-0 bg-white text-ink hover:bg-paper md:mr-28">
              Shop now
            </NuxtLink>
          </div>
          <div class="rail-on-orange">
            <ProductRail :products="home.under_20" />
          </div>
        </div>
      </section>

      <!-- FEATURED -->
      <section v-if="home.featured.length" class="container-x mt-12 md:mt-16">
        <SectionHeader eyebrow="Hand-picked" title="Our favourites right now" to="/shop?sort=popular" />
        <ProductGrid :products="home.featured" />
      </section>

      <!-- BRANDS -->
      <section v-if="home.brands.length" class="mt-12 border-y border-line bg-surface py-8 md:mt-16">
        <div class="container-x">
          <div class="mb-5 flex items-center justify-between">
            <p class="eyebrow">Brands we carry</p>
            <NuxtLink to="/brands" class="text-sm font-semibold">All brands</NuxtLink>
          </div>
          <div class="no-scrollbar -mx-4 flex gap-x-8 gap-y-3 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            <NuxtLink
              v-for="b in home.brands"
              :key="b.id"
              :to="{ path: '/shop', query: { brand: b.slug } }"
              class="shrink-0 font-display text-2xl font-bold tracking-tight text-ink/80 transition hover:text-tag md:text-3xl"
            >
              {{ b.name }}
            </NuxtLink>
          </div>
        </div>
      </section>

      <!-- NEW -->
      <section v-if="home.new_arrivals.length" class="container-x mt-12 md:mt-16">
        <SectionHeader eyebrow="Just landed" title="New arrivals" to="/shop?sort=newest" />
        <ProductRail :products="home.new_arrivals" />
      </section>

      <!-- BEST -->
      <section v-if="home.best_sellers.length" class="container-x mt-12 md:mt-16">
        <SectionHeader eyebrow="What everyone's buying" title="Best sellers" to="/shop?sort=popular" />
        <ProductGrid :products="home.best_sellers" />
      </section>

      <!-- PROMO -->
      <section class="container-x mt-12 md:mt-16">
        <div class="relative overflow-hidden rounded-[28px] bg-surface p-6 md:flex md:items-center md:justify-between md:p-10">
          <div class="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-tag-soft" />
          <div class="relative">
            <p class="eyebrow">Welcome offer</p>
            <h2 class="mt-1 text-3xl font-bold md:text-4xl">10% off your first order</h2>
            <p class="mt-2 text-muted">Use the code at checkout on orders over $20.</p>
          </div>
          <button
            class="relative mt-5 flex w-full items-center justify-between gap-6 rounded-2xl border-2 border-dashed border-ink px-5 py-3.5 md:mt-0 md:w-auto"
            @click="copyCode"
          >
            <span class="font-display text-2xl font-extrabold tracking-wide">WELCOME10</span>
            <span class="flex items-center gap-1.5 text-sm font-semibold">
              <Icon :name="copied ? 'lucide:check' : 'lucide:copy'" class="h-4 w-4" />
              {{ copied ? "Copied" : "Copy" }}
            </span>
          </button>
        </div>
      </section>
    </template>

    <!-- loading -->
    <section v-else class="container-x mt-10">
      <div class="skeleton mb-5 h-7 w-48 rounded-full" />
      <ProductGrid :products="[]" loading />
    </section>
  </div>
</template>

<script setup lang="ts">
const { api } = useApi();
const { img } = useImg();
const toast = useToast();

const { data: home } = await useAsyncData("home", () => api<any>("/public/home"));

const heroImage =
  "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=1400&h=1200&fit=crop&q=80&auto=format";

const perks = [
  { icon: "lucide:truck", title: "Free delivery", text: "On orders over $50" },
  { icon: "lucide:banknote", title: "Cash on delivery", text: "Pay when it arrives" },
  { icon: "lucide:rotate-ccw", title: "7-day returns", text: "No questions asked" },
  { icon: "lucide:badge-check", title: "Checked & genuine", text: "Every item inspected" },
];

const copied = ref(false);
async function copyCode() {
  try {
    await navigator.clipboard.writeText("WELCOME10");
    copied.value = true;
    toast.success("Code copied — apply it at checkout");
    setTimeout(() => (copied.value = false), 2000);
  } catch {
    toast.show("Your code is WELCOME10");
  }
}

useSeoMeta({
  title: "Real brands. Fair prices.",
  ogTitle: "Affordable Brands — Real brands. Fair prices.",
  ogDescription: "Tees, denim, sneakers and bags without the markup. Cash on delivery.",
  ogImage: heroImage,
});
</script>

<style scoped>
.rail-on-orange :deep(.text-muted) {
  color: rgb(255 255 255 / 0.75);
}
.rail-on-orange :deep(.text-ink),
.rail-on-orange :deep(.text-tag) {
  color: white;
}
.rail-on-orange :deep(.bg-tag) {
  background: var(--color-ink);
}
.rail-on-orange :deep(.bg-surface) {
  background: white;
}
.rail-on-orange :deep(button.icon-btn) {
  color: var(--color-ink);
}
</style>
