<template>
  <AuthShell title="Welcome back" subtitle="Sign in to track orders and check out faster.">
    <form class="space-y-4" novalidate @submit.prevent="submit">
      <FormField v-slot="{ id }" label="Email" :error="errors.email">
        <input :id="id" v-model="form.email" type="email" inputmode="email" autocomplete="email" class="field" :class="{ 'has-error': errors.email }" placeholder="you@example.com" />
      </FormField>
      <FormField v-slot="{ id }" label="Password" :error="errors.password">
        <div class="relative">
          <input :id="id" v-model="form.password" :type="show ? 'text' : 'password'" autocomplete="current-password" class="field !pr-12" :class="{ 'has-error': errors.password }" />
          <button type="button" class="icon-btn absolute right-1 top-1/2 -translate-y-1/2 text-muted" :aria-label="show ? 'Hide password' : 'Show password'" @click="show = !show">
            <Icon :name="show ? 'lucide:eye-off' : 'lucide:eye'" class="h-[18px] w-[18px]" />
          </button>
        </div>
      </FormField>
      <p v-if="formError" class="rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">{{ formError }}</p>
      <button class="btn btn-primary w-full" :disabled="loading">
        <Icon v-if="loading" name="lucide:loader-circle" class="h-4 w-4 animate-spin" />
        Sign in
      </button>
    </form>
    <p class="mt-6 text-center text-sm text-muted">
      New here?
      <NuxtLink :to="{ path: '/account/register', query: route.query }" class="font-semibold text-ink underline underline-offset-2">Create an account</NuxtLink>
    </p>
  </AuthShell>
</template>

<script setup lang="ts">
definePageMeta({ middleware: "guest" });
useHead({ title: "Sign in" });
const route = useRoute();
const { login } = useCustomer();
const toast = useToast();

const form = reactive({ email: "", password: "" });
const errors = ref<Record<string, string>>({});
const formError = ref("");
const loading = ref(false);
const show = ref(false);

async function submit() {
  errors.value = {};
  formError.value = "";
  if (!form.email.trim()) errors.value.email = "Enter your email";
  if (!form.password) errors.value.password = "Enter your password";
  if (Object.keys(errors.value).length) return;

  loading.value = true;
  try {
    await login(form.email.trim(), form.password);
    toast.success("Signed in");
    await navigateTo((route.query.redirect as string) || "/account");
  } catch (e: any) {
    errors.value = e.fields || {};
    if (!Object.keys(errors.value).length) formError.value = e.message;
  } finally {
    loading.value = false;
  }
}
</script>
