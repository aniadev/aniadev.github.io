<script setup lang="ts">
// MDC figure:  ::figure{src="/img/x.png" alt="…" caption="Fig 1. …"}  ::
defineProps<{ src: string; alt?: string; caption?: string; label?: string }>()
</script>

<template>
  <figure class="not-prose my-8">
    <div class="overflow-hidden rounded-[0.6rem] border border-[var(--color-panel-line)] bg-muted">
      <img :src="src" :alt="alt ?? caption ?? ''" class="block w-full" loading="lazy" />
    </div>
    <figcaption v-if="caption || label" class="mt-2.5 flex gap-2 text-[0.86rem] leading-relaxed text-panel-soft">
      <span v-if="label" class="shrink-0 font-mono text-[0.8rem] text-signal">{{ label }}</span>
      <span>{{ caption }}</span>
    </figcaption>
  </figure>
</template>
