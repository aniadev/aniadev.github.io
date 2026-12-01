<script setup lang="ts">
import { author, links, experience, stack, credentials, journey, method } from '@/data/site'

const { t } = useI18n()
const { lt } = useLocaleText()

usePageSeo(() => ({
  title: t('about.title'),
  description: t('seo.about'),
  path: '/about',
  image: 'about',
  type: 'profile',
  jsonLd: { '@type': 'ProfilePage', url: canonicalUrl('/about'), mainEntity: personJsonLd() },
}))
</script>

<template>
  <div class="relative z-[1] pb-20 pt-12 md:pt-16 min-[1440px]:pb-0">
    <!-- The room behind the page: a small CFD simulation of air and heat, stirred by the pointer,
         with its appliances on both sides of the screen. -->
    <ClientOnly>
      <ThermalBackdrop />
      <ThermalControls />
    </ClientOnly>
    <header class="grid gap-x-12 gap-y-10 lg:grid-cols-12" :class="author.portrait ? 'lg:items-center' : 'lg:items-end'">
      <div class="lg:col-span-7">
        <StreetSign :name="t('about.street')" :sub="`${author.streetName} · ${t('about.title')}`" />
        <p v-if="author.portrait" class="mt-10 max-w-[38ch] text-[1.3rem] font-medium leading-[1.4] text-balance md:text-[1.5rem]">{{ t('about.lead') }}</p>
      </div>
      <p v-if="!author.portrait" class="max-w-[40ch] text-[1.2rem] font-medium leading-[1.45] lg:col-span-5 lg:pb-2">{{ t('about.lead') }}</p>
      <!-- A window on the wall, green shutters open. Rendered only once a real portrait exists. -->
      <figure v-else class="window mx-auto w-full max-w-[22rem] lg:col-span-5 lg:justify-self-end">
        <span class="window__shutter window__shutter--l" aria-hidden="true" />
        <img :src="author.portrait" :alt="t('about.portraitAlt')" class="window__glass" width="480" height="600" loading="eager" />
        <span class="window__shutter window__shutter--r" aria-hidden="true" />
      </figure>
    </header>

    <!-- The path, as a vertical street with its house numbers as the ruler. -->
    <section class="mt-24 md:mt-28" aria-labelledby="about-journey">
      <h2 id="about-journey" class="section-title">{{ t('about.journey') }}</h2>
      <ol class="mt-10">
        <li v-for="(stop, i) in journey" :key="i" class="grid grid-cols-[auto_1fr] gap-x-6 border-t border-[var(--hairline)] py-7 md:gap-x-10">
          <HouseNumber :n="i + 1" size="sm" :tone="i === journey.length - 1 ? 'green' : 'blue'" />
          <div>
            <h3 class="font-display text-[1.8rem] font-extrabold uppercase leading-[1.12] tracking-[0.03em]">{{ lt(stop.title) }}</h3>
            <p class="mt-1 font-mono text-[0.8rem] text-ink-soft">{{ lt(stop.when) }}</p>
            <p class="mt-2 max-w-[60ch] text-[1.02rem] leading-relaxed text-ink-soft">{{ lt(stop.body) }}</p>
          </div>
        </li>
      </ol>
    </section>

    <section class="mt-24" aria-labelledby="about-experience">
      <h2 id="about-experience" class="section-title">{{ t('about.experience') }}</h2>
      <div class="panel mt-10 overflow-hidden">
        <article v-for="job in experience" :key="job.org" class="grid gap-x-10 gap-y-2 border-t border-[var(--color-panel-line)] px-5 py-7 first:border-t-0 sm:px-8 md:grid-cols-[11rem_1fr]">
          <p class="tnum font-mono text-[0.82rem] text-panel-soft md:pt-1.5">{{ lt(job.period) }}</p>
          <div>
            <h3 class="font-display text-[1.6rem] font-extrabold uppercase leading-[1.12] tracking-[0.02em]">
              {{ lt(job.role) }} <span class="text-panel-soft">· {{ job.org }}</span>
            </h3>
            <p class="mt-2 max-w-[66ch] text-[1rem] leading-relaxed text-panel-soft">{{ lt(job.detail) }}</p>
          </div>
        </article>
      </div>
    </section>

    <section class="mt-24" aria-labelledby="about-method">
      <h2 id="about-method" class="section-title">{{ t('about.method') }}</h2>
      <ol class="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        <li v-for="(step, i) in method" :key="i">
          <HouseNumber :n="i + 1" size="sm" />
          <h3 class="mt-4 font-display text-[1.6rem] font-extrabold uppercase leading-none tracking-[0.03em]">{{ lt(step.title) }}</h3>
          <p class="mt-2.5 text-[0.98rem] leading-relaxed text-ink-soft">{{ lt(step.body) }}</p>
        </li>
      </ol>
    </section>

    <section class="mt-24 grid gap-16 lg:grid-cols-2" aria-label="Stack & credentials">
      <div>
        <h2 class="section-title">{{ t('about.stack') }}</h2>
        <ul class="mt-8 flex flex-wrap gap-2">
          <li v-for="item in stack" :key="item" class="rounded-[6px] border border-[var(--border)] px-2.5 py-1 font-mono text-[0.8rem]">{{ item }}</li>
        </ul>
      </div>
      <div>
        <h2 class="section-title">{{ t('about.credentials') }}</h2>
        <ul class="mt-8 space-y-6">
          <li v-for="c in credentials" :key="c.issuer">
            <h3 class="font-display text-[1.5rem] font-extrabold uppercase leading-none tracking-[0.03em]">
              <a v-if="c.href" :href="c.href" target="_blank" rel="noopener noreferrer" class="wall-link inline-flex items-center gap-1.5">
                {{ lt(c.name) }}<Icon name="lucide:arrow-up-right" class="h-4 w-4" aria-hidden="true" />
              </a>
              <span v-else>{{ lt(c.name) }}</span>
            </h3>
            <p class="mt-1 font-mono text-[0.8rem] text-ink-soft">{{ c.issuer }}</p>
            <p v-if="c.note" class="mt-2 max-w-[58ch] text-[0.97rem] leading-relaxed text-ink-soft">{{ lt(c.note) }}</p>
          </li>
        </ul>
      </div>
    </section>

    <section class="mt-24" aria-labelledby="about-contact">
      <h2 id="about-contact" class="section-title">{{ t('about.contact') }}</h2>
      <ul class="mt-8 flex flex-wrap gap-4">
        <li v-for="l in links" :key="l.key">
          <a
            :href="l.href"
            :target="l.key === 'email' ? undefined : '_blank'"
            rel="noopener noreferrer"
            class="plate inline-flex items-center gap-3 px-6 py-4"
          >
            <Icon :name="l.icon" class="h-5 w-5" aria-hidden="true" />
            <span class="plate-type text-[1.2rem]">{{ l.label }}</span>
            <span class="font-mono text-[0.82rem] text-enamel-soft">{{ l.handle }}</span>
          </a>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.section-title {
  font-family: var(--font-display);
  font-weight: 900;
  text-transform: uppercase;
  font-size: clamp(2.2rem, 4.5vw, 3rem);
  line-height: 1.12;
  letter-spacing: 0.03em;
}

.window {
  position: relative;
  display: grid;
  grid-template-columns: 18% 1fr 18%;
  padding: 0.9rem;
  border-radius: 0.5rem;
  background: var(--color-wall-deep);
  box-shadow:
    inset 0 2px 6px rgba(30, 18, 2, 0.35),
    0 1px 0 rgba(255, 255, 255, 0.2);
}
.window__glass {
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  border-radius: 0.25rem;
}
/* Open green shutters: wooden slats, hinged on the window frame. */
.window__shutter {
  border-radius: 0.25rem;
  background: repeating-linear-gradient(180deg, var(--color-shutter) 0 9px, color-mix(in srgb, var(--color-shutter) 70%, #000) 9px 11px);
  box-shadow: 0 6px 14px -8px rgba(30, 18, 2, 0.6);
}
.window__shutter--l {
  margin-right: 0.5rem;
}
.window__shutter--r {
  margin-left: 0.5rem;
}
</style>
