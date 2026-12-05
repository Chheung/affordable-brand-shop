<template>
  <AuthShell title="Create account" subtitle="Save your details, track every order and get member-only deals.">
    <form class="space-y-4" novalidate @submit.prevent="submit">
      <FormField v-slot="{ id }" label="Full name" :error="errors.name">
        <input :id="id" v-model="form.name" autocomplete="name" class="field" :class="{ 'has-error': errors.name }" />
      </FormField>
      <FormField v-slot="{ id }" label="Email" :error="errors.email">
        <input :id="id" v-model="form.email" type="email" inputmode="email" autocomplete="email" class="field" :class="{ 'has-error': errors.email }" />
      </FormField>
      <FormField v-slot="{ id }" label="Phone" optional :error="errors.phone">
        <input :id="id" v-model="form.phone" type="tel" inputmode="tel" autocomplete="tel" class="field" :class="{ 'has-error': errors.phone }" />
      </FormField>
      <FormField v-slot="{ id }" label="Password" :error="errors.password" hint="At least 6 characters">
        <input :id="id" v-model="form.password" type="password" autocomplete="new-password" class="field" :class="{ 'has-error': errors.password }" />
      </FormField>
      <p v-if="formError" class="rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">{{ formError }}</p>
      <button class="btn btn-primary w-full" :disabled="loading">
        <Icon v-if="loading" name="lucide:loader-circle" class="h-4 w-4 animate-spin" />
        Create account
      </button>
    </form>
    <p class="mt-6 text-center text-sm text-muted">
      Already have an account?
      <NuxtLink :to="{ path: '/account/login', query: { redirect: route.query.redirect } }" class="font-semibold text-ink underline underline-offset-2">Sign in</NuxtLink>
    </p>
  </AuthShell>
</template>

<script setup lang="ts">
definePageMeta({ middleware: "guest" });
useHead({ title: "Create account" });
const route = useRoute();
const { register } = useCustomer();
const toast = useToast();

const form = reactive({
  name: String(route.query.name || ""),
  email: String(route.query.email || ""),
  phone: "",
  password: "",
});
const errors = ref<Record<string, string>>({});
const formError = ref("");
const loading = ref(false);

async function submit() {
  errors.value = {};
  formError.value = "";
  if (!form.name.trim()) errors.value.name = "Enter your name";
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.value.email = "Enter a valid email";
  if (form.password.length < 6) errors.value.password = "Use at least 6 characters";
  if (Object.keys(errors.value).length) return;

  loading.value = true;
  try {
    await register({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      password: form.password,
    });
    toast.success("Welcome to Affordable Brands!");
    await navigateTo((route.query.redirect as string) || "/account");
  } catch (e: any) {
    errors.value = e.fields || {};
    if (!Object.keys(errors.value).length) formError.value = e.message;
  } finally {
    loading.value = false;
  }
}
</script>
