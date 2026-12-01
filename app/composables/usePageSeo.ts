import { author, links, siteUrl } from '@/data/site'

// One place for every page's search and link-card metadata.
//
// URLs: GitHub Pages serves each prerendered route as a folder (`/about/index.html`) and
// redirects `/about` to `/about/`. Canonical, og:url and the sitemap therefore always use the
// trailing-slash form, so search engines and link cards land on the URL that answers 200.
export function canonicalUrl(path: string) {
  const clean = path.replace(/\/+$/, '')
  return `${siteUrl}${clean ? `${clean}/` : '/'}`
}

// Static OG card per page or post, prerendered by server/routes/og/[...path].ts.
export function ogImageUrl(key: string) {
  return `${siteUrl}/og/${key}.png`
}

// The person behind the site, as schema.org data (home and About pages).
export function personJsonLd() {
  return {
    '@type': 'Person',
    '@id': `${siteUrl}/#person`,
    name: author.name,
    alternateName: [author.nickname, author.handle, 'Hải Phạm'],
    url: canonicalUrl('/'),
    email: `mailto:${author.email}`,
    jobTitle: 'CTO',
    worksFor: { '@type': 'Organization', name: 'VTechcom' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Hanoi University of Science and Technology' },
    address: { '@type': 'PostalAddress', addressLocality: 'Hà Nội', addressCountry: 'VN' },
    knowsAbout: ['Cardano', 'Hydra', 'Layer 2', 'Blockchain', 'Web3', 'AI agents', 'Machine learning', 'System design'],
    sameAs: links.filter((l) => l.key !== 'email').map((l) => l.href),
  }
}

type PageSeo = {
  title?: string // page title; the site name is appended by the title template in app.vue
  description: string
  path: string
  image: string // OG key, e.g. 'about' or 'writing/secondfi-hack'
  type?: 'website' | 'article' | 'profile'
  lang?: string // content language; defaults to the active UI locale
  canonical?: string // overrides the self URL (posts that are abstracts of an external original)
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}

export function usePageSeo(input: () => PageSeo) {
  const { locale, t } = useI18n()
  const seo = computed(input)
  const url = computed(() => canonicalUrl(seo.value.path))
  const lang = computed(() => seo.value.lang ?? locale.value)
  const ogLocale = computed(() => (lang.value === 'en' ? 'en_US' : 'vi_VN'))
  const fullTitle = computed(() => (seo.value.title ? `${seo.value.title} · ${author.name}` : t('seo.homeTitle')))

  useSeoMeta({
    title: () => seo.value.title,
    description: () => seo.value.description,
    ogTitle: () => fullTitle.value,
    ogDescription: () => seo.value.description,
    ogType: () => seo.value.type ?? 'website',
    ogUrl: () => url.value,
    ogLocale: () => ogLocale.value,
    ogLocaleAlternate: () => (ogLocale.value === 'vi_VN' ? 'en_US' : 'vi_VN'),
    ogImage: () => ogImageUrl(seo.value.image),
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageType: 'image/png',
    ogImageAlt: () => fullTitle.value,
    twitterCard: 'summary_large_image',
    twitterTitle: () => fullTitle.value,
    twitterDescription: () => seo.value.description,
    twitterImage: () => ogImageUrl(seo.value.image),
  })

  useHead(() => ({
    link: [{ key: 'canonical', rel: 'canonical', href: seo.value.canonical ?? url.value }],
    script: seo.value.jsonLd
      ? [
          {
            key: 'ld-json',
            type: 'application/ld+json',
            innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@graph': [seo.value.jsonLd].flat() }),
          },
        ]
      : [],
  }))
}
