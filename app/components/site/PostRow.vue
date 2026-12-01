<script setup lang="ts">
import type { Kind } from '@/composables/useKind'

// One entry in the writing index: a house on the writing street. The number is the post's fixed
// house number (publishing order, see houseNumbers), so it is an address, not decoration.
const props = defineProps<{
  to: string
  index: number
  title: string
  summary?: string
  date?: string
  kind?: Kind
  readingTime?: number
  lang?: string
}>()

const { t, locale } = useI18n()
const foreign = computed(() => !!props.lang && props.lang !== locale.value)
const displayDate = computed(() => (props.date ? props.date.slice(0, 10) : ''))
</script>

<template>
  <NuxtLink :to="to" class="post-row swing-host group grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 px-4 py-6 sm:gap-x-6 sm:px-7">
    <span class="swing inline-flex pt-0.5"><HouseNumber :n="index" size="sm" /></span>
    <div class="min-w-0">
      <h3 class="font-display text-[1.45rem] font-extrabold leading-[1.15] tracking-[0.01em] text-balance sm:text-[1.7rem]">
        <span class="post-row__title">{{ title }}</span>
      </h3>
      <p v-if="summary" class="mt-2 max-w-[68ch] text-[0.95rem] leading-relaxed text-panel-soft">{{ summary }}</p>
      <div class="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[0.75rem] text-panel-soft">
        <KindTag v-if="kind" :kind="kind" />
        <time v-if="displayDate" class="tnum" :datetime="displayDate">{{ displayDate }}</time>
        <span v-if="readingTime">{{ t('writing.readingTime', { n: readingTime }) }}</span>
        <span v-if="foreign" class="rounded-[4px] border border-[var(--color-panel-line)] px-1.5 py-px uppercase" :title="lang === 'vi' ? 'Tiếng Việt' : 'English'">
          {{ lang }}
        </span>
      </div>
    </div>
  </NuxtLink>
</template>

<style scoped>
.post-row {
  border-top: 1px solid var(--color-panel-line);
  transition: background-color 0.2s;
}
.post-row:first-child {
  border-top: 0;
}
.post-row:hover {
  background: color-mix(in srgb, var(--color-wall) 9%, transparent);
}
.post-row__title {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 0.18em;
  text-decoration-color: transparent;
  transition: text-decoration-color 0.2s;
}
.post-row:hover .post-row__title {
  text-decoration-color: var(--color-enamel);
}
</style>
