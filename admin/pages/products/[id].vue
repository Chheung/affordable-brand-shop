<script setup lang="ts">
const route = useRoute();
const { api } = useApi();
const formKey = ref(0);
const { data: product, error } = useAsyncData(`product-${route.params.id}`, () => api<any>(`/admin/products/${route.params.id}`));
useHead({ title: computed(() => `${product.value?.name || "Product"} · Affordable Brands Admin`) });

function onSaved(p: any) {
  product.value = p;
  formKey.value++;
}
</script>

<template>
  <div>
    <div v-if="error" class="card">
      <EmptyState title="Product not found" message="It may have been deleted." icon="lucide:search-x">
        <NuxtLink to="/products" class="btn btn-secondary">Back to products</NuxtLink>
      </EmptyState>
    </div>
    <template v-else-if="product">
      <PageHeader :title="product.name" :subtitle="product.brand?.name || 'No brand'" back="/products">
        <StatusBadge :status="product.is_active ? 'active' : 'inactive'" />
      </PageHeader>
      <ProductForm :key="formKey" :product="product" @saved="onSaved" />
    </template>
    <div v-else class="space-y-3">
      <div class="h-14 w-1/2 animate-pulse rounded-xl bg-sand" />
      <div class="card h-96 animate-pulse" />
    </div>
  </div>
</template>
