<script setup lang="ts">
import { author, links, projects, journey, method, siteUrl } from '@/data/site'

const { t } = useI18n()
const { lt } = useLocaleText()

const houses = projects.filter((p) => p.featured)

const { data: posts } = await useAsyncData('home-writing', () =>
  queryCollection('writing').order('date', 'DESC').all(),
)

const { order } = usePostOrder()
const numbers = computed(() => houseNumbers(posts.value as any[]))
const featured = computed(() => {
  const all = order(posts.value as any[])
  const picks = all.filter((p: any) => p.featured)
  return (picks.length ? picks : all).slice(0, 4)
})

const elsewhere = links.filter((l) => l.key !== 'email')

usePageSeo(() => ({
  description: t('seo.home'),
  path: '/',
  image: 'site',
  jsonLd: [
    { '@type': 'WebSite', '@id': `${siteUrl}/#website`, url: canonicalUrl('/'), name: `${author.name} (${author.nickname})`, inLanguage: ['vi', 'en'], publisher: { '@id': `${siteUrl}/#person` } },
    personJsonLd(),
  ],
}))

// The lead is a role line ("A | B | C"); each role stays on one line, wrapping only between roles.
const roles = computed(() => t('home.lead').split('|').map((r) => r.trim()).filter(Boolean))
</script>

<template>
  <div class="relative z-[1] pb-20 min-[1440px]:pb-0">
    <!-- The same simulated room as the About page, behind the street: air, heat and the appliances
         on both sides of the screen. Room state is shared, so it carries across the two pages. -->
    <ClientOnly>
      <ThermalBackdrop />
      <ThermalControls />
    </ClientOnly>

    <!-- First viewport: the street sign, one line of who, the contact plate, and the houses. -->
    <section class="hero grid items-center gap-x-12 gap-y-14 pb-20 pt-10 md:pt-14 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-12 lg:pb-16">
      <div class="lg:col-span-7">
        <StreetSign size="hero" :name="author.streetName" :sub="`${author.nickname} · Hà Nội`" />
        <p class="mt-10 text-[1.35rem] font-medium leading-[1.4] sm:text-[1.65rem] lg:text-[1.8rem]">
          <template v-for="(role, i) in roles" :key="role">
            <span class="whitespace-nowrap">{{ role }}<span v-if="i < roles.length - 1" class="pl-[0.4em] text-ink-soft" aria-hidden="true">|</span></span>{{ ' ' }}
          </template>
        </p>
        <div class="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
          <a :href="`mailto:${author.email}`" class="plate plate-type inline-flex items-center gap-3 px-7 pb-[1.15rem] pt-[1.3rem] text-[1.35rem]">
            {{ t('actions.contact') }}
            <Icon name="lucide:arrow-up-right" class="h-5 w-5" aria-hidden="true" />
          </a>
          <NuxtLink to="/projects" class="wall-link font-display text-[1.25rem] font-extrabold uppercase tracking-[0.08em]">
            {{ t('actions.allProjects') }}
          </NuxtLink>
        </div>
      </div>

      <div class="lg:col-span-5">
        <h2 class="sr-only">{{ t('home.houses') }}</h2>
        <ol class="flex flex-col gap-5 sm:gap-6">
          <li v-for="(p, i) in houses" :key="p.name">
            <NuxtLink :to="`/projects#${p.name.toLowerCase()}`" class="house swing-host group grid grid-cols-[auto_1fr] items-center gap-5 sm:gap-6">
              <span class="hang inline-flex" :style="{ '--i': i }">
                <span class="swing inline-flex"><HouseNumber :n="i + 1" size="lg" /></span>
              </span>
              <span class="min-w-0">
                <span class="house__name block font-display text-[1.75rem] font-extrabold uppercase leading-none tracking-[0.04em] sm:text-[2.1rem]">{{ p.name }}</span>
                <span v-if="p.tagline" class="mt-1.5 block text-[0.98rem] leading-snug text-ink-soft">{{ lt(p.tagline) }}</span>
              </span>
            </NuxtLink>
          </li>
        </ol>
      </div>
    </section>

    <!-- The path: five stops down one street, numbered down a single vertical axis. -->
    <section class="grid gap-x-12 gap-y-10 border-t border-[var(--hairline)] py-20 md:py-28 lg:grid-cols-12" aria-labelledby="journey-title">
      <div class="lg:col-span-5">
        <div class="lg:sticky lg:top-28">
          <h2 id="journey-title" class="max-w-[14ch] font-display text-[2.6rem] font-black uppercase leading-[1.12] tracking-[0.02em] text-balance md:text-[3.6rem]">
            {{ t('home.journeyTitle') }}
          </h2>
          <NuxtLink to="/about" class="wall-link mt-6 inline-block font-display text-[1.15rem] font-extrabold uppercase tracking-[0.08em]">
            {{ t('actions.moreAbout') }}
          </NuxtLink>
        </div>
      </div>
      <ol class="lg:col-span-7">
        <li v-for="(stop, i) in journey" :key="i" class="grid grid-cols-[auto_1fr] gap-x-6 border-t border-[var(--hairline)] py-7 first:border-t-0 first:pt-0">
          <HouseNumber :n="i + 1" size="md" :tone="i === journey.length - 1 ? 'green' : 'blue'" />
          <div>
            <h3 class="font-display text-[1.9rem] font-extrabold uppercase leading-[1.12] tracking-[0.03em]">{{ lt(stop.title) }}</h3>
            <p class="mt-1 font-mono text-[0.8rem] text-ink-soft">{{ lt(stop.when) }}</p>
            <p class="mt-2.5 max-w-[52ch] text-[1.02rem] leading-relaxed text-ink-soft">{{ lt(stop.body) }}</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- How the work runs: one large cobalt plate, cut from the same template as every sign. -->
    <section class="pb-20 md:pb-28" aria-labelledby="method-title">
      <div class="plate method px-7 py-12 sm:px-12 md:py-16 lg:px-16">
        <span class="rivet left-[22px] top-[22px]" aria-hidden="true" />
        <span class="rivet right-[22px] top-[22px]" aria-hidden="true" />
        <span class="rivet bottom-[22px] left-[22px]" aria-hidden="true" />
        <span class="rivet bottom-[22px] right-[22px]" aria-hidden="true" />
        <div class="grid gap-x-14 gap-y-10 lg:grid-cols-12">
          <div class="lg:col-span-5">
            <h2 id="method-title" class="font-display text-[2.5rem] font-black uppercase leading-[1.12] tracking-[0.02em] text-balance md:text-[3.4rem]">
              {{ t('home.methodTitle') }}
            </h2>
            <p class="mt-5 max-w-[36ch] text-[1.08rem] leading-relaxed text-enamel-soft">{{ t('home.methodLead') }}</p>
          </div>
          <ol class="lg:col-span-7">
            <li v-for="(step, i) in method" :key="i" class="grid grid-cols-[auto_1fr] gap-x-6 border-t border-[rgba(243,239,227,0.2)] py-6 first:border-t-0 first:pt-0">
              <HouseNumber :n="i + 1" size="md" tone="white" />
              <div>
                <h3 class="font-display text-[1.8rem] font-extrabold uppercase leading-[1.12] tracking-[0.03em]">{{ lt(step.title) }}</h3>
                <p class="mt-2 max-w-[50ch] text-[1rem] leading-relaxed text-enamel-soft">{{ lt(step.body) }}</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <!-- Selected writing, on a white enamel panel. -->
    <section class="pb-20 md:pb-28" aria-labelledby="writing-title">
      <div class="grid gap-6 lg:grid-cols-12 lg:items-end">
        <h2 id="writing-title" class="font-display text-[2.6rem] font-black uppercase leading-[1.12] tracking-[0.02em] md:text-[3.6rem] lg:col-span-6">
          {{ t('home.writingTitle') }}
        </h2>
        <p class="max-w-[48ch] text-[1.05rem] leading-relaxed text-ink-soft lg:col-span-6 lg:pb-2">{{ t('home.writingLead') }}</p>
      </div>
      <div class="panel mt-12 overflow-hidden">
        <PostRow
          v-for="p in featured"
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
      </div>
      <NuxtLink to="/writing" class="wall-link mt-8 inline-block font-display text-[1.15rem] font-extrabold uppercase tracking-[0.08em]">
        {{ t('actions.allWriting') }}
      </NuxtLink>
    </section>

    <!-- The close: one green plate with the only action that matters. -->
    <section class="pb-4" aria-labelledby="contact-title">
      <div class="plate plate--green contact px-7 py-12 sm:px-14 md:py-16">
        <span class="rivet left-[22px] top-[22px]" aria-hidden="true" />
        <span class="rivet right-[22px] top-[22px]" aria-hidden="true" />
        <span class="rivet bottom-[22px] left-[22px]" aria-hidden="true" />
        <span class="rivet bottom-[22px] right-[22px]" aria-hidden="true" />
        <div class="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div class="lg:col-span-7">
            <h2 id="contact-title" class="font-display text-[2.5rem] font-black uppercase leading-[1.12] tracking-[0.02em] text-balance md:text-[3.5rem]">
              {{ t('home.contactTitle') }}
            </h2>
            <p class="mt-5 max-w-[44ch] text-[1.08rem] leading-relaxed text-[#d8e6df]">{{ t('home.contactBody') }}</p>
          </div>
          <div class="flex flex-col gap-5 lg:col-span-5 lg:items-end">
            <a :href="`mailto:${author.email}`" class="contact__mail font-mono text-[1.05rem] sm:text-[1.25rem]">{{ author.email }}</a>
            <ul class="flex flex-wrap gap-x-6 gap-y-2">
              <li v-for="l in elsewhere" :key="l.key">
                <a :href="l.href" target="_blank" rel="noopener noreferrer" class="contact__link inline-flex items-center gap-2 text-[1rem]">
                  <Icon :name="l.icon" class="h-4 w-4" />{{ l.label }}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.house__name {
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 0.16em;
  text-decoration-color: transparent;
  transition: text-decoration-color 0.2s;
}
.house:hover .house__name,
.house:focus-visible .house__name {
  text-decoration-color: currentColor;
}

.method,
.contact {
  --plate-r: 1.25rem;
  --keyline: 9px;
  --ring: #f6f2e7;
}
.contact__mail {
  color: #f6f2e7;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 0.3em;
  text-decoration-color: rgba(246, 242, 231, 0.5);
  word-break: break-all;
}
.contact__mail:hover {
  text-decoration-color: #f6f2e7;
}
.contact__link {
  color: #f6f2e7;
  text-decoration: underline;
  text-underline-offset: 0.25em;
  text-decoration-color: rgba(246, 242, 231, 0.4);
}
.contact__link:hover {
  text-decoration-color: #f6f2e7;
}
</style>
