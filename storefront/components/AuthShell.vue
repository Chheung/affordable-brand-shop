<template>
  <div class="container-x max-w-md pt-8 md:pt-14">
    <div class="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-ink">
      <AppLogo variant="mark" inverted />
    </div>
    <h1 class="text-[34px] font-extrabold leading-none md:text-[44px]">{{ title }}</h1>
    <p class="mt-3 text-muted">{{ subtitle }}</p>
    <div class="mt-8"><slot /></div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string; subtitle: string }>();
</script>
