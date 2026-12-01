<script setup lang="ts">
import { author } from '@/data/site'

const { t } = useI18n()
const route = useRoute()

const nav = computed(() => [
  { to: '/projects', label: t('nav.projects') },
  { to: '/writing', label: t('nav.writing') },
  { to: '/about', label: t('nav.about') },
])

function isActive(to: string) {
  return route.path === to || route.path.startsWith(to + '/')
}
</script>

<template>
  <header class="site-header sticky top-0 z-40">
    <div class="wrap flex h-16 items-center justify-between gap-3">
      <NuxtLink to="/" class="swing-host flex items-center gap-3" :aria-label="`${author.streetName} · ${t('nav.home')}`">
        <span class="swing inline-flex"><HouseNumber n="A" size="sm" /></span>
        <span class="hidden flex-col leading-none sm:flex">
          <span class="font-display text-[1.35rem] font-extrabold uppercase tracking-[0.05em]">{{ author.streetName }}</span>
          <span class="mt-1 font-mono text-[0.68rem] text-ink-soft">{{ author.handle }}</span>
        </span>
      </NuxtLink>

      <nav class="flex items-center gap-0.5 sm:gap-3" :aria-label="t('nav.main')">
        <NuxtLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="nav-link whitespace-nowrap px-1 py-2 font-display text-[1rem] font-extrabold uppercase tracking-[0.07em] sm:px-2 sm:text-[1.15rem]"
          :class="isActive(item.to) && 'nav-link--active'"
          :aria-current="isActive(item.to) ? 'page' : undefined"
        >
          {{ item.label }}
        </NuxtLink>
        <span class="mx-1 hidden h-5 w-px bg-[var(--border)] sm:inline-block" aria-hidden="true" />
        <LangSwitch />
        <ThemeToggle />
      </nav>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  background-color: var(--color-wall);
  background-image: var(--wall-texture);
  border-bottom: 1px solid var(--hairline);
}
.nav-link {
  color: var(--color-ink-soft);
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 0.35em;
  text-decoration-color: transparent;
  transition:
    color 0.2s,
    text-decoration-color 0.2s;
}
.nav-link:hover {
  color: var(--color-ink);
  text-decoration-color: color-mix(in srgb, var(--color-ink) 30%, transparent);
}
.nav-link--active {
  color: var(--color-ink);
  text-decoration-color: var(--color-ink);
}
</style>
