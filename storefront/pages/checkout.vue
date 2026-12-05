<template>
  <div class="container-x pb-36 pt-4 md:pb-16 md:pt-10">
    <div v-if="!cart.purchasable.value.length && !placing" class="py-10">
      <EmptyState icon="lucide:shopping-bag" title="Nothing to check out" text="Your bag is empty. Add a few things first.">
        <NuxtLink to="/shop" class="btn btn-primary">Start shopping</NuxtLink>
      </EmptyState>
    </div>

    <form v-else class="md:grid md:grid-cols-[1fr_400px] md:items-start md:gap-10" novalidate @submit.prevent="placeOrder">
      <!-- mobile summary toggle -->
      <button
        type="button"
        class="mb-4 flex w-full items-center justify-between rounded-2xl bg-surface px-4 py-3.5 md:hidden"
        :aria-expanded="summaryOpen"
        @click="summaryOpen = !summaryOpen"
      >
        <span class="flex items-center gap-2 text-sm font-semibold">
          <Icon name="lucide:shopping-bag" class="h-[18px] w-[18px]" />
          {{ summaryOpen ? "Hide" : "Show" }} order summary
          <Icon name="lucide:chevron-down" class="h-4 w-4 transition" :class="{ 'rotate-180': summaryOpen }" />
        </span>
        <span class="font-display text-lg font-bold tabular">{{ money(total) }}</span>
      </button>
      <div v-show="summaryOpen" class="mb-4 md:hidden">
        <div class="card p-4">
          <SummaryItems />
          <div class="mt-4 border-t border-line pt-4">
            <OrderSummaryLines
              :subtotal="cart.subtotal.value"
              :discount="discount"
              :coupon-code="coupon?.code"
              :shipping="shipping"
              :total="total"
            />
          </div>
        </div>
      </div>

      <div class="space-y-4">
        <h1 class="hidden text-5xl font-extrabold leading-none md:block">Checkout</h1>

        <!-- Contact -->
        <section class="card p-5 md:p-6">
          <StepTitle n="1" title="Contact" />
          <p v-if="!isLoggedIn" class="-mt-2 mb-4 text-sm text-muted">
            Have an account?
            <NuxtLink :to="{ path: '/account/login', query: { redirect: '/checkout' } }" class="font-semibold text-ink underline underline-offset-2">Sign in</NuxtLink>
            for faster checkout.
          </p>
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField v-slot="{ id }" label="Full name" :error="errors.customer_name" class="sm:col-span-2">
              <input :id="id" v-model="form.customer_name" class="field" :class="{ 'has-error': errors.customer_name }" autocomplete="name" placeholder="e.g. Sokha Chan" />
            </FormField>
            <FormField v-slot="{ id }" label="Phone number" :error="errors.phone" hint="Our rider will call this number">
              <input :id="id" v-model="form.phone" class="field" :class="{ 'has-error': errors.phone }" type="tel" inputmode="tel" autocomplete="tel" placeholder="012 345 678" />
            </FormField>
            <FormField v-slot="{ id }" label="Email" optional :error="errors.email" hint="For your receipt">
              <input :id="id" v-model="form.email" class="field" :class="{ 'has-error': errors.email }" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" />
            </FormField>
          </div>
        </section>

        <!-- Delivery -->
        <section class="card p-5 md:p-6">
          <StepTitle n="2" title="Delivery" />
          <div class="grid gap-4">
            <FormField v-slot="{ id }" label="Address" :error="errors.address">
              <textarea
                :id="id"
                v-model="form.address"
                rows="2"
                class="field"
                :class="{ 'has-error': errors.address }"
                autocomplete="street-address"
                placeholder="House no., street, sangkat / district"
              />
            </FormField>
            <FormField v-slot="{ id }" label="City / Province" :error="errors.city">
              <input :id="id" v-model="form.city" class="field" :class="{ 'has-error': errors.city }" autocomplete="address-level2" placeholder="e.g. Phnom Penh" />
            </FormField>
            <FormField v-slot="{ id }" label="Note for the rider" optional :error="errors.note">
              <input :id="id" v-model="form.note" class="field" placeholder="Landmark, gate colour, best time…" />
            </FormField>
          </div>
        </section>

        <!-- Payment -->
        <section class="card p-5 md:p-6">
          <StepTitle n="3" title="Payment" />
          <div class="grid gap-3">
            <label
              v-for="m in methods"
              :key="m.value"
              class="flex cursor-pointer items-start gap-3 rounded-2xl border-[1.5px] p-4 transition"
              :class="form.payment_method === m.value ? 'border-ink bg-paper' : 'border-line hover:border-ink/40'"
            >
              <input v-model="form.payment_method" type="radio" name="payment" :value="m.value" class="sr-only" />
              <span
                class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition"
                :class="form.payment_method === m.value ? 'border-ink' : 'border-line'"
              >
                <span class="h-2.5 w-2.5 rounded-full bg-ink transition" :class="form.payment_method === m.value ? 'scale-100' : 'scale-0'" />
              </span>
              <span class="flex-1">
                <span class="flex items-center justify-between font-semibold">
                  {{ m.label }}
                  <Icon :name="m.icon" class="h-5 w-5 text-muted" />
                </span>
                <span class="mt-0.5 block text-sm text-muted">{{ m.text }}</span>
              </span>
            </label>
          </div>
          <div v-if="form.payment_method === 'bank_transfer' && config.bank_transfer.account_number" class="mt-3 rounded-2xl bg-sand p-4 text-sm">
            <p class="mb-2 font-semibold">Transfer to</p>
            <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt class="text-muted">Bank</dt>
              <dd class="font-medium">{{ config.bank_transfer.bank_name }}</dd>
              <dt class="text-muted">Name</dt>
              <dd class="font-medium">{{ config.bank_transfer.account_name }}</dd>
              <dt class="text-muted">Account</dt>
              <dd class="font-medium tabular">{{ config.bank_transfer.account_number }}</dd>
            </dl>
            <p class="mt-2 text-muted">Use your order number as the reference. We'll confirm once received.</p>
          </div>
        </section>
      </div>

      <!-- Summary (desktop) + promo -->
      <aside class="mt-4 space-y-4 md:sticky md:top-24 md:mt-0">
        <div class="card p-5">
          <h2 class="mb-4 hidden text-xl font-bold md:block">Order summary</h2>
          <div class="hidden md:block"><SummaryItems /></div>

          <div class="md:mt-5 md:border-t md:border-line md:pt-5">
            <p class="label">Promo code</p>
            <div v-if="coupon" class="flex items-center justify-between rounded-xl bg-success-soft px-4 py-3">
              <span class="flex items-center gap-2 text-sm font-semibold text-success">
                <Icon name="lucide:ticket-check" class="h-[18px] w-[18px]" /> {{ coupon.code }} applied
              </span>
              <button type="button" class="text-sm font-semibold underline underline-offset-2" @click="removeCoupon">Remove</button>
            </div>
            <div v-else class="flex gap-2">
              <input
                v-model="couponInput"
                class="field uppercase"
                :class="{ 'has-error': couponError }"
                placeholder="Enter code"
                aria-label="Promo code"
                autocapitalize="characters"
                @keydown.enter.prevent="applyCoupon()"
              />
              <button type="button" class="btn btn-outline !h-12 shrink-0" :disabled="!couponInput.trim() || couponLoading" @click="applyCoupon()">
                <Icon v-if="couponLoading" name="lucide:loader-circle" class="h-4 w-4 animate-spin" />
                Apply
              </button>
            </div>
            <p v-if="couponError" class="mt-1.5 text-[13px] font-medium text-danger">{{ couponError }}</p>
          </div>

          <div class="mt-5 hidden border-t border-line pt-5 md:block">
            <OrderSummaryLines
              :subtotal="cart.subtotal.value"
              :discount="discount"
              :coupon-code="coupon?.code"
              :shipping="shipping"
              :total="total"
            />
          </div>

          <button type="submit" class="btn btn-accent mt-5 hidden w-full !h-14 text-base md:flex" :disabled="placing">
            <Icon v-if="placing" name="lucide:loader-circle" class="h-5 w-5 animate-spin" />
            {{ placing ? "Placing order…" : `Place order · ${money(total)}` }}
          </button>
        </div>
        <p class="flex items-center justify-center gap-1.5 text-xs text-muted">
          <Icon name="lucide:shield-check" class="h-4 w-4" /> Your details are only used to deliver your order.
        </p>
      </aside>

      <!-- sticky mobile CTA -->
      <div class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-4 pt-3 backdrop-blur-xl pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
        <button type="submit" class="btn btn-accent w-full !h-14 text-base" :disabled="placing">
          <Icon v-if="placing" name="lucide:loader-circle" class="h-5 w-5 animate-spin" />
          {{ placing ? "Placing order…" : `Place order · ${money(total)}` }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: "checkout" });
useHead({ title: "Checkout" });

const cart = useCart();
const config = useStoreConfig();
const toast = useToast();
const { api } = useApi();
const { img } = useImg();
const { isLoggedIn, customer, fetchMe } = useCustomer();

const ADDRESS_KEY = "ab_last_delivery";

const methods = [
  { value: "cod", label: "Cash on delivery", text: "Pay the rider when your order arrives.", icon: "lucide:banknote" },
  { value: "bank_transfer", label: "Bank transfer", text: "Transfer now — we ship as soon as it's confirmed.", icon: "lucide:landmark" },
];

const form = reactive({
  customer_name: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  note: "",
  payment_method: "cod",
});
const errors = ref<Record<string, string>>({});
watch(
  () => ({ ...form }),
  (now, before) => {
    for (const k of Object.keys(now) as (keyof typeof form)[]) {
      if (now[k] !== before[k] && errors.value[k]) {
        const { [k]: _, ...rest } = errors.value;
        errors.value = rest;
      }
    }
  },
);
const placing = ref(false);
const summaryOpen = ref(false);

/* ---------- coupon ---------- */
const coupon = ref<{ code: string; discount: number } | null>(null);
const couponInput = ref("");
const couponError = ref("");
const couponLoading = ref(false);
const discount = computed(() => coupon.value?.discount || 0);
const { shipping, total } = useTotals(discount);

async function applyCoupon(silent = false) {
  const code = (coupon.value?.code || couponInput.value).trim().toUpperCase();
  if (!code) return;
  couponLoading.value = true;
  couponError.value = "";
  try {
    const res = await api<any>("/public/coupons/validate", {
      method: "POST",
      body: { code, subtotal: cart.subtotal.value },
    });
    coupon.value = { code: res.code, discount: res.discount };
    couponInput.value = "";
    if (silent !== true) toast.success(`${res.code} applied — you save ${money(res.discount)}`);
  } catch (e: any) {
    coupon.value = null;
    couponError.value = e.message;
  } finally {
    couponLoading.value = false;
  }
}

function removeCoupon() {
  coupon.value = null;
  couponError.value = "";
}

watch(
  () => cart.subtotal.value,
  () => coupon.value && applyCoupon(true),
);

/* ---------- prefill ---------- */
onMounted(async () => {
  await cart.refresh();
  try {
    const saved = JSON.parse(localStorage.getItem(ADDRESS_KEY) || "null");
    if (saved) Object.assign(form, saved, { note: "" });
  } catch {
    /* ignore */
  }
  if (isLoggedIn.value) {
    const c = customer.value || (await fetchMe());
    if (c) {
      form.customer_name ||= c.name || "";
      form.email ||= c.email || "";
      form.phone ||= c.phone || "";
      form.address ||= c.address || "";
      form.city ||= c.city || "";
    }
  }
});

/* ---------- validate + place ---------- */
function validate() {
  const e: Record<string, string> = {};
  if (!form.customer_name.trim()) e.customer_name = "Please enter your name";
  if (!/^\+?[0-9 ()-]{6,20}$/.test(form.phone.trim())) e.phone = "Enter a valid phone number";
  if (form.email && !/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = "Enter a valid email";
  if (!form.address.trim()) e.address = "Please enter your delivery address";
  if (!form.city.trim()) e.city = "Please enter your city or province";
  errors.value = e;
  return !Object.keys(e).length;
}

async function placeOrder() {
  if (placing.value) return;
  if (!validate()) {
    await nextTick();
    document.querySelector(".has-error")?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  placing.value = true;
  try {
    const order = await api<any>("/public/orders", {
      method: "POST",
      body: {
        ...form,
        email: form.email.trim() || undefined,
        note: form.note.trim() || undefined,
        coupon_code: coupon.value?.code,
        items: cart.purchasable.value.map((i) => ({ variant_id: i.variant_id, quantity: i.quantity })),
      },
    });

    const { note, ...delivery } = form;
    localStorage.setItem(ADDRESS_KEY, JSON.stringify(delivery));
    sessionStorage.setItem(`ab_order_${order.code}`, JSON.stringify(order));
    await navigateTo({ path: `/order/${order.code}`, query: { placed: "1", phone: order.phone } });
    cart.clear();
  } catch (e: any) {
    placing.value = false;
    if (Object.keys(e.fields || {}).length) {
      errors.value = e.fields;
      toast.error("Please check the highlighted fields");
    } else if (e.data?.items) {
      await cart.refresh();
      toast.error(e.message);
      navigateTo("/cart");
    } else {
      if (/code/i.test(e.message)) removeCoupon();
      toast.error(e.message);
    }
  }
}

/* ---------- small inline components ---------- */
const StepTitle = defineComponent({
  props: { n: String, title: String },
  setup(props) {
    return () =>
      h("h2", { class: "mb-4 flex items-center gap-3 text-xl font-bold" }, [
        h("span", { class: "flex h-7 w-7 items-center justify-center rounded-full bg-ink font-sans text-[13px] font-bold text-white" }, props.n),
        props.title,
      ]);
  },
});

const SummaryItems = defineComponent({
  setup() {
    return () =>
      h(
        "ul",
        { class: "space-y-3" },
        cart.purchasable.value.map((i) =>
          h("li", { key: i.variant_id, class: "flex items-center gap-3" }, [
            h("div", { class: "relative shrink-0" }, [
              h("img", { src: img(i.image, 160), alt: i.name, class: "h-16 w-14 rounded-lg bg-sand object-cover" }),
              h(
                "span",
                { class: "absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] font-bold text-white" },
                String(i.quantity),
              ),
            ]),
            h("div", { class: "min-w-0 flex-1" }, [
              h("p", { class: "truncate text-sm font-medium" }, i.name),
              h("p", { class: "text-xs text-muted" }, i.variant_name === "One Size" ? i.brand || "" : `Size ${i.variant_name}`),
            ]),
            h("p", { class: "text-sm font-semibold tabular" }, money(i.price * i.quantity)),
          ]),
        ),
      );
  },
});
</script>
