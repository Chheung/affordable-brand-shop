<script setup lang="ts">
const emit = defineEmits<{ navigate: [] }>();
const { user, logout } = useAuth();
const pending = usePendingCount();
const route = useRoute();

const items = computed(() => [
  { to: "/", label: "Dashboard", icon: "lucide:layout-dashboard" },
  { to: "/orders", label: "Orders", icon: "lucide:receipt-text", badge: pending.value },
  { to: "/products", label: "Products", icon: "lucide:shirt" },
  { to: "/categories", label: "Categories", icon: "lucide:layout-grid" },
  { to: "/brands", label: "Brands", icon: "lucide:badge-check" },
  { to: "/customers", label: "Customers", icon: "lucide:users" },
  { to: "/coupons", label: "Coupons", icon: "lucide:ticket-percent" },
  ...(user.value?.is_super ? [{ to: "/staff", label: "Staff", icon: "lucide:shield-check" }] : []),
]);

function isActive(to: string) {
  return to === "/" ? route.path === "/" : route.path.startsWith(to);
}

const initials = computed(() =>
  (user.value?.name || user.value?.username || "A")
    .split(" ")
    .map((x) => x[0])
    .slice(0, 2)
    .join("")
    .toUpperCase(),
);
</script>

<template>
  <div class="flex h-full flex-col bg-ink text-white">
    <div class="flex items-center gap-3 px-5 pt-6 pb-7">
      <NuxtLink to="/" class="flex items-center gap-3" @click="emit('navigate')">
        <AppLogo inverted :size="30" />
      </NuxtLink>
      <span class="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold tracking-[0.12em] text-white/80">ADMIN</span>
    </div>

    <nav class="flex-1 space-y-0.5 overflow-y-auto px-3">
      <NuxtLink
        v-for="i in items"
        :key="i.to"
        :to="i.to"
        class="group relative flex h-11 items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition"
        :class="isActive(i.to) ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'"
        @click="emit('navigate')"
      >
        <span v-if="isActive(i.to)" class="absolute top-2.5 bottom-2.5 -left-3 w-1 rounded-r-full bg-tag" />
        <Icon :name="i.icon" class="size-[18px]" />
        <span class="flex-1">{{ i.label }}</span>
        <span
          v-if="i.badge"
          class="num grid h-5 min-w-5 place-items-center rounded-full bg-tag px-1.5 text-[11px] font-bold text-white"
        >
          {{ i.badge }}
        </span>
      </NuxtLink>
    </nav>

    <div class="border-t border-white/10 p-3 pb-[calc(env(safe-area-inset-bottom)+12px)]">
      <div class="flex items-center gap-3 rounded-xl px-2 py-2">
        <span class="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-[13px] font-semibold">{{ initials }}</span>
        <div class="min-w-0 flex-1">
          <p class="truncate text-[13.5px] font-semibold">{{ user?.name || user?.username }}</p>
          <p class="truncate text-[12px] text-white/50">{{ user?.is_super ? "Owner" : "Staff" }} · @{{ user?.username }}</p>
        </div>
        <button class="grid size-10 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white" aria-label="Log out" title="Log out" @click="logout">
          <Icon name="lucide:log-out" class="size-[18px]" />
        </button>
      </div>
    </div>
  </div>
</template>
