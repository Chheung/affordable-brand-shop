<script setup lang="ts">
useHead({ title: "New product · Affordable Brands Admin" });
</script>

<template>
  <div>
    <PageHeader title="New product" back="/products" />
    <ProductForm @saved="(p) => navigateTo(`/products/${p.id}`, { replace: true })" />
  </div>
</template>
