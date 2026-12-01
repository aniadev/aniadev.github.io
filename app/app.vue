<script setup lang="ts">
import { author } from '@/data/site'

const { t, locale } = useI18n()

// Site-wide head. Per-page title, description, canonical, Open Graph and JSON-LD come from
// usePageSeo() in each page; the post page sets its own article metadata.
useHead(() => ({
  htmlAttrs: { lang: locale.value },
  titleTemplate: (title) => (title ? `${title} · ${author.name}` : t('seo.homeTitle')),
  meta: [
    { property: 'og:site_name', content: `${author.name} (${author.nickname})` },
    { name: 'author', content: author.name },
    { name: 'theme-color', content: '#dca63e', media: '(prefers-color-scheme: light)' },
    { name: 'theme-color', content: '#18130b', media: '(prefers-color-scheme: dark)' },
  ],
  link: [{ rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
