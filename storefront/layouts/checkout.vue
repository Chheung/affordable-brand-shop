<template>
  <div class="min-h-dvh">
    <header class="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-xl">
      <div class="container-x flex h-14 items-center justify-between md:h-[68px]">
        <NuxtLink to="/cart" class="icon-btn -ml-2.5" aria-label="Back to bag">
          <Icon name="lucide:arrow-left" class="h-[22px] w-[22px]" />
        </NuxtLink>
        <NuxtLink to="/" aria-label="Home"><AppLogo /></NuxtLink>
        <span class="flex items-center gap-1 text-xs font-semibold text-success">
          <Icon name="lucide:lock" class="h-3.5 w-3.5" />
          <span class="hidden sm:inline">Secure checkout</span>
        </span>
      </div>
    </header>
    <main><slot /></main>
  </div>
</template>
