<script setup lang="ts">
import { projects, lanes } from '@/data/site'

const { t } = useI18n()
const { lt } = useLocaleText()

usePageSeo(() => ({
  title: t('projects.title'),
  description: t('seo.projects'),
  path: '/projects',
  image: 'projects',
  jsonLd: {
    '@type': 'CollectionPage',
    url: canonicalUrl('/projects'),
    name: t('projects.title'),
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: projects.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: { '@type': 'SoftwareSourceCode', name: p.name, description: lt(p.summary), url: p.site ?? p.href, programmingLanguage: p.lang },
      })),
    },
  },
}))

// Short label for a product link: the host, plus the path for package pages (npmjs.com/package/x).
function hostOf(url: string) {
  const u = new URL(url)
  const host = u.hostname.replace(/^www\./, '')
  const path = u.pathname.replace(/\/$/, '')
  return host === 'npmjs.com' ? path.replace(/^\/package\//, 'npm: ') : host + path
}

// House numbers run continuously down the whole street, lane after lane, in priority order.
const street = computed(() => {
  let n = 0
  return lanes
    .map((lane) => ({
      ...lane,
      houses: projects.filter((p) => p.lane === lane.id).map((p) => ({ ...p, n: ++n, id: p.name.toLowerCase() })),
    }))
    .filter((lane) => lane.houses.length)
})
</script>

<template>
  <div class="pt-12 md:pt-16">
    <header class="grid gap-8 lg:grid-cols-12 lg:items-end">
      <div class="lg:col-span-7">
        <StreetSign :name="t('projects.title')" />
      </div>
      <p class="max-w-[44ch] text-[1.15rem] leading-relaxed text-ink-soft lg:col-span-5 lg:pb-3">{{ t('projects.lead') }}</p>
    </header>

    <section v-for="lane in street" :key="lane.id" class="mt-20 md:mt-24" :aria-labelledby="`lane-${lane.id}`">
      <div class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-b-2 border-[color-mix(in_srgb,var(--color-ink)_70%,transparent)] pb-4">
        <h2 :id="`lane-${lane.id}`" class="font-display text-[2.2rem] font-black uppercase leading-[1.12] tracking-[0.03em] md:text-[2.8rem]">{{ lt(lane.name) }}</h2>
        <p class="max-w-[52ch] text-[1rem] text-ink-soft">{{ lt(lane.note) }}</p>
      </div>

      <ul>
        <li v-for="p in lane.houses" :id="p.id" :key="p.name" class="project swing-host grid grid-cols-[auto_1fr] gap-x-5 border-b border-[var(--hairline)] py-9 sm:gap-x-8 lg:grid-cols-[auto_1fr_15rem]">
          <span class="swing inline-flex"><HouseNumber :n="p.n" size="md" /></span>

          <div class="min-w-0">
            <h3 class="font-display text-[2rem] font-extrabold uppercase leading-none tracking-[0.03em] sm:text-[2.4rem]">
              <a v-if="p.site || p.href" :href="p.site || p.href" target="_blank" rel="noopener noreferrer" class="project__name">{{ p.name }}</a>
              <span v-else>{{ p.name }}</span>
            </h3>
            <p class="mt-3 max-w-[64ch] text-[1.02rem] leading-relaxed">{{ lt(p.summary) }}</p>
            <ul class="mt-4 flex flex-wrap gap-2" :aria-label="p.name">
              <li v-for="tag in p.tags" :key="tag" class="rounded-[5px] border border-[var(--border)] px-2 py-0.5 font-mono text-[0.74rem] text-ink-soft">{{ tag }}</li>
            </ul>
          </div>

          <div class="col-start-2 mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.8rem] text-ink-soft lg:col-start-3 lg:mt-1 lg:flex-col lg:items-end lg:text-right">
            <span>{{ p.lang }}</span>
            <span v-if="p.stars" class="tnum inline-flex items-center gap-1.5">
              <Icon name="lucide:star" class="h-3.5 w-3.5" aria-hidden="true" />{{ p.stars }} {{ t('projects.stars') }}
            </span>
            <a v-if="p.site" :href="p.site" target="_blank" rel="noopener noreferrer" class="wall-link inline-flex items-center gap-1.5 text-ink">
              {{ hostOf(p.site) }}<Icon name="lucide:arrow-up-right" class="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a v-if="p.href" :href="p.href" target="_blank" rel="noopener noreferrer" class="wall-link inline-flex items-center gap-1.5 text-ink">
              {{ p.repo }}<Icon name="lucide:arrow-up-right" class="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <span v-else class="inline-flex items-center gap-1.5">
              <Icon name="lucide:lock" class="h-3.5 w-3.5" aria-hidden="true" />{{ t('projects.private') }}
            </span>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.project {
  scroll-margin-top: 6rem;
}
.project:target .project__name,
.project:target h3 > span {
  text-decoration: underline;
  text-decoration-thickness: 4px;
  text-underline-offset: 0.14em;
}
.project__name {
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 0.14em;
  text-decoration-color: transparent;
  transition: text-decoration-color 0.2s;
}
.project__name:hover {
  text-decoration-color: currentColor;
}
</style>
