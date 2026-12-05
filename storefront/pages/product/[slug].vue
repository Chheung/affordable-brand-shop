<template>
  <div v-if="product" class="md:container-x md:pt-8">
    <!-- breadcrumb (desktop) -->
    <nav class="mb-5 hidden items-center gap-1.5 text-xs text-muted md:flex" aria-label="Breadcrumb">
      <NuxtLink to="/" class="hover:text-ink">Home</NuxtLink>
      <Icon name="lucide:chevron-right" class="h-3 w-3" />
      <NuxtLink v-if="product.category" :to="{ path: '/shop', query: { category: product.category.slug } }" class="hover:text-ink">
        {{ product.category.name }}
      </NuxtLink>
      <Icon v-if="product.category" name="lucide:chevron-right" class="h-3 w-3" />
      <span class="truncate text-ink">{{ product.name }}</span>
    </nav>

    <div class="md:grid md:grid-cols-[1.1fr_1fr] md:gap-12 lg:gap-16">
      <!-- GALLERY -->
      <div class="md:sticky md:top-24 md:self-start">
        <div class="relative">
          <div
            ref="gallery"
            class="no-scrollbar flex snap-x-mandatory overflow-x-auto md:rounded-[24px]"
            @scroll.passive="onGalleryScroll"
          >
            <div v-for="(src, i) in images" :key="src" class="relative aspect-[4/5] w-full shrink-0 snap-center bg-sand">
              <img
                :src="img(src, 1100)"
                :alt="`${product.name} — image ${i + 1}`"
                class="h-full w-full object-cover"
                :loading="i === 0 ? 'eager' : 'lazy'"
                :fetchpriority="i === 0 ? 'high' : undefined"
              />
            </div>
          </div>

          <button class="icon-btn absolute left-3 top-3 bg-paper/85 backdrop-blur md:hidden" aria-label="Go back" @click="goBack">
            <Icon name="lucide:arrow-left" class="h-5 w-5" />
          </button>
          <button class="icon-btn absolute right-3 top-3 bg-paper/85 backdrop-blur" aria-label="Share" @click="share">
            <Icon name="lucide:share" class="h-[18px] w-[18px]" />
          </button>

          <span
            v-if="product.discount_percent >= 5"
            class="absolute bottom-4 left-4 rounded-full bg-tag px-3 py-1 text-sm font-bold text-white tabular"
          >
            −{{ product.discount_percent }}%
          </span>

          <div v-if="images.length > 1" class="absolute bottom-4 right-4 flex gap-1.5 rounded-full bg-ink/60 px-2.5 py-2 backdrop-blur">
            <span
              v-for="(_, i) in images"
              :key="i"
              class="h-1.5 rounded-full bg-white transition-all"
              :class="i === activeImage ? 'w-4' : 'w-1.5 opacity-50'"
            />
          </div>
        </div>

        <div v-if="images.length > 1" class="mt-3 hidden gap-3 md:flex">
          <button
            v-for="(src, i) in images"
            :key="src"
            class="h-20 w-16 overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-paper transition"
            :class="i === activeImage ? 'ring-ink' : 'ring-transparent opacity-70 hover:opacity-100'"
            :aria-label="`Show image ${i + 1}`"
            @click="goToImage(i)"
          >
            <img :src="img(src, 160)" alt="" class="h-full w-full object-cover" />
          </button>
        </div>
      </div>

      <!-- INFO -->
      <div class="px-4 pt-5 md:px-0 md:pt-0">
        <NuxtLink
          v-if="product.brand"
          :to="{ path: '/shop', query: { brand: product.brand.slug } }"
          class="eyebrow inline-flex items-center gap-1 !text-ink hover:!text-tag"
        >
          {{ product.brand.name }}
          <Icon name="lucide:arrow-up-right" class="h-3 w-3" />
        </NuxtLink>
        <h1 class="mt-1.5 text-[28px] font-bold leading-[1.1] md:text-[40px]">{{ product.name }}</h1>

        <div class="mt-3 flex flex-wrap items-center gap-3">
          <PriceTag :price="product.price" :compare="product.compare_at_price" size="lg" />
          <span v-if="saving > 0" class="rounded-full bg-tag-soft px-2.5 py-1 text-xs font-bold text-tag">
            You save {{ money(saving) }}
          </span>
        </div>
        <p v-if="product.sold_count > 20" class="mt-2 flex items-center gap-1.5 text-[13px] text-muted">
          <Icon name="lucide:flame" class="h-4 w-4 text-tag" />
          {{ soldLabel }} sold — a customer favourite
        </p>

        <!-- Sizes -->
        <div v-if="!oneSize" class="mt-7">
          <div class="mb-3 flex items-baseline justify-between">
            <p class="font-semibold">
              Size<span v-if="selected" class="font-normal text-muted">: {{ selected.name }}</span>
            </p>
            <NuxtLink to="/help#sizes" class="text-sm font-medium text-muted underline underline-offset-4 hover:text-ink">Size guide</NuxtLink>
          </div>
          <div class="grid grid-cols-5 gap-2 sm:grid-cols-6" :class="{ 'animate-shake': sizeError }">
            <button
              v-for="v in product.variants"
              :key="v.id"
              type="button"
              class="relative h-12 rounded-xl border-[1.5px] text-sm font-semibold transition"
              :class="[
                selectedId === v.id
                  ? 'border-ink bg-ink text-white'
                  : v.in_stock
                    ? 'border-line bg-surface hover:border-ink'
                    : 'cursor-not-allowed border-line bg-transparent text-muted/60 line-through',
                sizeError && !selectedId ? 'border-danger' : '',
              ]"
              :disabled="!v.in_stock"
              :aria-pressed="selectedId === v.id"
              @click="selectVariant(v.id)"
            >
              {{ v.name }}
              <span v-if="v.low_stock" class="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-tag ring-2 ring-paper" />
            </button>
          </div>
          <p v-if="sizeError && !selectedId" class="mt-2 text-sm font-medium text-danger">Please choose a size</p>
          <p v-else-if="selected?.low_stock" class="mt-2 text-sm font-semibold text-tag">Hurry — only {{ selected.stock }} left in this size</p>
        </div>
        <p v-else-if="selected?.low_stock" class="mt-5 text-sm font-semibold text-tag">Hurry — only {{ selected.stock }} left</p>

        <!-- Add to bag (desktop + inline mobile) -->
        <div class="mt-6 flex gap-3">
          <QtyStepper v-model="qty" :max="maxQty" />
          <button class="btn btn-primary flex-1 !h-12" :disabled="!product.in_stock" @click="addToBag">
            <Icon :name="justAdded ? 'lucide:check' : 'lucide:shopping-bag'" class="h-[18px] w-[18px]" />
            {{ !product.in_stock ? "Sold out" : justAdded ? "Added to bag" : "Add to bag" }}
          </button>
        </div>

        <!-- Perks -->
        <ul class="mt-6 divide-y divide-line rounded-2xl border border-line bg-surface">
          <li v-for="p in perks" :key="p.title" class="flex items-start gap-3 p-4">
            <Icon :name="p.icon" class="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p class="text-sm font-semibold">{{ p.title }}</p>
              <p class="text-[13px] text-muted">{{ p.text }}</p>
            </div>
          </li>
        </ul>

        <!-- Description -->
        <details class="group mt-6 border-b border-line pb-4" open>
          <summary class="flex cursor-pointer list-none items-center justify-between py-2 font-semibold">
            Details
            <Icon name="lucide:plus" class="h-4 w-4 transition group-open:rotate-45" />
          </summary>
          <p class="whitespace-pre-line pt-1 text-[15px] leading-relaxed text-ink/80">{{ product.description }}</p>
        </details>
        <details class="group border-b border-line pb-4">
          <summary class="flex cursor-pointer list-none items-center justify-between py-4 font-semibold">
            Delivery & returns
            <Icon name="lucide:plus" class="h-4 w-4 transition group-open:rotate-45" />
          </summary>
          <p class="text-[15px] leading-relaxed text-ink/80">
            Delivery takes 1–3 days. It's free on orders over {{ money(config.free_shipping_threshold) }}, otherwise {{ money(config.shipping_fee) }}.
            Not the right fit? Return unworn items with tags within 7 days of delivery.
          </p>
        </details>
      </div>
    </div>

    <!-- Related -->
    <section v-if="product.related.length" class="container-x mt-14 md:px-0">
      <SectionHeader title="You may also like" :to="product.category ? `/shop?category=${product.category.slug}` : '/shop'" />
      <ProductRail :products="product.related" />
    </section>

    <!-- Sticky mobile bar -->
    <div class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-4 pt-3 backdrop-blur-xl pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
      <div class="flex items-center gap-3">
        <div class="min-w-0">
          <p class="truncate text-xs text-muted">{{ selected && !oneSize ? `Size ${selected.name}` : product.name }}</p>
          <PriceTag :price="product.price" :compare="product.compare_at_price" />
        </div>
        <button class="btn btn-primary ml-auto min-w-[52%]" :disabled="!product.in_stock" @click="addToBag">
          <Icon :name="justAdded ? 'lucide:check' : 'lucide:shopping-bag'" class="h-[18px] w-[18px]" />
          {{ !product.in_stock ? "Sold out" : justAdded ? "Added" : "Add to bag" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ hideBottomNav: true });

const route = useRoute();
const router = useRouter();
const { api } = useApi();
const { img } = useImg();
const cart = useCart();
const toast = useToast();
const config = useStoreConfig();

const { data: product, error } = await useAsyncData(
  `product-${route.params.slug}`,
  () => api<any>(`/public/products/${route.params.slug}`),
);

if (error.value || !product.value) {
  throw createError({ statusCode: 404, statusMessage: "Product not found", fatal: true });
}

const images = computed<string[]>(() => (product.value?.images?.length ? product.value.images : [""]));
const oneSize = computed(() => product.value?.variants.length === 1);
const selectedId = ref<number | null>(null);
const selected = computed(() => product.value?.variants.find((v: any) => v.id === selectedId.value));
const qty = ref(1);
const sizeError = ref(false);
const justAdded = ref(false);
const activeImage = ref(0);
const gallery = ref<HTMLElement>();

if (oneSize.value && product.value?.variants[0]?.in_stock) selectedId.value = product.value.variants[0].id;

const maxQty = computed(() => (selected.value ? Math.max(1, selected.value.stock) : config.value.max_qty_per_item));
const saving = computed(() =>
  product.value?.compare_at_price && product.value.compare_at_price > product.value.price
    ? product.value.compare_at_price - product.value.price
    : 0,
);
const soldLabel = computed(() => {
  const n = product.value?.sold_count || 0;
  return n >= 100 ? `${Math.floor(n / 50) * 50}+` : `${n}`;
});

const perks = computed(() => [
  { icon: "lucide:truck", title: "Delivery in 1–3 days", text: `Free over ${money(config.value.free_shipping_threshold)}` },
  { icon: "lucide:banknote", title: "Cash on delivery", text: "Or pay by bank transfer" },
  { icon: "lucide:rotate-ccw", title: "7-day easy returns", text: "Unworn with tags attached" },
]);

function selectVariant(id: number) {
  selectedId.value = id;
  sizeError.value = false;
  if (selected.value && qty.value > selected.value.stock) qty.value = Math.max(1, selected.value.stock);
}

function addToBag() {
  const p = product.value;
  if (!p) return;
  if (!selected.value) {
    sizeError.value = true;
    setTimeout(() => (sizeError.value = false), 600);
    if (import.meta.client && window.innerWidth < 768) {
      window.scrollTo({ top: (gallery.value?.offsetHeight || 300) - 40, behavior: "smooth" });
    }
    return;
  }
  cart.add(
    {
      variant_id: selected.value.id,
      product_id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand?.name || null,
      variant_name: selected.value.name,
      price: p.price,
      compare_at_price: p.compare_at_price,
      image: p.images[0] || null,
      stock: selected.value.stock,
    },
    qty.value,
  );
  justAdded.value = true;
  setTimeout(() => (justAdded.value = false), 1800);
  toast.success(`Added to bag${oneSize.value ? "" : ` · Size ${selected.value.name}`}`, { label: "View bag", to: "/cart" });
}

function onGalleryScroll() {
  const el = gallery.value;
  if (!el) return;
  activeImage.value = Math.round(el.scrollLeft / el.clientWidth);
}

function goToImage(i: number) {
  const el = gallery.value;
  if (!el) return;
  el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
}

function goBack() {
  if (window.history.length > 1) router.back();
  else navigateTo("/shop");
}

async function share() {
  const url = window.location.href;
  try {
    if (navigator.share) await navigator.share({ title: product.value?.name, url });
    else {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    }
  } catch {
    /* user cancelled */
  }
}

useSeoMeta({
  title: () => product.value?.name || "Product",
  description: () => product.value?.description?.split("\n")[0] || "",
  ogTitle: () => `${product.value?.name} — ${money(product.value?.price)}`,
  ogImage: () => img(product.value?.images?.[0], 1200),
});
</script>

<style scoped>
@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-6px);
  }
  75% {
    transform: translateX(6px);
  }
}
.animate-shake {
  animation: shake 0.3s ease-in-out 2;
}
</style>
