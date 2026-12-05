<script setup lang="ts">
import { ApiError } from "~/composables/useApi";

const props = defineProps<{ product?: any }>();
const { api, upload } = useApi();
const toast = useToast();
const img = useImg();
const { categories, brands, load } = useCatalogOptions();
onMounted(() => load(true));

interface VariantRow {
  key: number;
  id?: number;
  name: string;
  sku: string;
  stock: number | null;
}
let k = 0;

const p = props.product;
const form = reactive({
  name: p?.name || "",
  slug: p?.slug || "",
  description: p?.description || "",
  brand_id: p?.brand_id ? String(p.brand_id) : "",
  category_id: p?.category_id ? String(p.category_id) : "",
  price: (p?.price ?? null) as number | null,
  compare_at_price: (p?.compare_at_price ?? null) as number | null,
  images: [...(p?.images || [])] as string[],
  is_active: p?.is_active ?? true,
  is_featured: p?.is_featured ?? false,
  variants: (p?.variants?.length
    ? p.variants.map((v: any) => ({ key: ++k, id: v.id, name: v.name, sku: v.sku || "", stock: v.stock }))
    : [{ key: ++k, name: "", sku: "", stock: 0 }]) as VariantRow[],
});

const errors = ref<Record<string, string[]>>({});
const saving = ref(false);
const isEdit = computed(() => !!p?.id);
const pct = computed(() => discountPct(form.price, form.compare_at_price));
const totalStock = computed(() => form.variants.reduce((s, v) => s + (+(v.stock ?? 0) || 0), 0));

const dirty = ref(false);
watch(form, () => (dirty.value = true), { deep: true });
onBeforeRouteLeave(() => {
  if (dirty.value && !saving.value && !window.confirm("Discard unsaved changes?")) return false;
});

/* ---------------------------- images ---------------------------- */
const uploading = ref(0);
const fileInput = ref<HTMLInputElement>();
const urlInput = ref("");

async function onFiles(e: Event) {
  const files = Array.from((e.target as HTMLInputElement).files || []);
  (e.target as HTMLInputElement).value = "";
  const room = 10 - form.images.length;
  if (files.length > room) toast.error(`You can add ${room} more image${room === 1 ? "" : "s"} (max 10).`);
  for (const file of files.slice(0, room)) {
    uploading.value++;
    try {
      const res = await upload(file);
      form.images.push(res.url);
    } catch {
      /* toast shown */
    } finally {
      uploading.value--;
    }
  }
}

function addUrl() {
  const u = urlInput.value.trim();
  if (!/^https?:\/\/\S+$/i.test(u)) return toast.error("Paste a full image URL starting with http(s)://");
  if (form.images.length >= 10) return toast.error("Max 10 images.");
  form.images.push(u);
  urlInput.value = "";
}

function moveImage(i: number, d: -1 | 1) {
  const j = i + d;
  if (j < 0 || j >= form.images.length) return;
  [form.images[i], form.images[j]] = [form.images[j], form.images[i]];
}
function makeCover(i: number) {
  const [x] = form.images.splice(i, 1);
  form.images.unshift(x);
}

/* --------------------------- variants --------------------------- */
const PRESETS = [
  { label: "XS – XL", values: ["XS", "S", "M", "L", "XL"] },
  { label: "28 – 36", values: ["28", "30", "32", "34", "36"] },
  { label: "EU 39 – 44", values: ["39", "40", "41", "42", "43", "44"] },
  { label: "One Size", values: ["One Size"] },
];

function addVariant() {
  form.variants.push({ key: ++k, name: "", sku: "", stock: 0 });
}
function removeVariant(i: number) {
  if (form.variants.length === 1) return toast.error("A product needs at least one variant.");
  form.variants.splice(i, 1);
}
function moveVariant(i: number, d: -1 | 1) {
  const j = i + d;
  if (j < 0 || j >= form.variants.length) return;
  [form.variants[i], form.variants[j]] = [form.variants[j], form.variants[i]];
}
function applyPreset(values: string[]) {
  const existing = new Set(form.variants.map((v) => v.name.trim().toLowerCase()));
  const blank = form.variants.filter((v) => !v.name.trim() && !v.id);
  form.variants = form.variants.filter((v) => !blank.includes(v));
  for (const name of values) {
    if (!existing.has(name.toLowerCase())) form.variants.push({ key: ++k, name, sku: "", stock: 0 });
  }
}

/* ----------------------------- save ----------------------------- */
function err(name: string) {
  return errors.value[name]?.[0];
}
function variantErr(i: number, f: string) {
  return errors.value[`variants.${i}.${f}`]?.[0];
}

function clientValidate() {
  const e: Record<string, string[]> = {};
  if (!form.name.trim()) e.name = ["Product name is required"];
  if (form.price == null) e.price = ["Price is required"];
  if (form.compare_at_price != null && form.price != null && form.compare_at_price <= form.price) {
    e.compare_at_price = ["Must be higher than the price, or leave empty"];
  }
  form.variants.forEach((v, i) => {
    if (!v.name.trim()) e[`variants.${i}.name`] = ["Required"];
    if (v.stock == null || v.stock < 0 || !Number.isInteger(+v.stock)) e[`variants.${i}.stock`] = ["0 or more"];
  });
  const names = form.variants.map((v) => v.name.trim().toLowerCase()).filter(Boolean);
  if (new Set(names).size !== names.length) e.variants = ["Variant names must be unique"];
  errors.value = e;
  return !Object.keys(e).length;
}

const emit = defineEmits<{ saved: [product: any] }>();

async function save() {
  if (!clientValidate()) {
    toast.error("Please fix the highlighted fields.");
    return;
  }
  saving.value = true;
  const body = {
    name: form.name.trim(),
    ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
    description: form.description.trim() || null,
    brand_id: form.brand_id ? +form.brand_id : null,
    category_id: form.category_id ? +form.category_id : null,
    price: form.price,
    compare_at_price: form.compare_at_price || null,
    images: form.images,
    is_active: form.is_active,
    is_featured: form.is_featured,
    variants: form.variants.map((v) => ({
      ...(v.id ? { id: v.id } : {}),
      name: v.name.trim(),
      sku: v.sku.trim() || null,
      stock: +(v.stock ?? 0),
    })),
  };
  try {
    const saved = await api<any>(isEdit.value ? `/admin/products/${p.id}` : "/admin/products", {
      method: isEdit.value ? "PATCH" : "POST",
      body,
    });
    errors.value = {};
    dirty.value = false;
    toast.success(isEdit.value ? "Product saved" : "Product created");
    emit("saved", saved);
  } catch (e) {
    if (e instanceof ApiError) errors.value = e.fields;
  } finally {
    saving.value = false;
  }
}

/* ---------------------------- delete ---------------------------- */
const confirmDelete = ref(false);
const deleting = ref(false);
async function remove() {
  deleting.value = true;
  try {
    await api(`/admin/products/${p.id}`, { method: "DELETE" });
    dirty.value = false;
    toast.success("Product deleted");
    await navigateTo("/products");
  } finally {
    deleting.value = false;
  }
}

const storeUrl = computed(() => (p?.slug ? `http://localhost:3000/product/${p.slug}` : ""));
</script>

<template>
  <form novalidate class="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_340px]" @submit.prevent="save">
    <div class="space-y-3">
      <section class="card space-y-4 p-4 sm:p-5">
        <h2 class="section-title">Details</h2>
        <div>
          <label for="name" class="label">Product name</label>
          <input id="name" v-model="form.name" class="input" :class="{ 'input-error': err('name') }" placeholder="e.g. Essential Crew Tee — White" maxlength="255" />
          <p v-if="err('name')" class="field-error">{{ err("name") }}</p>
        </div>
        <div>
          <label for="slug" class="label">URL slug <span class="font-normal text-muted">(optional)</span></label>
          <div class="flex items-center rounded-xl border border-line bg-paper/60 focus-within:border-ink" :class="{ 'border-danger': err('slug') }">
            <span class="pl-3.5 text-[13px] whitespace-nowrap text-muted">/product/</span>
            <input id="slug" v-model="form.slug" class="h-11 w-full bg-transparent pr-3.5 text-[15px] outline-none sm:text-sm" placeholder="auto-generated from name" />
          </div>
          <p v-if="err('slug')" class="field-error">{{ err("slug") }}</p>
        </div>
        <div>
          <label for="desc" class="label">Description</label>
          <textarea id="desc" v-model="form.description" rows="6" class="input" placeholder="Materials, fit, care… Use “• ” for bullet points." />
        </div>
      </section>

      <section class="card p-4 sm:p-5">
        <div class="mb-3 flex items-center justify-between">
          <div>
            <h2 class="section-title">Images</h2>
            <p class="text-[13px] text-muted">First image is the cover. Portrait 4:5 works best.</p>
          </div>
          <span class="num text-[13px] text-muted">{{ form.images.length }}/10</span>
        </div>
        <ul class="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5">
          <li v-for="(u, i) in form.images" :key="u + i" class="group relative aspect-[4/5] overflow-hidden rounded-xl border border-line bg-paper">
            <img :src="img(u)" alt="" class="size-full object-cover" />
            <span v-if="i === 0" class="absolute top-1.5 left-1.5 rounded-md bg-ink px-1.5 py-0.5 text-[10.5px] font-bold text-white">COVER</span>
            <div class="absolute inset-x-0 bottom-0 flex justify-between gap-0.5 bg-gradient-to-t from-black/60 to-transparent p-1 pt-6">
              <button type="button" class="grid size-8 place-items-center rounded-lg text-white hover:bg-white/20 disabled:opacity-30" :disabled="i === 0" aria-label="Move left" @click="moveImage(i, -1)">
                <Icon name="lucide:chevron-left" class="size-4" />
              </button>
              <button v-if="i !== 0" type="button" class="grid size-8 place-items-center rounded-lg text-white hover:bg-white/20" aria-label="Set as cover" title="Set as cover" @click="makeCover(i)">
                <Icon name="lucide:star" class="size-4" />
              </button>
              <button type="button" class="grid size-8 place-items-center rounded-lg text-white hover:bg-white/20" aria-label="Remove image" @click="form.images.splice(i, 1)">
                <Icon name="lucide:trash-2" class="size-4" />
              </button>
              <button type="button" class="grid size-8 place-items-center rounded-lg text-white hover:bg-white/20 disabled:opacity-30" :disabled="i === form.images.length - 1" aria-label="Move right" @click="moveImage(i, 1)">
                <Icon name="lucide:chevron-right" class="size-4" />
              </button>
            </div>
          </li>
          <li v-for="n in uploading" :key="'u' + n" class="grid aspect-[4/5] place-items-center rounded-xl border border-line bg-paper">
            <Icon name="lucide:loader-circle" class="size-6 animate-spin text-muted" />
          </li>
          <li v-if="form.images.length + uploading < 10">
            <button
              type="button"
              class="flex aspect-[4/5] w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-line text-muted transition hover:border-ink hover:text-ink"
              @click="fileInput?.click()"
            >
              <Icon name="lucide:image-plus" class="size-6" />
              <span class="text-[12.5px] font-semibold">Upload</span>
            </button>
          </li>
        </ul>
        <input ref="fileInput" type="file" accept="image/*" multiple class="hidden" @change="onFiles" />
        <div class="mt-3 flex gap-2">
          <input v-model="urlInput" class="input" placeholder="…or paste an image URL" @keydown.enter.prevent="addUrl" />
          <button type="button" class="btn btn-secondary" @click="addUrl">Add</button>
        </div>
        <p v-if="err('images')" class="field-error">{{ err("images") }}</p>
      </section>

      <section class="card p-4 sm:p-5">
        <div class="mb-1 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="section-title">Sizes & stock</h2>
            <p class="num text-[13px] text-muted">{{ form.variants.length }} variants · {{ totalStock }} units in stock</p>
          </div>
        </div>
        <div class="no-scrollbar -mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <span class="self-center text-[12.5px] font-medium whitespace-nowrap text-muted">Quick add:</span>
          <button v-for="pr in PRESETS" :key="pr.label" type="button" class="btn btn-secondary btn-sm shrink-0 rounded-full" @click="applyPreset(pr.values)">
            <Icon name="lucide:plus" class="size-3.5" /> {{ pr.label }}
          </button>
        </div>

        <div class="mt-4 hidden grid-cols-[1fr_1.3fr_110px_116px] gap-2 px-1 text-[12px] font-semibold tracking-wide text-muted uppercase sm:grid">
          <span>Size / variant</span><span>SKU</span><span>Stock</span><span />
        </div>
        <ul class="mt-2 space-y-2">
          <li
            v-for="(v, i) in form.variants"
            :key="v.key"
            class="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-xl border border-line p-2.5 sm:grid-cols-[1fr_1.3fr_110px_116px] sm:border-0 sm:p-0"
          >
            <div>
              <input v-model="v.name" class="input" :class="{ 'input-error': variantErr(i, 'name') }" placeholder="e.g. M" maxlength="50" aria-label="Variant name" />
              <p v-if="variantErr(i, 'name')" class="field-error">{{ variantErr(i, "name") }}</p>
            </div>
            <div class="order-3 sm:order-none">
              <input v-model="v.sku" class="input" :class="{ 'input-error': variantErr(i, 'sku') }" placeholder="SKU (optional)" maxlength="100" aria-label="SKU" />
              <p v-if="variantErr(i, 'sku')" class="field-error">{{ variantErr(i, "sku") }}</p>
            </div>
            <div class="w-[132px] sm:w-auto">
              <input v-model.number="v.stock" type="number" min="0" step="1" inputmode="numeric" class="input num" :class="{ 'input-error': variantErr(i, 'stock'), 'text-danger': v.stock === 0 }" aria-label="Stock" />
              <p v-if="variantErr(i, 'stock')" class="field-error">{{ variantErr(i, "stock") }}</p>
            </div>
            <div class="order-4 flex justify-end gap-0.5 sm:order-none">
              <button type="button" class="btn-icon size-11 disabled:opacity-30" :disabled="i === 0" aria-label="Move up" @click="moveVariant(i, -1)"><Icon name="lucide:arrow-up" class="size-4" /></button>
              <button type="button" class="btn-icon size-11 disabled:opacity-30" :disabled="i === form.variants.length - 1" aria-label="Move down" @click="moveVariant(i, 1)"><Icon name="lucide:arrow-down" class="size-4" /></button>
              <button type="button" class="btn-icon size-11 text-danger hover:bg-red-50" aria-label="Remove variant" @click="removeVariant(i)"><Icon name="lucide:trash-2" class="size-4" /></button>
            </div>
          </li>
        </ul>
        <p v-if="err('variants')" class="field-error">{{ err("variants") }}</p>
        <button type="button" class="btn btn-ghost mt-2 w-full border border-dashed border-line" @click="addVariant">
          <Icon name="lucide:plus" class="size-4" /> Add variant
        </button>
      </section>
    </div>

    <div class="space-y-3">
      <section class="card space-y-4 p-4 sm:p-5">
        <h2 class="section-title">Visibility</h2>
        <AppToggle v-model="form.is_active" label="Visible in store" description="Hidden products can't be bought." />
        <AppToggle v-model="form.is_featured" label="Featured" description="Shown in the home page picks." />
        <a v-if="isEdit && form.is_active" :href="storeUrl" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted hover:text-ink">
          View in store <Icon name="lucide:external-link" class="size-3.5" />
        </a>
      </section>

      <section class="card space-y-4 p-4 sm:p-5">
        <h2 class="section-title">Pricing</h2>
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-1 xl:grid-cols-2">
          <div>
            <label for="price" class="label">Price</label>
            <MoneyInput id="price" v-model="form.price" :invalid="!!err('price')" />
            <p v-if="err('price')" class="field-error">{{ err("price") }}</p>
          </div>
          <div>
            <label for="compare" class="label">Compare at</label>
            <MoneyInput id="compare" v-model="form.compare_at_price" :invalid="!!err('compare_at_price')" placeholder="—" />
            <p v-if="err('compare_at_price')" class="field-error">{{ err("compare_at_price") }}</p>
          </div>
        </div>
        <div v-if="pct" class="flex items-center gap-2 rounded-xl bg-tag-soft px-3 py-2.5 text-[13px]">
          <span class="num rounded-md bg-tag px-1.5 py-0.5 text-[12px] font-bold text-white">−{{ pct }}%</span>
          <span>Customers save {{ formatMoney((form.compare_at_price || 0) - (form.price || 0)) }}</span>
        </div>
        <p v-else class="hint !mt-0">Set a higher “compare at” price to show a sale badge.</p>
      </section>

      <section class="card space-y-4 p-4 sm:p-5">
        <h2 class="section-title">Organize</h2>
        <div>
          <label for="brand" class="label">Brand</label>
          <select id="brand" v-model="form.brand_id" class="input" :class="{ 'input-error': err('brand_id') }">
            <option value="">No brand</option>
            <option v-for="b in brands" :key="b.id" :value="String(b.id)">{{ b.name }}{{ b.is_active ? "" : " (hidden)" }}</option>
          </select>
        </div>
        <div>
          <label for="cat" class="label">Category</label>
          <select id="cat" v-model="form.category_id" class="input" :class="{ 'input-error': err('category_id') }">
            <option value="">No category</option>
            <option v-for="c in categories" :key="c.id" :value="String(c.id)">{{ c.name }}{{ c.is_active ? "" : " (hidden)" }}</option>
          </select>
        </div>
      </section>

      <section v-if="isEdit" class="card p-4 sm:p-5">
        <dl class="num grid grid-cols-2 gap-3 text-sm">
          <div><dt class="text-[12px] text-muted">Units sold</dt><dd class="font-semibold">{{ formatNumber(p.sold_count) }}</dd></div>
          <div><dt class="text-[12px] text-muted">Created</dt><dd class="font-semibold">{{ formatDate(p.created_at) }}</dd></div>
        </dl>
        <button type="button" class="btn btn-ghost mt-4 w-full text-danger hover:bg-red-50" @click="confirmDelete = true">
          <Icon name="lucide:trash-2" class="size-4" /> Delete product
        </button>
      </section>

      <div class="hidden lg:block">
        <button type="submit" class="btn btn-primary h-12 w-full" :disabled="saving || uploading > 0">
          <Icon v-if="saving" name="lucide:loader-circle" class="size-4 animate-spin" />
          {{ isEdit ? "Save changes" : "Create product" }}
        </button>
      </div>
    </div>

    <div class="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)] backdrop-blur-md lg:hidden">
      <button type="submit" class="btn btn-primary h-12 w-full" :disabled="saving || uploading > 0">
        <Icon v-if="saving" name="lucide:loader-circle" class="size-4 animate-spin" />
        {{ isEdit ? "Save changes" : "Create product" }}
      </button>
    </div>

    <ConfirmDialog
      :open="confirmDelete"
      title="Delete this product?"
      message="It will be removed from the store immediately. Past orders keep their details."
      confirm-text="Delete"
      danger
      :loading="deleting"
      @close="confirmDelete = false"
      @confirm="remove"
    />
  </form>
</template>
