<template>
  <div class="container-x pt-5 md:pt-10">
    <p class="eyebrow">The line-up</p>
    <h1 class="mt-1 text-[34px] font-extrabold leading-none md:text-5xl">Our brands</h1>
    <p class="mt-3 max-w-lg text-muted">Every label we carry is picked for quality you can feel — then priced the way it should be.</p>

    <div class="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <NuxtLink
        v-for="(b, i) in brands || []"
        :key="b.id"
        :to="{ path: '/shop', query: { brand: b.slug } }"
        class="group relative flex min-h-[150px] flex-col justify-between overflow-hidden rounded-[22px] p-5 transition hover:-translate-y-0.5"
        :class="i % 5 === 0 ? 'bg-ink text-white' : i % 5 === 3 ? 'bg-tag text-white' : 'bg-surface'"
      >
        <img v-if="b.logo_url" :src="img(b.logo_url, 160)" :alt="b.name" class="h-10 w-10 rounded-xl object-cover" />
        <span v-else class="font-display text-[44px] font-extrabold leading-none opacity-15">{{ b.name[0] }}</span>
        <div>
          <h2 class="font-display text-[26px] font-bold leading-tight">{{ b.name }}</h2>
          <p v-if="b.description" class="mt-1 line-clamp-2 text-sm" :class="i % 5 === 0 || i % 5 === 3 ? 'text-white/70' : 'text-muted'">{{ b.description }}</p>
        </div>
        <Icon name="lucide:arrow-up-right" class="absolute right-5 top-5 h-5 w-5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
useSeoMeta({ title: "Brands", description: "Browse every brand at Affordable Brands." });
const { api } = useApi();
const { img } = useImg();
const { data: brands } = await useAsyncData("brands", () => api<any[]>("/public/brands"));
</script>
