<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 backdrop-blur-xl pb-safe md:hidden"
    aria-label="Primary"
  >
    <ul class="grid h-[60px] grid-cols-5">
      <li v-for="t in tabs" :key="t.to">
        <NuxtLink
          :to="t.to"
          class="flex h-full flex-col items-center justify-center gap-1 text-[10.5px] font-semibold tracking-wide transition"
          :class="isActive(t) ? 'text-ink' : 'text-muted'"
        >
          <span class="relative flex h-[22px] items-center">
            <CartBadge v-if="t.cart" />
            <Icon v-else :name="t.icon" class="h-[22px] w-[22px]" />
            <span
              v-if="isActive(t)"
              class="absolute -top-[11px] left-1/2 h-[3px] w-5 -translate-x-1/2 rounded-full bg-tag"
            />
          </span>
          {{ t.label }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute();
const { isLoggedIn } = useCustomer();

const tabs = computed(() => [
  { label: "Home", to: "/", icon: "lucide:house", match: (p: string) => p === "/" },
  { label: "Shop", to: "/shop", icon: "lucide:layout-grid", match: (p: string) => p.startsWith("/shop") || p.startsWith("/product") || p.startsWith("/brands") },
  { label: "Search", to: "/search", icon: "lucide:search", match: (p: string) => p.startsWith("/search") },
  { label: "Bag", to: "/cart", icon: "", cart: true, match: (p: string) => p.startsWith("/cart") },
  {
    label: "Account",
    to: isLoggedIn.value ? "/account" : "/account/login",
    icon: "lucide:user-round",
    match: (p: string) => p.startsWith("/account") || p.startsWith("/order") || p.startsWith("/track"),
  },
]);

function isActive(t: { match: (p: string) => boolean }) {
  return t.match(route.path);
}
</script>
