<template>
  <footer class="mt-16 bg-ink text-white">
    <div class="container-x pb-28 pt-12 md:pb-12">
      <div class="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <AppLogo inverted size="lg" />
          <p class="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
            Real brands. Fair prices. We hunt down the pieces you love and price them like they should be.
          </p>
        </div>
        <div v-for="col in cols" :key="col.title">
          <p class="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-white/45">{{ col.title }}</p>
          <ul class="space-y-2.5 text-sm">
            <li v-for="l in col.links" :key="l.label">
              <NuxtLink :to="l.to" class="text-white/80 transition hover:text-white">{{ l.label }}</NuxtLink>
            </li>
          </ul>
        </div>
      </div>

      <div class="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
        <p>© {{ year }} Affordable Brands. All rights reserved.</p>
        <div class="flex flex-wrap items-center gap-2">
          <span v-for="p in payments" :key="p" class="rounded-md border border-white/15 px-2 py-1 font-medium text-white/70">{{ p }}</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const year = new Date().getFullYear();
const payments = ["Cash on delivery", "Bank transfer"];
const cols = [
  {
    title: "Shop",
    links: [
      { label: "New arrivals", to: "/shop?sort=newest" },
      { label: "Deals", to: "/shop?on_sale=true" },
      { label: "Best sellers", to: "/shop?sort=popular" },
      { label: "Brands", to: "/brands" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Track your order", to: "/track" },
      { label: "Delivery & returns", to: "/help" },
      { label: "Size guide", to: "/help#sizes" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", to: "/account/login" },
      { label: "Create account", to: "/account/register" },
      { label: "My orders", to: "/account" },
    ],
  },
];
</script>
