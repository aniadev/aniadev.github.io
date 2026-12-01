import tailwindcss from '@tailwindcss/vite'
import { readdirSync } from 'node:fs'

// One OG card per page and per post, prerendered to static PNGs by server/routes/og/[...path].ts.
// The crawler only follows <a href>, so the image routes are listed here explicitly.
const postSlugs = readdirSync('content/writing')
  .filter((f) => f.endsWith('.md'))
  .map((f) => f.replace(/\.md$/, ''))
const ogRoutes = ['site', 'about', 'projects', 'writing', ...postSlugs.map((s) => `writing/${s}`)].map((k) => `/og/${k}.png`)

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-01',
  devtools: { enabled: false },

  // SSG for GitHub Pages (user page `aniadev.github.io` → served at root, baseURL '/').
  // SSR true at build so every route prerenders to static HTML for SEO + link cards.
  ssr: true,

  modules: [
    '@nuxt/content',
    '@nuxt/icon',
    '@nuxt/fonts',
    '@nuxtjs/color-mode',
    '@nuxtjs/i18n',
    'shadcn-nuxt',
  ],

  css: ['~/assets/css/main.css'],

  // Flat component names (SiteHeader, not SiteSiteHeader). shadcn-nuxt owns ui/** with the Ui prefix.
  components: [{ path: '~/components', pathPrefix: false, ignore: ['ui/**'] }],

  // Only interactive primitives (dialog/select/popover) pull reka-ui type-resolution during SFC
  // compile — the blog avoids those, so SSR build stays clear of the `compileScript` fs issue.
  // Keep the `Ui` prefix to match shadcn-vue convention (UiButton/UiCard/UiBadge…).
  shadcn: {
    prefix: 'Ui',
    componentDir: '@/components/ui',
  },

  // Class-based dark mode toggles `.dark` to match the Tailwind `dark` variant in main.css.
  // Day is the default: the street is a sunlit ochre wall; night is the opt-in.
  colorMode: {
    classSuffix: '',
    preference: 'light',
    fallback: 'light',
    storageKey: 'ph-color-mode',
  },

  // Iconify, bundled locally so the static site never calls the runtime Iconify API.
  icon: {
    mode: 'svg',
    serverBundle: { collections: ['lucide', 'simple-icons'] },
  },

  // Bilingual VN/EN. no_prefix: single set of routes, locale swaps UI strings + filters content
  // (robust for static generate; avoids duplicating every dynamic content route).
  i18n: {
    bundle: { optimizeTranslationDirective: false },
    strategy: 'no_prefix',
    defaultLocale: 'vi',
    locales: [
      { code: 'vi', name: 'Tiếng Việt', file: 'vi.json' },
      { code: 'en', name: 'English', file: 'en.json' },
    ],
    langDir: 'locales',
    // No browser detection: the prerendered HTML is always `vi`, so switching on first paint
    // caused hydration mismatches. A manual choice is persisted by plugins/lang-cookie.client.ts.
    detectBrowserLanguage: false,
  },

  content: {
    build: {
      markdown: {
        toc: { depth: 3, searchDepth: 3 },
        highlight: {
          theme: { default: 'github-light', dark: 'github-dark' },
          langs: ['ts', 'js', 'json', 'bash', 'rust', 'haskell', 'python', 'diff', 'yaml', 'toml'],
        },
      },
    },
  },

  fonts: {
    families: [
      { name: 'Big Shoulders', provider: 'google', weights: [700, 800, 900] },
      { name: 'Be Vietnam Pro', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500] },
      // Italic math setting for the thermal formulas behind the About page.
      { name: 'STIX Two Text', provider: 'google', weights: [400], styles: ['italic'] },
    ],
  },

  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/', '/writing', '/projects', '/about', '/404.html', '/sitemap.xml', ...ogRoutes],
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  app: {
    baseURL: '/',
    head: {
      htmlAttrs: { lang: 'vi' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
})
