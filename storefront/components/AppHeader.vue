<template>
  <header
    class="sticky top-0 z-40 border-b transition-colors duration-300"
    :class="scrolled ? 'border-line bg-paper/90 backdrop-blur-xl' : 'border-transparent bg-paper'"
  >
    <div class="container-x flex h-14 items-center gap-2 md:h-[68px] md:gap-6">
      <!-- mobile: menu -->
      <button class="icon-btn -ml-2.5 md:hidden" aria-label="Open menu" @click="ui.menuOpen.value = true">
        <Icon name="lucide:menu" class="h-[22px] w-[22px]" />
      </button>

      <NuxtLink to="/" class="absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0" aria-label="Home">
        <AppLogo />
      </NuxtLink>

      <nav class="hidden items-center gap-1 md:flex">
        <NuxtLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="rounded-full px-3.5 py-2 text-[14.5px] font-medium text-ink/75 transition hover:bg-sand hover:text-ink"
          :class="{ '!text-ink': isActive(l.to) }"
        >
          <span :class="l.accent ? 'text-tag' : ''">{{ l.label }}</span>
        </NuxtLink>
      </nav>

      <div class="ml-auto flex items-center gap-0.5 md:gap-1">
        <form class="relative mr-2 hidden lg:block" @submit.prevent="submitSearch">
          <Icon name="lucide:search" class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            v-model="q"
            type="search"
            placeholder="Search tees, sneakers, bags…"
            class="h-10 w-64 rounded-full border border-line bg-surface pl-10 pr-4 !text-sm outline-none transition focus:w-80 focus:border-ink"
          />
        </form>
        <NuxtLink to="/search" class="icon-btn lg:hidden" aria-label="Search">
          <Icon name="lucide:search" class="h-[22px] w-[22px]" />
        </NuxtLink>
        <NuxtLink :to="isLoggedIn ? '/account' : '/account/login'" class="icon-btn hidden md:inline-flex" aria-label="Account">
          <Icon name="lucide:user-round" class="h-[22px] w-[22px]" />
        </NuxtLink>
        <NuxtLink to="/cart" class="icon-btn -mr-2.5 md:mr-0" aria-label="Shopping bag">
          <CartBadge />
        </NuxtLink>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
const ui = useUi();
const route = useRoute();
const { isLoggedIn } = useCustomer();
const q = ref("");
const scrolled = ref(false);

const links = [
  { label: "Shop all", to: "/shop" },
  { label: "New in", to: "/shop?sort=newest" },
  { label: "Deals", to: "/shop?on_sale=true", accent: true },
  { label: "Brands", to: "/brands" },
  { label: "Track order", to: "/track" },
];

function isActive(to: string) {
  return route.fullPath === to;
}

function submitSearch() {
  if (!q.value.trim()) return;
  navigateTo({ path: "/shop", query: { q: q.value.trim() } });
}

function onScroll() {
  scrolled.value = window.scrollY > 8;
}
onMounted(() => {
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
});
onBeforeUnmount(() => window.removeEventListener("scroll", onScroll));
</script>
