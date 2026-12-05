<template>
  <div class="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 md:gap-x-5 lg:grid-cols-4">
    <template v-if="loading && !products.length">
      <SkeletonCard v-for="i in skeletons" :key="`s${i}`" />
    </template>
    <ProductCard v-for="(p, i) in products" :key="p.id" :product="p" :eager="i < 4" class="animate-fade-up" />
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ products: any[]; loading?: boolean; skeletons?: number }>(), {
  loading: false,
  skeletons: 8,
});
</script>
