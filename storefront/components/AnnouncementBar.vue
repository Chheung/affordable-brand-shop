<template>
  <div class="bg-ink text-white">
    <div class="container-x flex h-9 items-center justify-center text-[12.5px] font-medium">
      <Transition name="fade" mode="out-in">
        <p :key="index" class="flex items-center gap-2">
          <Icon :name="messages[index].icon" class="h-3.5 w-3.5 text-tag" />
          <span v-html="messages[index].text" />
        </p>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
const config = useStoreConfig();
const index = ref(0);

const messages = computed(() => [
  {
    icon: "lucide:truck",
    text: `Free delivery on orders over <b>${money(config.value.free_shipping_threshold)}</b>`,
  },
  { icon: "lucide:banknote", text: "Pay with <b>cash on delivery</b>" },
  { icon: "lucide:rotate-ccw", text: "Easy <b>7-day</b> returns" },
]);

let timer: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  timer = setInterval(() => (index.value = (index.value + 1) % messages.value.length), 4000);
});
onBeforeUnmount(() => clearInterval(timer));
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s, transform 0.3s;
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
