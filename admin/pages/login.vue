<script setup lang="ts">
definePageMeta({ layout: "auth" });
useHead({ title: "Sign in · Affordable Brands Admin" });

const { login } = useAuth();
const username = ref("");
const password = ref("");
const show = ref(false);
const loading = ref(false);
const error = ref("");

async function submit() {
  error.value = "";
  if (!username.value || !password.value) {
    error.value = "Enter your username and password.";
    return;
  }
  loading.value = true;
  try {
    await login(username.value.trim(), password.value);
    await navigateTo("/");
  } catch (e: any) {
    error.value =
      e?.data?.message || e?.response?._data?.message || (e?.response ? "Sign in failed." : "Can't reach the server. Is the API running?");
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
    <section class="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
      <AppLogo inverted :size="36" />
      <div class="relative z-10 max-w-md">
        <p class="mb-5 text-[12px] font-semibold tracking-[0.2em] text-tag uppercase">Back office</p>
        <h1 class="font-display text-[56px] leading-[0.95] font-extrabold tracking-tight">
          Real brands.<br />Fair prices.
        </h1>
        <p class="mt-5 max-w-sm text-[15px] leading-relaxed text-white/60">
          Manage your catalog, fulfil orders and keep every price honest — all from one place.
        </p>
      </div>
      <p class="relative z-10 text-[13px] text-white/40">© {{ new Date().getFullYear() }} Affordable Brands</p>
      <svg class="absolute -right-28 -bottom-28 size-[520px] rotate-[-14deg] opacity-[0.07]" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M4 6a2 2 0 0 1 2-2h11.17a2 2 0 0 1 1.42.59l9.82 9.82a2 2 0 0 1 0 2.83L17.24 28.41a2 2 0 0 1-2.83 0L4.59 18.59A2 2 0 0 1 4 17.17V6z" fill="#FF4D1C" />
        <circle cx="10" cy="10" r="2.5" fill="#111111" />
      </svg>
    </section>

    <section class="flex flex-col px-5 pt-[calc(env(safe-area-inset-top)+28px)] pb-10 sm:px-10 lg:justify-center">
      <div class="mx-auto w-full max-w-[400px]">
        <div class="mb-10 flex items-center gap-2 lg:hidden">
          <AppLogo :size="32" />
          <span class="rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-bold tracking-[0.12em] text-white">ADMIN</span>
        </div>

        <h2 class="font-display text-[32px] leading-tight font-extrabold tracking-tight">Welcome back</h2>
        <p class="mt-1.5 text-[15px] text-muted">Sign in to manage the store.</p>

        <form class="mt-8 space-y-4" novalidate @submit.prevent="submit">
          <div>
            <label for="username" class="label">Username</label>
            <input
              id="username"
              v-model="username"
              class="input h-12"
              :class="{ 'input-error': error }"
              autocomplete="username"
              autocapitalize="none"
              autofocus
            />
          </div>
          <div>
            <label for="password" class="label">Password</label>
            <div class="relative">
              <input
                id="password"
                v-model="password"
                :type="show ? 'text' : 'password'"
                class="input h-12 pr-12"
                :class="{ 'input-error': error }"
                autocomplete="current-password"
              />
              <button
                type="button"
                class="absolute top-1/2 right-1 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-muted hover:text-ink"
                :aria-label="show ? 'Hide password' : 'Show password'"
                @click="show = !show"
              >
                <Icon :name="show ? 'lucide:eye-off' : 'lucide:eye'" class="size-[18px]" />
              </button>
            </div>
          </div>

          <p v-if="error" class="flex items-center gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-danger">
            <Icon name="lucide:circle-alert" class="size-4 shrink-0" /> {{ error }}
          </p>

          <button type="submit" class="btn btn-primary h-12 w-full text-[15px]" :disabled="loading">
            <Icon v-if="loading" name="lucide:loader-circle" class="size-4 animate-spin" />
            {{ loading ? "Signing in…" : "Sign in" }}
          </button>
        </form>
      </div>
    </section>
  </div>
</template>
