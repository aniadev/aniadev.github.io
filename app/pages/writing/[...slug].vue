<script setup lang="ts">
import { author, siteUrl } from '@/data/site'
import Figure from '@/components/content/Figure.vue'
import Video from '@/components/content/Video.vue'

// `figure` and `video` are native HTML tags, so the MDC renderer leaves them as plain elements
// unless the component is mapped explicitly. ::callout has no native collision and resolves on
// its own.
const mdcComponents = { figure: Figure, video: Video }

const route = useRoute()
const { t, locale } = useI18n()

const { data: post } = await useAsyncData(`post-${route.path}`, () =>
  queryCollection('writing').path(route.path).first(),
)

if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: 'Writing entry not found', fatal: true })
}

// The post's house number: its fixed place in publishing order (see houseNumbers).
const { data: siblings } = await useAsyncData('writing-order', () =>
  queryCollection('writing').select('path', 'lang', 'draft', 'date').order('date', 'DESC').all(),
)
const houseNo = computed(() => {
  const n = houseNumbers(siblings.value as any[]).get(route.path)
  return n ? String(n).padStart(2, '0') : ''
})
const { label: kindLabel } = useKind()
const address = computed(() => [
  ...(houseNo.value ? [{ label: t('street.number', { n: houseNo.value }) }] : []),
  ...(post.value?.kind ? [{ label: t('street.lane', { name: kindLabel(post.value.kind as any) }) }] : []),
  { label: t('street.street', { name: t('writing.title') }), to: '/writing' },
  { label: author.streetName, to: '/' },
])

const langName = computed(() => (post.value?.lang === 'vi' ? 'Tiếng Việt' : 'English'))
const displayDate = computed(() => (post.value?.date ? String(post.value.date).slice(0, 10) : ''))
const tocLinks = computed<any[]>(() => (post.value as any)?.body?.toc?.links ?? [])

// SEO. The page URL is always the self URL; `canonical` in frontmatter (an abstract of an
// external original) overrides it so search engines credit the full-length source.
const pageUrl = computed(() => `${siteUrl}${route.path}`)
const canonicalUrl = computed(() => post.value?.canonical || pageUrl.value)
const ogLocale = computed(() => (post.value?.lang === 'en' ? 'en_US' : 'vi_VN'))
const jsonLd = computed(() =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.value?.title,
    description: post.value?.summary,
    datePublished: displayDate.value,
    inLanguage: post.value?.lang ?? 'vi',
    keywords: (post.value?.tags ?? []).join(', '),
    url: pageUrl.value,
    mainEntityOfPage: canonicalUrl.value,
    author: { '@type': 'Person', name: author.name, url: siteUrl },
    publisher: { '@type': 'Person', name: author.name, url: siteUrl },
  }),
)

useHead(() => ({
  // The document language follows the post, not the UI locale: a `vi` post stays `lang="vi"`
  // even when the chrome is switched to English.
  htmlAttrs: { lang: post.value?.lang ?? locale.value },
  title: post.value?.title,
  meta: [
    { name: 'description', content: post.value?.summary },
    { property: 'og:title', content: post.value?.title },
    { property: 'og:description', content: post.value?.summary },
    { property: 'og:type', content: 'article' },
    { property: 'og:url', content: pageUrl.value },
    { property: 'og:site_name', content: author.name },
    { property: 'og:locale', content: ogLocale.value },
    { property: 'article:published_time', content: displayDate.value },
    { property: 'article:author', content: author.name },
    ...(post.value?.tags ?? []).map((tag) => ({ property: 'article:tag', content: tag })),
    { property: 'og:image', content: `${siteUrl}/og.png` },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:image', content: `${siteUrl}/og.png` },
    { name: 'twitter:title', content: post.value?.title },
    { name: 'twitter:description', content: post.value?.summary },
  ],
  link: [{ rel: 'canonical', href: canonicalUrl.value }],
  script: [{ type: 'application/ld+json', innerHTML: jsonLd.value }],
}))
</script>

<template>
  <article v-if="post" class="pt-10 md:pt-14">
    <!-- Header on the wall: the post's address, then the title. -->
    <header class="max-w-[56rem]">
      <Address :parts="address" />
      <h1 class="mt-6 font-display text-[2.6rem] font-black leading-[1.12] tracking-[0.005em] text-balance md:text-[3.6rem] lg:text-[4.1rem]">
        {{ post.title }}
      </h1>
      <p v-if="post.summary" class="mt-5 max-w-[60ch] text-[1.15rem] leading-relaxed text-ink-soft md:text-[1.25rem]">{{ post.summary }}</p>
      <div class="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 font-mono text-[0.8rem] text-ink-soft">
        <KindTag v-if="post.kind" :kind="post.kind" />
        <time v-if="displayDate" class="tnum" :datetime="displayDate">{{ displayDate }}</time>
        <span v-if="post.readingTime">{{ t('writing.readingTime', { n: post.readingTime }) }}</span>
        <span v-for="tag in post.tags" :key="tag">#{{ tag }}</span>
      </div>
      <!-- Credits: the author owns content and editorial review; an AI model drafts the prose. -->
      <dl class="mt-6 flex flex-wrap gap-x-8 gap-y-1 text-[0.92rem]">
        <div class="flex gap-2">
          <dt class="text-ink-soft">{{ t('writing.credits.content') }}:</dt>
          <dd class="font-medium">{{ author.nickname }}</dd>
        </div>
        <div v-if="post.writer" class="flex gap-2">
          <dt class="text-ink-soft">{{ t('writing.credits.writer') }}:</dt>
          <dd class="font-medium">{{ post.writer }}</dd>
        </div>
      </dl>
      <ClientOnly>
        <p v-if="post.lang !== locale" class="mt-5 inline-flex items-center gap-2 rounded-[6px] bg-[var(--accent)] px-3 py-1.5 text-[0.92rem] text-ink-soft">
          <Icon name="lucide:languages" class="h-4 w-4 shrink-0" aria-hidden="true" />
          {{ t('writing.translationNote', { lang: langName }) }}
        </p>
      </ClientOnly>
    </header>

    <!-- Body on a white enamel panel, contents rail on the wall. -->
    <div class="mt-12 grid items-start gap-x-10 lg:grid-cols-[minmax(0,1fr)_15rem]">
      <div class="panel -mx-5 px-5 py-10 sm:mx-0 sm:px-10 md:px-14 md:py-14">
        <div class="prose mx-auto max-w-[44rem]">
          <ContentRenderer :value="post" :components="mdcComponents" />
        </div>
      </div>

      <aside v-if="tocLinks.length" class="hidden lg:block">
        <nav class="sticky top-24" :aria-label="t('writing.toc')">
          <h2 class="font-display text-[1.35rem] font-extrabold uppercase tracking-[0.06em]">{{ t('writing.toc') }}</h2>
          <ul class="mt-4 space-y-2.5 text-[0.92rem] leading-snug">
            <li v-for="link in tocLinks" :key="link.id">
              <a :href="`#${link.id}`" class="toc-link">{{ link.text }}</a>
              <ul v-if="link.children?.length" class="mt-2 space-y-2 pl-4">
                <li v-for="child in link.children" :key="child.id">
                  <a :href="`#${child.id}`" class="toc-link text-[0.86rem]">{{ child.text }}</a>
                </li>
              </ul>
            </li>
          </ul>
        </nav>
      </aside>
    </div>

    <footer class="mt-14">
      <NuxtLink to="/writing" class="wall-link inline-flex items-center gap-2 font-display text-[1.15rem] font-extrabold uppercase tracking-[0.08em]">
        <Icon name="lucide:arrow-left" class="h-4 w-4" aria-hidden="true" />
        {{ t('actions.backToWriting') }}
      </NuxtLink>
    </footer>
  </article>
</template>

<style scoped>
.toc-link {
  color: var(--color-ink-soft);
  text-decoration: underline;
  text-underline-offset: 0.2em;
  text-decoration-color: transparent;
  transition:
    color 0.2s,
    text-decoration-color 0.2s;
}
.toc-link:hover {
  color: var(--color-ink);
  text-decoration-color: currentColor;
}
</style>
