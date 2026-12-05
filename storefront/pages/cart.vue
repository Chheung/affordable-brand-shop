<template>
  <div class="container-x pt-5 md:pt-10">
    <h1 class="text-[34px] font-extrabold leading-none md:text-5xl">
      Your bag <span v-if="cart.count.value" class="text-muted tabular">({{ cart.count.value }})</span>
    </h1>

    <EmptyState
      v-if="!cart.items.value.length"
      icon="lucide:shopping-bag"
      title="Your bag is empty"
      text="Fill it with good stuff at fair prices. Start with what's new or our best deals."
    >
      <div class="flex flex-col gap-3 sm:flex-row">
        <NuxtLink to="/shop?sort=newest" class="btn btn-primary">Shop new in</NuxtLink>
        <NuxtLink to="/shop?on_sale=true" class="btn btn-ghost">See deals</NuxtLink>
      </div>
    </EmptyState>

    <div v-else class="mt-6 md:grid md:grid-cols-[1fr_380px] md:items-start md:gap-10">
      <div>
        <FreeShippingBar :gap="totals.gap.value" :progress="totals.progress.value" />

        <TransitionGroup tag="ul" name="list" class="mt-4 divide-y divide-line">
          <li v-for="item in cart.items.value" :key="item.variant_id" class="flex gap-4 py-4">
            <NuxtLink :to="`/product/${item.slug}`" class="shrink-0">
              <img
                :src="img(item.image, 240)"
                :alt="item.name"
                class="h-32 w-[102px] rounded-xl bg-sand object-cover"
                :class="{ 'opacity-50 grayscale': item.available === false }"
              />
            </NuxtLink>
            <div class="flex min-w-0 flex-1 flex-col">
              <div class="flex items-start gap-2">
                <div class="min-w-0 flex-1">
                  <p v-if="item.brand" class="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">{{ item.brand }}</p>
                  <NuxtLink :to="`/product/${item.slug}`" class="line-clamp-2 text-[15px] font-medium leading-snug">{{ item.name }}</NuxtLink>
                  <p v-if="item.variant_name !== 'One Size'" class="mt-0.5 text-sm text-muted">Size {{ item.variant_name }}</p>
                </div>
                <button class="icon-btn -mr-2 -mt-2 h-9 w-9 text-muted hover:text-ink" :aria-label="`Remove ${item.name}`" @click="remove(item)">
                  <Icon name="lucide:x" class="h-[18px] w-[18px]" />
                </button>
              </div>

              <div class="mt-auto flex items-end justify-between gap-2 pt-3">
                <p v-if="item.available === false" class="text-sm font-semibold text-danger">No longer available</p>
                <QtyStepper
                  v-else
                  small
                  :min="0"
                  :max="Math.min(item.stock, config.max_qty_per_item)"
                  :model-value="item.quantity"
                  @update:model-value="(v) => cart.setQuantity(item.variant_id, v)"
                />
                <div class="text-right">
                  <p class="font-semibold tabular">{{ money(item.price * item.quantity) }}</p>
                  <p v-if="item.compare_at_price && item.compare_at_price > item.price" class="text-xs text-muted line-through tabular">
                    {{ money(item.compare_at_price * item.quantity) }}
                  </p>
                </div>
              </div>
              <p v-if="item.available !== false && item.quantity >= item.stock" class="mt-1 text-xs font-medium text-tag">
                Only {{ item.stock }} available
              </p>
            </div>
          </li>
        </TransitionGroup>
      </div>

      <aside class="mt-4 md:sticky md:top-24 md:mt-0">
        <div class="card p-5">
          <h2 class="mb-4 text-xl font-bold">Summary</h2>
          <OrderSummaryLines
            :subtotal="cart.subtotal.value"
            :savings="cart.savings.value"
            :shipping="totals.shipping.value"
            :total="totals.total.value"
          />
          <p class="mt-3 text-xs text-muted">Promo codes can be applied at checkout.</p>
          <NuxtLink to="/checkout" class="btn btn-primary mt-5 hidden w-full md:flex" :class="{ 'pointer-events-none opacity-45': !canCheckout }">
            Checkout <Icon name="lucide:arrow-right" class="h-4 w-4" />
          </NuxtLink>
        </div>
        <ul class="mt-4 space-y-2 px-1 text-[13px] text-muted">
          <li class="flex items-center gap-2"><Icon name="lucide:banknote" class="h-4 w-4" /> Cash on delivery available</li>
          <li class="flex items-center gap-2"><Icon name="lucide:rotate-ccw" class="h-4 w-4" /> 7-day easy returns</li>
        </ul>
      </aside>
    </div>

    <!-- sticky mobile CTA -->
    <div
      v-if="cart.items.value.length"
      class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-4 pt-3 backdrop-blur-xl pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <NuxtLink to="/checkout" class="btn btn-primary w-full" :class="{ 'pointer-events-none opacity-45': !canCheckout }">
        Checkout · <span class="tabular">{{ money(totals.total.value) }}</span>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ hideBottomNav: true });
useHead({ title: "Your bag" });

const cart = useCart();
const config = useStoreConfig();
const totals = useTotals();
const toast = useToast();
const { img } = useImg();

const canCheckout = computed(() => cart.purchasable.value.length > 0);

onMounted(() => cart.refresh());

function remove(item: CartItem) {
  cart.remove(item.variant_id);
  toast.show(`Removed ${item.name}`);
}
</script>

<style scoped>
.list-leave-active {
  transition: all 0.25s ease;
}
.list-leave-to {
  opacity: 0;
  transform: translateX(-16px);
}
</style>
