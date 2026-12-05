<template>
  <div class="container-x max-w-3xl pt-5 md:pt-10">
    <div class="flex items-center gap-4">
      <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-tag font-display text-xl font-bold text-white">
        {{ initials }}
      </span>
      <div class="min-w-0">
        <p class="eyebrow">My account</p>
        <h1 class="truncate text-[28px] font-extrabold leading-tight md:text-4xl">Hi, {{ firstName }}</h1>
      </div>
    </div>

    <div class="mt-6 flex gap-1 rounded-2xl bg-sand p-1" role="tablist">
      <button
        v-for="t in tabs"
        :key="t.key"
        role="tab"
        :aria-selected="tab === t.key"
        class="flex-1 rounded-xl py-2.5 text-sm font-semibold transition"
        :class="tab === t.key ? 'bg-surface shadow-sm' : 'text-muted'"
        @click="tab = t.key"
      >
        {{ t.label }}
      </button>
    </div>

    <!-- Orders -->
    <section v-if="tab === 'orders'" class="mt-5">
      <div v-if="ordersLoading && !orders.length" class="space-y-3">
        <div v-for="i in 3" :key="i" class="skeleton h-32 rounded-2xl" />
      </div>
      <EmptyState v-else-if="!orders.length" icon="lucide:package" title="No orders yet" text="When you place an order, you'll be able to track it here.">
        <NuxtLink to="/shop" class="btn btn-primary">Start shopping</NuxtLink>
      </EmptyState>
      <ul v-else class="space-y-3">
        <li v-for="o in orders" :key="o.code">
          <NuxtLink :to="`/order/${o.code}`" class="card block p-4 transition hover:border-ink/30">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="font-display text-lg font-bold">{{ o.code }}</p>
                <p class="text-xs text-muted">{{ shortDate(o.created_at) }} · {{ units(o) }} {{ units(o) === 1 ? "item" : "items" }}</p>
              </div>
              <StatusPill :status="o.status" />
            </div>
            <div class="mt-3 flex items-center justify-between">
              <div class="flex -space-x-3">
                <img
                  v-for="i in o.items.slice(0, 4)"
                  :key="i.id"
                  :src="img(i.image_url, 120)"
                  :alt="i.product_name"
                  class="h-12 w-12 rounded-xl border-2 border-surface bg-sand object-cover"
                />
                <span v-if="o.items.length > 4" class="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-surface bg-sand text-xs font-bold">
                  +{{ o.items.length - 4 }}
                </span>
              </div>
              <p class="font-semibold tabular">{{ money(o.total) }}</p>
            </div>
          </NuxtLink>
        </li>
      </ul>
      <button v-if="hasMore" class="btn btn-ghost mt-4 w-full" :disabled="ordersLoading" @click="loadOrders(page + 1)">Load more</button>
    </section>

    <!-- Profile -->
    <section v-else class="mt-5 space-y-4">
      <form class="card space-y-4 p-5 md:p-6" novalidate @submit.prevent="saveProfile">
        <h2 class="text-xl font-bold">Details</h2>
        <FormField v-slot="{ id }" label="Email">
          <input :id="id" :value="customer?.email" class="field !bg-sand" disabled />
        </FormField>
        <FormField v-slot="{ id }" label="Full name" :error="pErrors.name">
          <input :id="id" v-model="profile.name" class="field" :class="{ 'has-error': pErrors.name }" />
        </FormField>
        <FormField v-slot="{ id }" label="Phone" optional :error="pErrors.phone">
          <input :id="id" v-model="profile.phone" type="tel" class="field" />
        </FormField>
        <FormField v-slot="{ id }" label="Default address" optional :error="pErrors.address">
          <textarea :id="id" v-model="profile.address" rows="2" class="field" />
        </FormField>
        <FormField v-slot="{ id }" label="City / Province" optional :error="pErrors.city">
          <input :id="id" v-model="profile.city" class="field" />
        </FormField>
        <button class="btn btn-primary w-full sm:w-auto" :disabled="saving">Save changes</button>
      </form>

      <form class="card space-y-4 p-5 md:p-6" novalidate @submit.prevent="changePassword">
        <h2 class="text-xl font-bold">Password</h2>
        <FormField v-slot="{ id }" label="Current password" :error="pwErrors.current_password">
          <input :id="id" v-model="pw.current_password" type="password" autocomplete="current-password" class="field" />
        </FormField>
        <FormField v-slot="{ id }" label="New password" :error="pwErrors.new_password" hint="At least 6 characters">
          <input :id="id" v-model="pw.new_password" type="password" autocomplete="new-password" class="field" />
        </FormField>
        <button class="btn btn-outline w-full sm:w-auto" :disabled="pwSaving">Update password</button>
      </form>

      <button class="btn btn-ghost w-full text-danger" @click="signOut">
        <Icon name="lucide:log-out" class="h-4 w-4" /> Sign out
      </button>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: "auth" });
useHead({ title: "My account" });

const { api } = useApi();
const { img } = useImg();
const toast = useToast();
const { customer, fetchMe, logout } = useCustomer();

const tabs = [
  { key: "orders", label: "Orders" },
  { key: "profile", label: "Profile" },
] as const;
const tab = ref<"orders" | "profile">("orders");

const firstName = computed(() => customer.value?.name?.split(" ")[0] || "there");
const initials = computed(() =>
  (customer.value?.name || "?")
    .split(" ")
    .slice(0, 2)
    .map((s: string) => s[0])
    .join("")
    .toUpperCase(),
);

/* ---------- orders ---------- */
const units = (o: any) => o.items.reduce((s: number, i: any) => s + i.quantity, 0);
const orders = ref<any[]>([]);
const page = ref(1);
const totalPages = ref(1);
const ordersLoading = ref(false);
const hasMore = computed(() => page.value < totalPages.value);

async function loadOrders(p = 1) {
  ordersLoading.value = true;
  try {
    const res = await api<any>("/customer/orders", { query: { page: p, limit: 10 } });
    orders.value = p === 1 ? res.results : [...orders.value, ...res.results];
    page.value = p;
    totalPages.value = res.meta.total_pages;
  } finally {
    ordersLoading.value = false;
  }
}

/* ---------- profile ---------- */
const profile = reactive({ name: "", phone: "", address: "", city: "" });
const pErrors = ref<Record<string, string>>({});
const saving = ref(false);

function fillProfile(c: any) {
  if (!c) return;
  Object.assign(profile, { name: c.name || "", phone: c.phone || "", address: c.address || "", city: c.city || "" });
}

async function saveProfile() {
  pErrors.value = {};
  if (!profile.name.trim()) return (pErrors.value.name = "Enter your name");
  saving.value = true;
  try {
    customer.value = await api("/customer/auth/me", { method: "PATCH", body: profile });
    toast.success("Profile saved");
  } catch (e: any) {
    pErrors.value = e.fields || {};
    if (!Object.keys(pErrors.value).length) toast.error(e.message);
  } finally {
    saving.value = false;
  }
}

const pw = reactive({ current_password: "", new_password: "" });
const pwErrors = ref<Record<string, string>>({});
const pwSaving = ref(false);

async function changePassword() {
  pwErrors.value = {};
  if (!pw.current_password) pwErrors.value.current_password = "Enter your current password";
  if (pw.new_password.length < 6) pwErrors.value.new_password = "Use at least 6 characters";
  if (Object.keys(pwErrors.value).length) return;
  pwSaving.value = true;
  try {
    await api("/customer/auth/password", { method: "PATCH", body: pw });
    Object.assign(pw, { current_password: "", new_password: "" });
    toast.success("Password updated");
  } catch (e: any) {
    pwErrors.value = Object.keys(e.fields || {}).length ? e.fields : { current_password: e.message };
  } finally {
    pwSaving.value = false;
  }
}

function signOut() {
  logout();
  toast.show("You've been signed out");
  navigateTo("/");
}

onMounted(async () => {
  fillProfile(customer.value || (await fetchMe()));
  loadOrders();
});
watch(customer, fillProfile);
</script>
