<script setup lang="ts">
const drawer = ref(false);
const route = useRoute();
watch(() => route.fullPath, () => (drawer.value = false));
watch(drawer, (v) => {
  if (import.meta.client) document.body.style.overflow = v ? "hidden" : "";
});
onMounted(() => refreshPendingCount());
watch(() => route.path, () => refreshPendingCount());
</script>

<template>
  <div class="min-h-dvh">
    <aside class="fixed inset-y-0 left-0 z-40 hidden w-[248px] lg:block">
      <SideNav />
    </aside>

    <header class="pt-safe sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md lg:hidden">
      <div class="flex h-14 items-center justify-between px-2">
        <button class="btn-icon" aria-label="Open menu" @click="drawer = true">
          <Icon name="lucide:menu" class="size-[22px]" />
        </button>
        <NuxtLink to="/" class="flex items-center gap-2">
          <AppLogo :size="26" />
          <span class="rounded-md bg-ink px-1.5 py-0.5 text-[9.5px] font-bold tracking-[0.12em] text-white">ADMIN</span>
        </NuxtLink>
        <NuxtLink to="/orders?status=pending" class="btn-icon relative" aria-label="Pending orders">
          <Icon name="lucide:bell" class="size-[21px]" />
          <span v-if="usePendingCount().value" class="absolute top-2.5 right-2.5 size-2 rounded-full bg-tag ring-2 ring-paper" />
        </NuxtLink>
      </div>
    </header>

    <Teleport to="body">
      <Transition name="fade">
        <div v-if="drawer" class="fixed inset-0 z-50 bg-ink/40 lg:hidden" @click="drawer = false" />
      </Transition>
      <Transition name="slide-left">
        <aside v-if="drawer" class="pt-safe fixed inset-y-0 left-0 z-50 w-[82vw] max-w-[300px] bg-ink lg:hidden">
          <SideNav @navigate="drawer = false" />
        </aside>
      </Transition>
    </Teleport>

    <main class="lg:pl-[248px]">
      <div class="mx-auto max-w-[1280px] px-4 pt-5 pb-[calc(env(safe-area-inset-bottom)+96px)] sm:px-6 lg:px-10 lg:pt-9 lg:pb-16">
        <slot />
      </div>
    </main>
  </div>
</template>
