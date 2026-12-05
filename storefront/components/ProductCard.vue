<template>
  <NuxtLink :to="`/product/${product.slug}`" class="group block" :aria-label="product.name">
    <div class="relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand">
      <img
        :src="img(product.images[0], 600)"
        :alt="product.name"
        class="h-full w-full object-cover transition duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        :class="{ 'opacity-60 grayscale-[35%]': !product.in_stock }"
        :loading="eager ? 'eager' : 'lazy'"
        decoding="async"
      />
      <img
        v-if="product.images[1]"
        :src="img(product.images[1], 600)"
        alt=""
        class="absolute inset-0 hidden h-full w-full object-cover opacity-0 transition duration-500 md:block md:group-hover:opacity-100"
        loading="lazy"
      />

      <div class="absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
        <span v-if="product.discount_percent >= 5" class="rounded-full bg-tag px-2 py-[3px] text-[11px] font-bold text-white tabular">
          −{{ product.discount_percent }}%
        </span>
        <span v-if="product.is_new" class="rounded-full bg-surface px-2 py-[3px] text-[10.5px] font-bold uppercase tracking-wider text-ink">
          New
        </span>
      </div>

      <span
        v-if="!product.in_stock"
        class="absolute inset-x-2.5 bottom-2.5 rounded-xl bg-ink/85 py-1.5 text-center text-[11.5px] font-semibold uppercase tracking-wider text-white backdrop-blur"
      >
        Sold out
      </span>
    </div>

    <div class="px-0.5 pt-2.5">
      <p v-if="product.brand" class="truncate text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
        {{ product.brand.name }}
      </p>
      <h3 class="mt-0.5 line-clamp-2 font-sans text-[14px] font-medium leading-snug tracking-normal text-ink">
        {{ product.name }}
      </h3>
      <PriceTag class="mt-1.5" :price="product.price" :compare="product.compare_at_price" />
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
defineProps<{ product: any; eager?: boolean }>();
const { img } = useImg();
</script>
