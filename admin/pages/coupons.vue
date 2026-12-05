<script setup lang="ts">
import { ApiError } from "~/composables/useApi";

useHead({ title: "Coupons · Affordable Brands Admin" });
const { api } = useApi();
const toast = useToast();
const { data, pending, refresh } = useAsyncData("coupons", () => api<any[]>("/admin/coupons"));

function state(c: any) {
  const now = Date.now();
  if (!c.is_active) return "inactive";
  if (c.starts_at && new Date(c.starts_at).getTime() > now) return "scheduled";
  if (c.ends_at && new Date(c.ends_at).getTime() < now) return "expired";
  if (c.usage_limit && c.used_count >= c.usage_limit) return "expired";
  return "active";
}
function valueLabel(c: any) {
  return c.type === "percent" ? `${+c.value}% off` : `${formatMoney(c.value)} off`;
}
function windowLabel(c: any) {
  if (!c.starts_at && !c.ends_at) return "No end date";
  if (c.starts_at && c.ends_at) return `${formatDate(c.starts_at)} – ${formatDate(c.ends_at)}`;
  return c.ends_at ? `Until ${formatDate(c.ends_at)}` : `From ${formatDate(c.starts_at)}`;
}

const open = ref(false);
const editing = ref<any>(null);
const errors = ref<Record<string, string[]>>({});
const saving = ref(false);
const form = reactive({
  code: "",
  type: "percent",
  value: null as number | null,
  min_subtotal: null as number | null,
  max_discount: null as number | null,
  usage_limit: "" as string | number,
  starts_at: "",
  ends_at: "",
  is_active: true,
});

const toLocalDate = (v?: string | null) => (v ? new Date(v).toISOString().slice(0, 10) : "");

function openForm(c?: any) {
  editing.value = c || null;
  errors.value = {};
  form.code = c?.code || "";
  form.type = c?.type || "percent";
  form.value = c?.value ?? null;
  form.min_subtotal = c?.min_subtotal || null;
  form.max_discount = c?.max_discount ?? null;
  form.usage_limit = c?.usage_limit ?? "";
  form.starts_at = toLocalDate(c?.starts_at);
  form.ends_at = toLocalDate(c?.ends_at);
  form.is_active = c?.is_active ?? true;
  open.value = true;
}

async function save() {
  const e: Record<string, string[]> = {};
  if (!/^[A-Za-z0-9_-]{3,50}$/.test(form.code.trim())) e.code = ["3–50 letters, numbers, - or _"];
  if (!form.value || form.value <= 0) e.value = ["Enter a value"];
  if (form.type === "percent" && (form.value || 0) > 100) e.value = ["Max 100%"];
  errors.value = e;
  if (Object.keys(e).length) return;

  saving.value = true;
  const body = {
    code: form.code.trim().toUpperCase(),
    type: form.type,
    value: form.value,
    min_subtotal: form.min_subtotal || 0,
    max_discount: form.type === "percent" ? form.max_discount || null : null,
    usage_limit: form.usage_limit === "" ? null : +form.usage_limit,
    starts_at: form.starts_at ? new Date(`${form.starts_at}T00:00:00`).toISOString() : null,
    ends_at: form.ends_at ? new Date(`${form.ends_at}T23:59:59`).toISOString() : null,
    is_active: form.is_active,
  };
  try {
    await api(editing.value ? `/admin/coupons/${editing.value.id}` : "/admin/coupons", {
      method: editing.value ? "PATCH" : "POST",
      body,
    });
    toast.success(editing.value ? "Coupon saved" : "Coupon created");
    open.value = false;
    refresh();
  } catch (err) {
    if (err instanceof ApiError) errors.value = err.fields;
  } finally {
    saving.value = false;
  }
}

const toDelete = ref<any>(null);
const deleting = ref(false);
async function remove() {
  deleting.value = true;
  try {
    await api(`/admin/coupons/${toDelete.value.id}`, { method: "DELETE" });
    toast.success("Coupon deleted");
    toDelete.value = null;
    refresh();
  } finally {
    deleting.value = false;
  }
}

async function copy(code: string) {
  try {
    await navigator.clipboard.writeText(code);
    toast.success(`${code} copied`);
  } catch {
    /* ignore */
  }
}
</script>

<template>
  <div>
    <PageHeader title="Coupons" subtitle="Promo codes customers enter at checkout.">
      <button class="btn btn-primary" @click="openForm()"><Icon name="lucide:plus" class="size-4" /> New coupon</button>
    </PageHeader>

    <div v-if="pending && !data" class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <div v-for="i in 3" :key="i" class="card h-44 animate-pulse" />
    </div>
    <div v-else-if="data?.length" class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <article v-for="c in data" :key="c.id" class="card relative flex flex-col overflow-hidden">
        <div class="flex items-start justify-between gap-3 p-4 sm:p-5">
          <div class="min-w-0">
            <button class="num group inline-flex items-center gap-1.5 font-display text-[22px] font-extrabold tracking-tight" title="Copy code" @click="copy(c.code)">
              {{ c.code }} <Icon name="lucide:copy" class="size-3.5 text-muted opacity-0 transition group-hover:opacity-100" />
            </button>
            <p class="mt-0.5 text-[15px] font-semibold text-tag">{{ valueLabel(c) }}</p>
          </div>
          <StatusBadge :status="state(c)" />
        </div>
        <div class="relative mx-4 border-t border-dashed border-line sm:mx-5">
          <span class="absolute -top-2.5 -left-7 size-5 rounded-full border border-line bg-paper sm:-left-8" />
          <span class="absolute -top-2.5 -right-7 size-5 rounded-full border border-line bg-paper sm:-right-8" />
        </div>
        <dl class="num grid flex-1 grid-cols-2 gap-x-4 gap-y-2.5 p-4 text-[13px] sm:p-5">
          <div><dt class="text-muted">Min. spend</dt><dd class="font-medium">{{ c.min_subtotal ? formatMoney(c.min_subtotal) : "None" }}</dd></div>
          <div><dt class="text-muted">Max discount</dt><dd class="font-medium">{{ c.max_discount ? formatMoney(c.max_discount) : "—" }}</dd></div>
          <div><dt class="text-muted">Used</dt><dd class="font-medium">{{ c.used_count }}{{ c.usage_limit ? ` / ${c.usage_limit}` : "" }}</dd></div>
          <div><dt class="text-muted">Valid</dt><dd class="font-medium">{{ windowLabel(c) }}</dd></div>
        </dl>
        <div class="flex border-t border-line">
          <button class="flex h-11 flex-1 items-center justify-center gap-1.5 text-[13px] font-semibold hover:bg-paper" @click="openForm(c)">
            <Icon name="lucide:pencil" class="size-3.5" /> Edit
          </button>
          <button class="flex h-11 flex-1 items-center justify-center gap-1.5 border-l border-line text-[13px] font-semibold text-danger hover:bg-red-50" @click="toDelete = c">
            <Icon name="lucide:trash-2" class="size-3.5" /> Delete
          </button>
        </div>
      </article>
    </div>
    <div v-else class="card">
      <EmptyState title="No coupons yet" message="Create a code like WELCOME10 to reward new shoppers." icon="lucide:ticket-percent">
        <button class="btn btn-primary" @click="openForm()"><Icon name="lucide:plus" class="size-4" /> New coupon</button>
      </EmptyState>
    </div>

    <AppModal :open="open" :title="editing ? 'Edit coupon' : 'New coupon'" @close="open = false">
      <form id="coupon-form" novalidate class="space-y-4 pb-2" @submit.prevent="save">
        <div>
          <label class="label" for="cp-code">Code</label>
          <input id="cp-code" v-model="form.code" class="input num uppercase" :class="{ 'input-error': errors.code }" placeholder="WELCOME10" maxlength="50" autocapitalize="characters" />
          <FieldError :errors="errors" name="code" />
        </div>
        <div>
          <span class="label">Discount type</span>
          <div class="grid grid-cols-2 gap-1 rounded-xl bg-paper p-1">
            <button v-for="t in [{ k: 'percent', l: 'Percentage' }, { k: 'fixed', l: 'Fixed amount' }]" :key="t.k" type="button" class="h-10 rounded-lg text-sm font-semibold transition" :class="form.type === t.k ? 'bg-surface shadow-sm' : 'text-muted'" @click="form.type = t.k">
              {{ t.l }}
            </button>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="label" for="cp-value">{{ form.type === "percent" ? "Percent off" : "Amount off" }}</label>
            <div v-if="form.type === 'percent'" class="relative">
              <input id="cp-value" v-model.number="form.value" type="number" min="1" max="100" class="input num pr-8" :class="{ 'input-error': errors.value }" />
              <span class="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-muted">%</span>
            </div>
            <MoneyInput v-else id="cp-value" v-model="form.value" :invalid="!!errors.value" />
            <FieldError :errors="errors" name="value" />
          </div>
          <div v-if="form.type === 'percent'">
            <label class="label" for="cp-max">Max discount</label>
            <MoneyInput id="cp-max" v-model="form.max_discount" placeholder="No cap" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="label" for="cp-min">Min. spend</label>
            <MoneyInput id="cp-min" v-model="form.min_subtotal" placeholder="None" />
          </div>
          <div>
            <label class="label" for="cp-limit">Usage limit</label>
            <input id="cp-limit" v-model="form.usage_limit" type="number" min="1" class="input num" placeholder="Unlimited" />
            <FieldError :errors="errors" name="usage_limit" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="label" for="cp-start">Starts</label>
            <input id="cp-start" v-model="form.starts_at" type="date" class="input" />
          </div>
          <div>
            <label class="label" for="cp-end">Ends</label>
            <input id="cp-end" v-model="form.ends_at" type="date" class="input" :class="{ 'input-error': errors.ends_at }" />
            <FieldError :errors="errors" name="ends_at" />
          </div>
        </div>
        <AppToggle v-model="form.is_active" label="Active" description="Inactive codes are rejected at checkout." />
      </form>
      <template #footer>
        <button class="btn btn-secondary flex-1 sm:flex-none" @click="open = false">Cancel</button>
        <button type="submit" form="coupon-form" class="btn btn-primary flex-1 sm:flex-none" :disabled="saving">
          <Icon v-if="saving" name="lucide:loader-circle" class="size-4 animate-spin" /> Save coupon
        </button>
      </template>
    </AppModal>

    <ConfirmDialog :open="!!toDelete" :title="`Delete ${toDelete?.code}?`" message="Customers will no longer be able to use this code. Past orders keep their discount." confirm-text="Delete" danger :loading="deleting" @close="toDelete = null" @confirm="remove" />
  </div>
</template>
