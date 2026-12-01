<script setup lang="ts">
// A nested Hanoi address (số / ngõ / phố) used as the breadcrumb: each part may link upward.
defineProps<{ parts: { label: string; to?: string }[] }>()
</script>

<template>
  <nav aria-label="Breadcrumb" class="font-mono text-[0.8rem] tracking-[0.02em] text-ink-soft">
    <ol class="flex flex-wrap items-center gap-x-2 gap-y-1">
      <li v-for="(p, i) in parts" :key="i" class="inline-flex items-center gap-2">
        <span v-if="i > 0" aria-hidden="true">·</span>
        <NuxtLink v-if="p.to" :to="p.to" class="wall-link decoration-1">{{ p.label }}</NuxtLink>
        <span v-else :aria-current="i === parts.length - 1 ? 'page' : undefined">{{ p.label }}</span>
      </li>
    </ol>
  </nav>
</template>
