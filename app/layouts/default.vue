<template>
  <div class="flex min-h-screen flex-col">
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-wall">Skip to content</a>
    <SiteHeader />
    <main id="main" class="flex-1">
      <div class="wrap">
        <slot />
      </div>
    </main>
    <SiteFooter />
  </div>
</template>
