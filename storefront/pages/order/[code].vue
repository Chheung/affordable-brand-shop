<template>
  <div class="container-x max-w-3xl pt-5 md:pt-10">
    <div v-if="loading" class="space-y-4">
      <div class="skeleton h-40 rounded-[28px]" />
      <div class="skeleton h-24 rounded-2xl" />
      <div class="skeleton h-64 rounded-2xl" />
    </div>

    <EmptyState v-else-if="!order" icon="lucide:package-search" title="Order not found" text="Check your order number and phone, then try again.">
      <NuxtLink :to="{ path: '/track', query: { code } }" class="btn btn-primary">Track an order</NuxtLink>
    </EmptyState>

    <div v-else class="space-y-4">
      <!-- Hero -->
      <section v-if="placed" class="relative overflow-hidden rounded-[28px] bg-ink p-6 text-white md:p-10">
        <div class="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-tag/25 blur-2xl" />
        <div class="success-check mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-tag">
          <Icon name="lucide:check" class="h-7 w-7" />
        </div>
        <p class="text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">Order confirmed</p>
        <h1 class="mt-1 text-[34px] font-extrabold leading-[1.02] md:text-5xl">Thank you, {{ firstName }}!</h1>
        <p class="mt-3 max-w-md text-[15px] leading-relaxed text-white/70">
          We've got your order and we're getting it ready. Our team will call
          <b class="text-white">{{ order.phone }}</b> to confirm delivery.
        </p>
        <div class="mt-5 inline-flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3">
          <span class="text-xs text-white/60">Order number</span>
          <span class="font-display text-lg font-bold tracking-wide">{{ order.code }}</span>
          <button class="text-white/70 hover:text-white" aria-label="Copy order number" @click="copyCode">
            <Icon :name="copied ? 'lucide:check' : 'lucide:copy'" class="h-4 w-4" />
          </button>
        </div>
      </section>
      <section v-else>
        <NuxtLink v-if="isLoggedIn" to="/account" class="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
          <Icon name="lucide:arrow-left" class="h-4 w-4" /> My orders
        </NuxtLink>
        <p class="eyebrow">Order</p>
        <div class="mt-1 flex flex-wrap items-center gap-3">
          <h1 class="text-[32px] font-extrabold leading-none md:text-5xl">{{ order.code }}</h1>
          <StatusPill :status="order.status" />
        </div>
        <p class="mt-2 text-sm text-muted">Placed {{ dateTime(order.created_at) }}</p>
      </section>

      <!-- Bank transfer notice -->
      <section
        v-if="order.payment_method === 'bank_transfer' && order.payment_status === 'unpaid' && order.status !== 'cancelled'"
        class="rounded-2xl border-[1.5px] border-tag bg-tag-soft p-5"
      >
        <p class="flex items-center gap-2 font-semibold">
          <Icon name="lucide:landmark" class="h-5 w-5 text-tag" /> Complete your bank transfer
        </p>
        <p class="mt-1 text-sm text-ink/75">
          Transfer <b class="tabular">{{ money(order.total) }}</b> and use <b>{{ order.code }}</b> as the reference.
        </p>
        <dl v-if="config.bank_transfer.account_number" class="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt class="text-muted">Bank</dt><dd class="font-medium">{{ config.bank_transfer.bank_name }}</dd>
          <dt class="text-muted">Name</dt><dd class="font-medium">{{ config.bank_transfer.account_name }}</dd>
          <dt class="text-muted">Account</dt><dd class="font-medium tabular">{{ config.bank_transfer.account_number }}</dd>
        </dl>
      </section>

      <!-- Timeline -->
      <section class="card p-5 md:p-6">
        <h2 class="mb-5 text-lg font-bold">Order status</h2>
        <OrderTimeline :status="order.status" :history="order.status_history" />
      </section>

      <!-- Items -->
      <section class="card p-5 md:p-6">
        <h2 class="mb-4 text-lg font-bold">Items <span class="text-muted tabular">({{ itemCount }})</span></h2>
        <ul class="divide-y divide-line">
          <li v-for="i in order.items" :key="i.id" class="flex gap-3 py-3 first:pt-0">
            <img :src="img(i.image_url, 200)" :alt="i.product_name" class="h-20 w-16 shrink-0 rounded-lg bg-sand object-cover" />
            <div class="min-w-0 flex-1">
              <p v-if="i.brand_name" class="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">{{ i.brand_name }}</p>
              <p class="line-clamp-2 text-[15px] font-medium leading-snug">{{ i.product_name }}</p>
              <p class="mt-0.5 text-sm text-muted">
                <template v-if="i.variant_name !== 'One Size'">Size {{ i.variant_name }} · </template>Qty {{ i.quantity }}
              </p>
            </div>
            <p class="font-semibold tabular">{{ money(i.line_total) }}</p>
          </li>
        </ul>
        <div class="mt-4 border-t border-line pt-4">
          <OrderSummaryLines
            :subtotal="order.subtotal"
            :discount="order.discount"
            :coupon-code="order.coupon_code"
            :shipping="order.shipping_fee"
            :total="order.total"
          />
        </div>
      </section>

      <!-- Delivery + payment -->
      <section class="grid gap-4 md:grid-cols-2">
        <div class="card p-5">
          <p class="eyebrow mb-2">Delivering to</p>
          <p class="font-semibold">{{ order.customer_name }}</p>
          <p class="text-sm text-muted">{{ order.phone }}</p>
          <p class="mt-2 whitespace-pre-line text-sm">{{ order.address }}<br />{{ order.city }}</p>
          <p v-if="order.note" class="mt-2 text-sm italic text-muted">“{{ order.note }}”</p>
        </div>
        <div class="card p-5">
          <p class="eyebrow mb-2">Payment</p>
          <p class="font-semibold">{{ PAYMENT_LABEL[order.payment_method] }}</p>
          <p class="mt-1 text-sm" :class="order.payment_status === 'paid' ? 'text-success' : 'text-muted'">
            {{ order.payment_status === "paid" ? "Paid" : order.payment_status === "refunded" ? "Refunded" : order.payment_method === "cod" ? `Pay ${money(order.total)} on delivery` : "Awaiting transfer" }}
          </p>
        </div>
      </section>

      <div class="flex flex-col gap-3 pt-2 sm:flex-row">
        <NuxtLink to="/shop" class="btn btn-primary sm:flex-1">Continue shopping</NuxtLink>
        <NuxtLink v-if="!isLoggedIn && placed" :to="{ path: '/account/register', query: { email: order.email || undefined, name: order.customer_name } }" class="btn btn-ghost sm:flex-1">
          Create an account
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const { api } = useApi();
const { img } = useImg();
const { isLoggedIn } = useCustomer();
const config = useStoreConfig();
const toast = useToast();

const code = String(route.params.code || "").toUpperCase();
const placed = computed(() => route.query.placed === "1");
const order = ref<any>(null);
const loading = ref(true);
const copied = ref(false);

const firstName = computed(() => order.value?.customer_name?.split(" ")[0] || "there");
const itemCount = computed(() => order.value?.items.reduce((s: number, i: any) => s + i.quantity, 0) || 0);

useHead({ title: `Order ${code}` });

onMounted(async () => {
  const cached = sessionStorage.getItem(`ab_order_${code}`);
  if (cached) {
    order.value = JSON.parse(cached);
    loading.value = false;
  }
  try {
    const phone = route.query.phone as string | undefined;
    if (phone) order.value = await api(`/public/orders/track`, { query: { code, phone } });
    else if (isLoggedIn.value) order.value = await api(`/customer/orders/${code}`);
    else if (!order.value) return navigateTo({ path: "/track", query: { code } });
  } catch {
    if (!order.value) order.value = null;
  } finally {
    loading.value = false;
  }
});

async function copyCode() {
  await navigator.clipboard.writeText(code).catch(() => {});
  copied.value = true;
  toast.success("Order number copied");
  setTimeout(() => (copied.value = false), 1800);
}
</script>

<style scoped>
.success-check {
  animation: pop-in 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
@keyframes pop-in {
  0% {
    transform: scale(0) rotate(-45deg);
  }
  100% {
    transform: scale(1) rotate(0);
  }
}
</style>
