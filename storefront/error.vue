<template>
  <NuxtLayout>
    <div class="container-x flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p class="font-display text-[120px] font-extrabold leading-none tracking-tighter text-ink md:text-[180px]">
        {{ code[0] }}<span class="text-tag">{{ code[1] }}</span>{{ code[2] }}
      </p>
      <h1 class="mt-2 text-2xl font-bold md:text-3xl">
        {{ error?.statusCode === 404 ? "This page took a day off" : "Something went wrong" }}
      </h1>
      <p class="mt-2 max-w-sm text-muted">
        {{ error?.statusCode === 404 ? "The link may be broken, or the item is no longer available." : "Please try again in a moment." }}
      </p>
      <div class="mt-8 flex gap-3">
        <button class="btn btn-primary" @click="clearError({ redirect: '/' })">Back to home</button>
        <button class="btn btn-ghost" @click="clearError({ redirect: '/shop' })">Browse shop</button>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { NuxtError } from "#app";
const props = defineProps<{ error: NuxtError }>();
const code = computed(() => String(props.error?.statusCode || 500).padStart(3, "0"));
useHead({ title: props.error?.statusCode === 404 ? "Not found" : "Error" });
</script>
