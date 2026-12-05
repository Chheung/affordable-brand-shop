<script setup lang="ts">
const route = useRoute();
const { api } = useApi();
const toast = useToast();
const { data: c, error } = useAsyncData(`customer-${route.params.id}`, () => api<any>(`/admin/customers/${route.params.id}`));
useHead({ title: computed(() => `${c.value?.name || "Customer"} · Affordable Brands Admin`) });

const confirm = ref(false);
const busy = ref(false);
async function toggleBlock() {
  busy.value = true;
  try {
    const action = c.value.is_active ? "block" : "unblock";
    const res = await api<any>(`/admin/customers/${c.value.id}/${action}`, { method: "POST" });
    c.value = { ...c.value, is_active: res.is_active };
    toast.success(res.is_active ? "Customer unblocked" : "Customer blocked");
    confirm.value = false;
  } finally {
    busy.value = false;
  }
}
const avg = computed(() => (c.value?.order_count ? c.value.total_spent / c.value.order_count : 0));
</script>

<template>
  <div>
    <div v-if="error" class="card"><EmptyState title="Customer not found" icon="lucide:search-x" /></div>
    <template v-else-if="c">
      <PageHeader :title="c.name" :subtitle="`Customer since ${formatDate(c.created_at)}`" back="/customers">
        <StatusBadge :status="c.is_active ? 'active' : 'blocked'" />
      </PageHeader>

      <div class="grid grid-cols-1 gap-3 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div class="space-y-3">
          <section class="card p-4 sm:p-5">
            <h2 class="section-title mb-3">Contact</h2>
            <dl class="space-y-3 text-sm">
              <div><dt class="text-[12px] text-muted">Email</dt><dd class="break-all"><a :href="`mailto:${c.email}`" class="hover:underline">{{ c.email }}</a></dd></div>
              <div><dt class="text-[12px] text-muted">Phone</dt><dd class="num">
                <a v-if="c.phone" :href="`tel:${c.phone.replace(/\s/g, '')}`" class="hover:underline">{{ c.phone }}</a><template v-else>—</template>
              </dd></div>
              <div><dt class="text-[12px] text-muted">Address</dt><dd>{{ [c.address, c.city].filter(Boolean).join(", ") || "—" }}</dd></div>
            </dl>
            <button class="btn mt-5 w-full" :class="c.is_active ? 'btn-ghost text-danger hover:bg-red-50' : 'btn-secondary'" @click="confirm = true">
              <Icon :name="c.is_active ? 'lucide:ban' : 'lucide:circle-check'" class="size-4" />
              {{ c.is_active ? "Block customer" : "Unblock customer" }}
            </button>
          </section>
          <div class="grid grid-cols-3 gap-3 lg:grid-cols-1">
            <div class="card p-4"><p class="text-[12px] text-muted">Orders</p><p class="num font-display text-[22px] font-bold">{{ c.order_count }}</p></div>
            <div class="card p-4"><p class="text-[12px] text-muted">Total spent</p><p class="num font-display text-[22px] font-bold">{{ formatMoneyCompact(c.total_spent) }}</p></div>
            <div class="card p-4"><p class="text-[12px] text-muted">Avg. order</p><p class="num font-display text-[22px] font-bold">{{ formatMoneyCompact(avg) }}</p></div>
          </div>
        </div>

        <section class="card overflow-hidden">
          <h2 class="section-title px-4 pt-4 pb-2 sm:px-5">Order history</h2>
          <ul v-if="c.orders.length" class="divide-y divide-line">
            <li v-for="o in c.orders" :key="o.id">
              <NuxtLink :to="`/orders/${o.id}`" class="flex items-center gap-3 px-4 py-3.5 hover:bg-paper/60 sm:px-5">
                <div class="min-w-0 flex-1">
                  <p class="num font-semibold whitespace-nowrap">{{ o.code }}</p>
                  <p class="num text-[12.5px] text-muted">{{ formatDateTime(o.created_at) }} · {{ o.item_count }} {{ o.item_count === 1 ? "item" : "items" }}</p>
                </div>
                <div class="flex flex-col items-end gap-1 sm:flex-row-reverse sm:items-center sm:gap-4">
                  <p class="num font-semibold">{{ formatMoney(o.total) }}</p>
                  <StatusBadge :status="o.status" />
                </div>
              </NuxtLink>
            </li>
          </ul>
          <EmptyState v-else title="No orders yet" icon="lucide:receipt-text" />
        </section>
      </div>

      <ConfirmDialog
        :open="confirm"
        :title="c.is_active ? `Block ${c.name}?` : `Unblock ${c.name}?`"
        :message="c.is_active ? 'They will be signed out and unable to log in. Existing orders are not affected.' : 'They will be able to sign in and order again.'"
        :confirm-text="c.is_active ? 'Block' : 'Unblock'"
        :danger="c.is_active"
        :loading="busy"
        @close="confirm = false"
        @confirm="toggleBlock"
      />
    </template>
    <div v-else class="card h-72 animate-pulse" />
  </div>
</template>
