<template>
  <div class="flex min-h-dvh flex-col">
    <AnnouncementBar />
    <AppHeader />
    <main class="flex-1" :class="hideNav ? 'pb-28 md:pb-0' : 'pb-4'">
      <slot />
    </main>
    <AppFooter />
    <BottomNav v-if="!hideNav" />
    <MenuDrawer />
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const hideNav = computed(() => !!route.meta.hideBottomNav);
</script>
