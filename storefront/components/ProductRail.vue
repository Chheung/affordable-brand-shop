<template>
  <div class="relative">
    <div
      ref="track"
      class="no-scrollbar -mx-4 flex snap-x-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 md:-mx-8 md:gap-5 md:scroll-px-8 md:px-8"
    >
      <ProductCard
        v-for="p in products"
        :key="p.id"
        :product="p"
        class="w-[44%] shrink-0 snap-start sm:w-[30%] md:w-[23%] lg:w-[calc((100%-4*1.25rem)/5)]"
      />
    </div>
    <div class="pointer-events-none absolute -top-14 right-0 hidden gap-2 md:flex">
      <button class="pointer-events-auto icon-btn border border-line bg-surface" aria-label="Previous" @click="scroll(-1)">
        <Icon name="lucide:arrow-left" class="h-[18px] w-[18px]" />
      </button>
      <button class="pointer-events-auto icon-btn border border-line bg-surface" aria-label="Next" @click="scroll(1)">
        <Icon name="lucide:arrow-right" class="h-[18px] w-[18px]" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ products: any[] }>();
const track = ref<HTMLElement>();

function scroll(dir: number) {
  const el = track.value;
  if (!el) return;
  el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
}
</script>
