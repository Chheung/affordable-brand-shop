<script setup lang="ts">
import type { OrderStatus } from "~/utils/format";

const route = useRoute();
const { api } = useApi();
const toast = useToast();
const img = useImg();
const id = computed(() => +route.params.id);

const { data: order, refresh, error } = useAsyncData(`order-${route.params.id}`, () => api<any>(`/admin/orders/${id.value}`));
useHead({ title: computed(() => `${order.value?.code || "Order"} · Affordable Brands Admin`) });

const nextStatuses = computed<OrderStatus[]>(() => (order.value ? NEXT_STATUS[order.value.status as OrderStatus] : []));
const actionLabel: Record<string, { label: string; icon: string }> = {
  confirmed: { label: "Confirm order", icon: "lucide:check" },
  shipped: { label: "Mark as shipped", icon: "lucide:truck" },
  delivered: { label: "Mark as delivered", icon: "lucide:package-check" },
  cancelled: { label: "Cancel order", icon: "lucide:x" },
};

const dialog = ref<OrderStatus | null>(null);
const note = ref("");
const saving = ref(false);

function openStatus(s: OrderStatus) {
  note.value = "";
  dialog.value = s;
}

async function applyStatus() {
  if (!dialog.value) return;
  saving.value = true;
  try {
    order.value = await api(`/admin/orders/${id.value}/status`, {
      method: "PATCH",
      body: { status: dialog.value, ...(note.value.trim() ? { note: note.value.trim() } : {}) },
    });
    toast.success(`Order ${dialog.value}`);
    dialog.value = null;
    refreshPendingCount();
  } finally {
    saving.value = false;
  }
}

const payBusy = ref(false);
async function setPayment(ps: string) {
  if (ps === order.value.payment_status) return;
  payBusy.value = true;
  try {
    order.value = await api(`/admin/orders/${id.value}/payment`, { method: "PATCH", body: { payment_status: ps } });
    toast.success(`Payment marked ${ps}`);
  } finally {
    payBusy.value = false;
  }
}

async function copy(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${what} copied`);
  } catch {
    toast.error("Couldn't copy");
  }
}

const steps = ["pending", "confirmed", "shipped", "delivered"];
const timeline = computed(() => [...(order.value?.status_history || [])].reverse());
const itemCount = computed(() => (order.value?.items || []).reduce((s: number, i: any) => s + i.quantity, 0));
</script>

<template>
  <div>
    <div v-if="error" class="card">
      <EmptyState title="Order not found" message="It may have been removed." icon="lucide:search-x">
        <NuxtLink to="/orders" class="btn btn-secondary">Back to orders</NuxtLink>
      </EmptyState>
    </div>

    <div v-else-if="!order" class="space-y-3">
      <div class="h-16 w-1/2 animate-pulse rounded-xl bg-sand" />
      <div class="card h-64 animate-pulse" />
    </div>

    <template v-else>
      <PageHeader :title="order.code" :subtitle="`Placed ${formatDateTime(order.created_at)} · ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`" back="/orders">
        <StatusBadge :status="order.status" class="h-8 px-3 text-[13px]" />
      </PageHeader>

      <div v-if="order.status !== 'cancelled'" class="card mb-3 p-4 sm:p-5">
        <ol class="flex items-center">
          <li v-for="(s, i) in steps" :key="s" class="flex flex-1 items-center last:flex-none">
            <div class="flex flex-col items-center gap-1.5">
              <span
                class="grid size-8 place-items-center rounded-full text-[12px] font-bold"
                :class="steps.indexOf(order.status) >= i ? 'bg-ink text-white' : 'bg-paper text-muted ring-1 ring-line'"
              >
                <Icon v-if="steps.indexOf(order.status) > i || order.status === 'delivered'" name="lucide:check" class="size-4" />
                <template v-else>{{ i + 1 }}</template>
              </span>
              <span class="text-[11.5px] font-medium capitalize sm:text-[12.5px]" :class="steps.indexOf(order.status) >= i ? 'text-ink' : 'text-muted'">{{ s }}</span>
            </div>
            <span v-if="i < steps.length - 1" class="mx-1.5 mb-5 h-0.5 flex-1 rounded-full sm:mx-3" :class="steps.indexOf(order.status) > i ? 'bg-ink' : 'bg-line'" />
          </li>
        </ol>
      </div>
      <div v-else class="mb-3 flex items-start gap-3 rounded-2xl border border-line bg-stone-100 p-4 text-sm">
        <Icon name="lucide:ban" class="mt-0.5 size-5 shrink-0 text-stone-500" />
        <p><span class="font-semibold">This order was cancelled.</span> Items were returned to stock<span v-if="order.coupon_code"> and the coupon use was released</span>.</p>
      </div>

      <div class="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div class="space-y-3">
          <section class="card overflow-hidden">
            <h2 class="section-title px-4 pt-4 pb-1 sm:px-5">Items</h2>
            <ul class="divide-y divide-line">
              <li v-for="i in order.items" :key="i.id" class="flex gap-3 px-4 py-3.5 sm:px-5">
                <img v-if="i.image_url" :src="img(i.image_url)" alt="" class="h-16 w-14 shrink-0 rounded-lg bg-sand object-cover" />
                <div v-else class="grid h-16 w-14 shrink-0 place-items-center rounded-lg bg-paper"><Icon name="lucide:image" class="size-5 text-muted" /></div>
                <div class="min-w-0 flex-1">
                  <p class="text-[12px] font-semibold tracking-wide text-muted uppercase">{{ i.brand_name }}</p>
                  <component :is="i.product_id ? resolveComponent('NuxtLink') : 'p'" :to="i.product_id ? `/products/${i.product_id}` : undefined" class="line-clamp-2 text-sm font-semibold hover:underline">
                    {{ i.product_name }}
                  </component>
                  <p class="num mt-0.5 text-[13px] text-muted">Size {{ i.variant_name }} · {{ i.quantity }} × {{ formatMoney(i.unit_price) }}</p>
                </div>
                <p class="num text-sm font-semibold">{{ formatMoney(i.line_total) }}</p>
              </li>
            </ul>
            <dl class="num space-y-2 border-t border-line bg-paper/40 px-4 py-4 text-sm sm:px-5">
              <div class="flex justify-between"><dt class="text-muted">Subtotal</dt><dd>{{ formatMoney(order.subtotal) }}</dd></div>
              <div v-if="order.discount > 0" class="flex justify-between">
                <dt class="text-muted">Discount <span v-if="order.coupon_code" class="ml-1 rounded-md bg-tag-soft px-1.5 py-0.5 text-[11.5px] font-bold text-tag">{{ order.coupon_code }}</span></dt>
                <dd class="text-success">−{{ formatMoney(order.discount) }}</dd>
              </div>
              <div class="flex justify-between"><dt class="text-muted">Shipping</dt><dd>{{ order.shipping_fee > 0 ? formatMoney(order.shipping_fee) : "Free" }}</dd></div>
              <div class="flex justify-between border-t border-line pt-2.5 text-base font-bold"><dt>Total</dt><dd>{{ formatMoney(order.total) }}</dd></div>
            </dl>
          </section>

          <section class="card p-4 sm:p-5">
            <h2 class="section-title mb-3">Activity</h2>
            <ol class="relative space-y-4 pl-6">
              <span class="absolute top-2 bottom-2 left-[7px] w-px bg-line" />
              <li v-for="(h, i) in timeline" :key="i" class="relative">
                <span class="absolute top-1 -left-6 size-[15px] rounded-full border-[3px] border-surface" :class="i === 0 ? 'bg-tag' : 'bg-line'" />
                <p class="text-sm"><span class="font-semibold capitalize">{{ h.status }}</span><span v-if="h.by" class="text-muted"> by {{ h.by }}</span></p>
                <p class="num text-[12.5px] text-muted">{{ formatDateTime(h.at) }}</p>
                <p v-if="h.note" class="mt-1.5 rounded-lg bg-paper px-3 py-2 text-[13px]">“{{ h.note }}”</p>
              </li>
            </ol>
          </section>
        </div>

        <div class="space-y-3">
          <section v-if="nextStatuses.length" class="card hidden p-4 sm:p-5 lg:block">
            <h2 class="section-title mb-3">Next step</h2>
            <div class="space-y-2">
              <button
                v-for="s in nextStatuses"
                :key="s"
                class="btn w-full"
                :class="s === 'cancelled' ? 'btn-ghost text-danger hover:bg-red-50' : 'btn-primary'"
                @click="openStatus(s)"
              >
                <Icon :name="actionLabel[s].icon" class="size-4" /> {{ actionLabel[s].label }}
              </button>
            </div>
          </section>

          <section class="card p-4 sm:p-5">
            <div class="mb-3 flex items-center justify-between">
              <h2 class="section-title">Customer</h2>
              <NuxtLink v-if="order.customer" :to="`/customers/${order.customer.id}`" class="text-[13px] font-semibold text-muted hover:text-ink">Profile</NuxtLink>
              <span v-else class="rounded-md bg-paper px-2 py-0.5 text-[11.5px] font-semibold text-muted">Guest</span>
            </div>
            <p class="font-semibold">{{ order.customer_name }}</p>
            <div class="mt-3 grid grid-cols-2 gap-2">
              <a :href="`tel:${order.phone.replace(/\s/g, '')}`" class="btn btn-secondary btn-sm h-10"><Icon name="lucide:phone" class="size-4" /> Call</a>
              <a v-if="order.email" :href="`mailto:${order.email}`" class="btn btn-secondary btn-sm h-10"><Icon name="lucide:mail" class="size-4" /> Email</a>
            </div>
            <dl class="mt-4 space-y-3 text-sm">
              <div><dt class="text-[12px] text-muted">Phone</dt><dd class="num">{{ order.phone }}</dd></div>
              <div v-if="order.email"><dt class="text-[12px] text-muted">Email</dt><dd class="break-all">{{ order.email }}</dd></div>
              <div>
                <dt class="flex items-center justify-between text-[12px] text-muted">
                  Delivery address
                  <button class="inline-flex items-center gap-1 font-semibold text-ink" @click="copy(`${order.address}, ${order.city}`, 'Address')">
                    <Icon name="lucide:copy" class="size-3.5" /> Copy
                  </button>
                </dt>
                <dd class="leading-relaxed">{{ order.address }}<br />{{ order.city }}</dd>
              </div>
              <div v-if="order.note">
                <dt class="text-[12px] text-muted">Customer note</dt>
                <dd class="mt-1 rounded-lg bg-tag-soft/60 px-3 py-2">{{ order.note }}</dd>
              </div>
            </dl>
          </section>

          <section class="card p-4 sm:p-5">
            <div class="mb-3 flex items-center justify-between">
              <h2 class="section-title">Payment</h2>
              <StatusBadge :status="order.payment_status" />
            </div>
            <p class="flex items-center gap-2 text-sm">
              <Icon :name="order.payment_method === 'cod' ? 'lucide:banknote' : 'lucide:landmark'" class="size-4 text-muted" />
              {{ PAYMENT_LABEL[order.payment_method] }}
            </p>
            <div class="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-paper p-1">
              <button
                v-for="ps in ['unpaid', 'paid', 'refunded']"
                :key="ps"
                class="h-9 rounded-lg text-[13px] font-semibold capitalize transition"
                :class="order.payment_status === ps ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'"
                :disabled="payBusy"
                @click="setPayment(ps)"
              >
                {{ ps }}
              </button>
            </div>
            <p v-if="order.payment_method === 'cod'" class="hint">COD orders are marked paid automatically when delivered.</p>
          </section>
        </div>
      </div>

      <div
        v-if="nextStatuses.length"
        class="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-surface/95 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)] backdrop-blur-md lg:hidden"
      >
        <button
          v-if="nextStatuses.includes('cancelled')"
          class="btn btn-secondary h-12 w-12 shrink-0 px-0 text-danger"
          aria-label="Cancel order"
          @click="openStatus('cancelled')"
        >
          <Icon name="lucide:x" class="size-5" />
        </button>
        <button
          v-for="s in nextStatuses.filter((x) => x !== 'cancelled')"
          :key="s"
          class="btn btn-primary h-12 flex-1"
          @click="openStatus(s)"
        >
          <Icon :name="actionLabel[s].icon" class="size-4" /> {{ actionLabel[s].label }}
        </button>
      </div>

      <ConfirmDialog
        :open="!!dialog"
        :title="dialog ? actionLabel[dialog].label : ''"
        :confirm-text="dialog === 'cancelled' ? 'Cancel order' : 'Update status'"
        :danger="dialog === 'cancelled'"
        :loading="saving"
        @close="dialog = null"
        @confirm="applyStatus"
      >
        <p v-if="dialog === 'cancelled'" class="mb-4 text-[15px] leading-relaxed text-muted">
          This can't be undone. All {{ itemCount }} items go back into stock<span v-if="order.coupon_code">, the coupon use is released</span><span v-if="order.payment_status === 'paid'"> and payment is marked refunded</span>.
        </p>
        <p v-else class="mb-4 text-[15px] leading-relaxed text-muted">
          Move {{ order.code }} from <b class="text-ink capitalize">{{ order.status }}</b> to <b class="text-ink capitalize">{{ dialog }}</b>.
        </p>
        <label class="label" for="note">Note <span class="font-normal text-muted">(optional)</span></label>
        <textarea id="note" v-model="note" rows="2" maxlength="500" class="input" placeholder="e.g. Called customer, courier booked" />
      </ConfirmDialog>
    </template>
  </div>
</template>
