<template>
  <span class="relative inline-flex">
    <Icon name="lucide:shopping-bag" class="h-[22px] w-[22px]" />
    <ClientOnly>
      <Transition name="pop">
        <span
          v-if="count > 0"
          :key="count"
          class="absolute -right-2 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-tag px-1 text-[10.5px] font-bold leading-none text-white tabular ring-2 ring-paper"
        >
          {{ count > 99 ? "99+" : count }}
        </span>
      </Transition>
    </ClientOnly>
  </span>
</template>

<script setup lang="ts">
const { count } = useCart();
</script>

<style scoped>
.pop-enter-active {
  animation: pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes pop {
  0% {
    transform: scale(0.4);
  }
  100% {
    transform: scale(1);
  }
}
</style>
