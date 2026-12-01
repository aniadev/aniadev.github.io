<script setup lang="ts">
import { siteUrl } from '@/data/site'
import type { Kind } from '@/composables/useKind'

const { t, locale } = useI18n()
const { color, label } = useKind()

const { data: posts } = await useAsyncData('writing-index', () =>
  queryCollection('writing').order('date', 'DESC').all(),
)

const { order } = usePostOrder()
const localized = computed(() => order(posts.value as any[]))
const numbers = computed(() => houseNumbers(posts.value as any[]))

// Category axis = post `kind` (fixed order), not the free-form tag cloud. Only the kinds
// actually present get a pill.
const KIND_ORDER: Kind[] = ['security', 'protocol', 'engineering', 'ai', 'note']
const categories = computed(() => {
  const present = new Set(localized.value.map((p: any) => p.kind))
  return KIND_ORDER.filter((k) => present.has(k))
})

const active = ref<Kind | null>(null)
const query = ref('')
watch(locale, () => {
  active.value = null
  query.value = ''
})

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return localized.value.filter((p: any) => {
    if (active.value && p.kind !== active.value) return false
    if (!q) return true
    const hay = [p.title, p.summary, ...(p.tags ?? [])].join(' ').toLowerCase()
    return hay.includes(q)
  })
})

usePageSeo(() => ({
  title: t('writing.title'),
  description: t('seo.writing'),
  path: '/writing',
  image: 'writing',
  jsonLd: {
    '@type': 'Blog',
    url: canonicalUrl('/writing'),
    name: t('writing.title'),
    author: { '@id': `${siteUrl}/#person` },
    blogPost: localized.value.map((p: any) => ({ '@type': 'BlogPosting', headline: p.title, url: canonicalUrl(p.path), datePublished: String(p.date).slice(0, 10), inLanguage: p.lang })),
  },
}))
</script>

<template>
  <div class="pt-12 md:pt-16">
    <header class="grid gap-8 lg:grid-cols-12 lg:items-end">
      <div class="lg:col-span-7">
        <StreetSign :name="t('writing.title')" />
      </div>
      <p class="max-w-[46ch] text-[1.1rem] leading-relaxed text-ink-soft lg:col-span-5 lg:pb-3">{{ t('writing.lead') }}</p>
    </header>

    <!-- Search + kind filter -->
    <div class="mt-16 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
      <label class="search flex w-full items-center gap-2.5 md:max-w-sm">
        <Icon name="lucide:search" class="size-[18px] shrink-0 text-ink-soft" aria-hidden="true" />
        <span class="sr-only">{{ t('writing.search') }}</span>
        <input
          v-model="query"
          type="search"
          :placeholder="t('writing.search')"
          class="w-full bg-transparent py-1 text-[1rem] text-ink placeholder:text-ink-soft focus:outline-none"
        />
      </label>
      <div v-if="categories.length" class="flex flex-wrap items-center gap-2" role="group" :aria-label="t('writing.title')">
        <button type="button" class="filter" :class="active === null && 'filter--on'" :aria-pressed="active === null" @click="active = null">
          {{ t('writing.all') }}
        </button>
        <button
          v-for="k in categories"
          :key="k"
          type="button"
          class="filter"
          :class="active === k && 'filter--on'"
          :style="active === k ? { backgroundColor: color(k), borderColor: color(k) } : undefined"
          :aria-pressed="active === k"
          @click="active = active === k ? null : k"
        >
          {{ label(k) }}
        </button>
      </div>
    </div>
    <p class="mt-4 font-mono text-[0.78rem] text-ink-soft" aria-live="polite">{{ t('writing.count', { n: filtered.length }) }}</p>

    <!-- Index -->
    <div class="panel mt-6 overflow-hidden">
      <template v-if="filtered.length">
        <PostRow
          v-for="p in filtered"
          :key="p.path"
          :to="p.path"
          :index="numbers.get(p.path) ?? 0"
          :title="p.title"
          :summary="p.summary"
          :date="p.date"
          :kind="p.kind"
          :reading-time="p.readingTime"
          :lang="p.lang"
        />
      </template>
      <div v-else class="flex flex-col items-center gap-4 px-6 py-16 text-center">
        <HouseNumber n="?" size="md" />
        <p class="text-[1rem] text-panel-soft">{{ t('writing.empty') }}</p>
        <button type="button" class="wall-link font-display text-[1.1rem] font-extrabold uppercase tracking-[0.08em] !text-panel-ink" @click="(active = null), (query = '')">
          {{ t('writing.all') }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.search {
  border-bottom: 2px solid color-mix(in srgb, var(--color-ink) 45%, transparent);
  transition: border-color 0.2s;
}
.search:focus-within {
  border-color: var(--color-ink);
}
.filter {
  border: 1.5px solid color-mix(in srgb, var(--color-ink) 40%, transparent);
  border-radius: 0.5rem;
  padding: 0.38rem 0.8rem 0.3rem;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 0.95rem;
  line-height: 1;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-ink);
  transition:
    background-color 0.2s,
    border-color 0.2s,
    color 0.2s;
}
.filter:hover {
  border-color: var(--color-ink);
}
.filter--on {
  background: var(--color-enamel);
  border-color: var(--color-enamel);
  color: #f6f2e7;
}
</style>
