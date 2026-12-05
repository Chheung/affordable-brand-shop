<template>
  <BottomSheet v-model="ui.menuOpen.value" side="left" title="Menu">
    <template #header>
      <AppLogo />
    </template>

    <NuxtLink
      to="/shop?on_sale=true"
      class="mt-2 flex items-center justify-between rounded-2xl bg-tag px-4 py-4 text-white"
      @click="close"
    >
      <span>
        <span class="block text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">Price drops</span>
        <span class="font-display text-xl font-bold">Shop all deals</span>
      </span>
      <Icon name="lucide:arrow-up-right" class="h-6 w-6" />
    </NuxtLink>

    <p class="eyebrow mb-2 mt-6">Categories</p>
    <ul class="divide-y divide-line">
      <li v-for="c in categories" :key="c.id">
        <NuxtLink
          :to="{ path: '/shop', query: { category: c.slug } }"
          class="flex items-center gap-3 py-2.5"
          @click="close"
        >
          <img :src="img(c.image_url, 120)" :alt="c.name" class="h-11 w-11 rounded-xl bg-sand object-cover" loading="lazy" />
          <span class="flex-1 font-medium">{{ c.name }}</span>
          <Icon name="lucide:chevron-right" class="h-4 w-4 text-muted" />
        </NuxtLink>
      </li>
    </ul>

    <p class="eyebrow mb-2 mt-6">Explore</p>
    <ul class="space-y-1">
      <li v-for="l in links" :key="l.to">
        <NuxtLink :to="l.to" class="flex items-center gap-3 rounded-xl px-1 py-2.5 font-medium" @click="close">
          <Icon :name="l.icon" class="h-5 w-5 text-muted" />
          {{ l.label }}
        </NuxtLink>
      </li>
    </ul>
  </BottomSheet>
</template>

<script setup lang="ts">
const ui = useUi();
const categories = useCategories();
const { img } = useImg();
const { isLoggedIn } = useCustomer();

const links = computed(() => [
  { label: "New arrivals", to: "/shop?sort=newest", icon: "lucide:sparkles" },
  { label: "Best sellers", to: "/shop?sort=popular", icon: "lucide:flame" },
  { label: "All brands", to: "/brands", icon: "lucide:tags" },
  { label: "Track an order", to: "/track", icon: "lucide:package-search" },
  {
    label: isLoggedIn.value ? "My account" : "Sign in",
    to: isLoggedIn.value ? "/account" : "/account/login",
    icon: "lucide:user-round",
  },
]);

function close() {
  ui.menuOpen.value = false;
}
</script>
