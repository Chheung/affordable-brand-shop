<template>
  <NuxtLoadingIndicator color="#FF4D1C" :height="3" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <ToastStack />
</template>

<script setup lang="ts">
const { api } = useApi();
const config = useStoreConfig();
const categories = useCategories();
const { isLoggedIn, fetchMe } = useCustomer();

await useAsyncData("bootstrap", async () => {
  const [cfg, cats] = await Promise.all([
    api("/public/config").catch(() => null),
    api<any[]>("/public/categories").catch(() => []),
  ]);
  if (cfg) config.value = cfg;
  categories.value = cats;
  return true;
});

onMounted(() => {
  if (isLoggedIn.value) fetchMe();
});
</script>
