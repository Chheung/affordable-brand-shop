<template>
  <div class="container-x max-w-lg pt-8 md:pt-14">
    <div class="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-tag text-white">
      <Icon name="lucide:package-search" class="h-7 w-7" />
    </div>
    <h1 class="text-[34px] font-extrabold leading-none md:text-5xl">Track your order</h1>
    <p class="mt-3 text-muted">Enter the order number from your confirmation and the phone number you used at checkout.</p>

    <form class="mt-8 space-y-4" novalidate @submit.prevent="submit">
      <FormField v-slot="{ id }" label="Order number" :error="errors.code">
        <input :id="id" v-model="form.code" class="field uppercase" :class="{ 'has-error': errors.code }" placeholder="AB-261204-XXXX" autocapitalize="characters" />
      </FormField>
      <FormField v-slot="{ id }" label="Phone number" :error="errors.phone">
        <input :id="id" v-model="form.phone" class="field" :class="{ 'has-error': errors.phone }" type="tel" inputmode="tel" placeholder="012 345 678" />
      </FormField>
      <p v-if="notFound" class="rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
        We couldn't find an order with those details. Double-check and try again.
      </p>
      <button class="btn btn-primary w-full" :disabled="loading">
        <Icon v-if="loading" name="lucide:loader-circle" class="h-4 w-4 animate-spin" />
        Track order
      </button>
    </form>

    <p class="mt-8 text-center text-sm text-muted">
      Have an account?
      <NuxtLink to="/account" class="font-semibold text-ink underline underline-offset-2">See all your orders</NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
useHead({ title: "Track your order" });
const route = useRoute();
const { api } = useApi();

const form = reactive({ code: String(route.query.code || ""), phone: "" });
const errors = ref<Record<string, string>>({});
const loading = ref(false);
const notFound = ref(false);

async function submit() {
  errors.value = {};
  notFound.value = false;
  if (!form.code.trim()) errors.value.code = "Enter your order number";
  if (!form.phone.trim()) errors.value.phone = "Enter your phone number";
  if (Object.keys(errors.value).length) return;

  loading.value = true;
  try {
    const code = form.code.trim().toUpperCase();
    await api("/public/orders/track", { query: { code, phone: form.phone.trim() } });
    await navigateTo({ path: `/order/${code}`, query: { phone: form.phone.trim() } });
  } catch {
    notFound.value = true;
  } finally {
    loading.value = false;
  }
}
</script>
