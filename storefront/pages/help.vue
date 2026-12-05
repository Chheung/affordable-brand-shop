<template>
  <div class="container-x max-w-3xl pt-5 md:pt-10">
    <p class="eyebrow">Help centre</p>
    <h1 class="mt-1 text-[34px] font-extrabold leading-none md:text-5xl">Delivery, returns & sizing</h1>

    <section class="mt-8 card p-5 md:p-7">
      <h2 class="text-2xl font-bold">Delivery</h2>
      <ul class="mt-3 space-y-2 text-[15px] leading-relaxed text-ink/80">
        <li>• Orders are delivered within <b>1–3 days</b>.</li>
        <li>• Delivery is <b>free on orders over {{ money(config.free_shipping_threshold) }}</b>; otherwise it's {{ money(config.shipping_fee) }}.</li>
        <li>• We'll call you before delivery to confirm the address and time.</li>
        <li>• Pay with <b>cash on delivery</b> or by bank transfer.</li>
      </ul>
    </section>

    <section class="mt-4 card p-5 md:p-7">
      <h2 class="text-2xl font-bold">Returns</h2>
      <p class="mt-3 text-[15px] leading-relaxed text-ink/80">
        Changed your mind? Return unworn items with tags attached within <b>7 days</b> of delivery for an exchange or refund.
        Contact us with your order number and we'll arrange a pickup.
      </p>
    </section>

    <section id="sizes" class="mt-4 scroll-mt-24 card p-5 md:p-7">
      <h2 class="text-2xl font-bold">Size guide</h2>
      <p class="mt-2 text-sm text-muted">Body measurements in centimetres. Between sizes? Size up for a relaxed fit.</p>
      <div class="mt-4 overflow-x-auto">
        <table class="w-full min-w-[420px] text-left text-sm tabular">
          <thead>
            <tr class="border-b border-line text-muted">
              <th class="py-2 pr-4 font-semibold">Apparel</th>
              <th v-for="s in apparel" :key="s.size" class="py-2 pr-4 font-semibold text-ink">{{ s.size }}</th>
            </tr>
          </thead>
          <tbody>
            <tr class="border-b border-line">
              <td class="py-2.5 pr-4 text-muted">Chest</td>
              <td v-for="s in apparel" :key="s.size" class="py-2.5 pr-4">{{ s.chest }}</td>
            </tr>
            <tr>
              <td class="py-2.5 pr-4 text-muted">Waist</td>
              <td v-for="s in apparel" :key="s.size" class="py-2.5 pr-4">{{ s.waist }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="mt-6 overflow-x-auto">
        <table class="w-full min-w-[420px] text-left text-sm tabular">
          <thead>
            <tr class="border-b border-line text-muted">
              <th class="py-2 pr-4 font-semibold">Shoes (EU)</th>
              <th v-for="s in shoes" :key="s.eu" class="py-2 pr-4 font-semibold text-ink">{{ s.eu }}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="py-2.5 pr-4 text-muted">Foot length</td>
              <td v-for="s in shoes" :key="s.eu" class="py-2.5 pr-4">{{ s.cm }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="mt-4 text-sm text-muted">Denim is sized by waist in inches (28–36).</p>
    </section>
  </div>
</template>

<script setup lang="ts">
useSeoMeta({ title: "Help", description: "Delivery, returns and size guide." });
const config = useStoreConfig();
const apparel = [
  { size: "XS", chest: "82–87", waist: "66–71" },
  { size: "S", chest: "88–93", waist: "72–77" },
  { size: "M", chest: "94–99", waist: "78–83" },
  { size: "L", chest: "100–105", waist: "84–89" },
  { size: "XL", chest: "106–111", waist: "90–95" },
];
const shoes = [
  { eu: 39, cm: "24.5" },
  { eu: 40, cm: "25.2" },
  { eu: 41, cm: "25.9" },
  { eu: 42, cm: "26.6" },
  { eu: 43, cm: "27.3" },
  { eu: 44, cm: "28.0" },
];
</script>
