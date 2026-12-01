<script setup lang="ts">
import { author, links } from '@/data/site'

const { t, locale } = useI18n()
const year = 2026
</script>

<template>
  <footer class="site-footer relative z-[2] mt-28">
    <div class="wrap grid gap-10 py-14 md:grid-cols-[1.2fr_1fr] md:py-16">
      <div>
        <p class="font-display text-[2rem] font-extrabold uppercase leading-[1.12] tracking-[0.04em] text-balance md:text-[2.6rem]">
          {{ t('footer.close') }}
        </p>
        <a :href="`mailto:${author.email}`" class="footer-link mt-5 inline-block font-mono text-[0.95rem]">{{ author.email }}</a>
      </div>
      <div class="flex flex-col justify-between gap-8">
        <ul class="flex flex-wrap gap-x-7 gap-y-3">
          <li v-for="l in links.filter((x) => x.key !== 'email')" :key="l.key">
            <a :href="l.href" target="_blank" rel="noopener noreferrer" class="footer-link inline-flex items-center gap-2 text-[0.95rem]">
              <Icon :name="l.icon" class="h-4 w-4" />
              {{ l.label }}
              <span class="font-mono text-[0.8rem] opacity-75">{{ l.handle }}</span>
            </a>
          </li>
        </ul>
        <div class="font-mono text-[0.75rem] leading-relaxed opacity-80">
          <p>{{ locale === 'vi' ? `Phố ${author.streetName} · Hà Nội` : `${author.streetName} St. · Hà Nội` }} · aniadev.github.io</p>
          <p>© {{ year }} {{ author.streetName }}. {{ t('footer.rights') }}</p>
          <p>{{ t('footer.built') }}</p>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
/* The curb: the darkest strip of the street, where the wall meets the pavement. */
.site-footer {
  background: #231a0c;
  color: #ecdfc4;
  --ring: #ecdfc4;
}
.dark .site-footer {
  background: #0d0a05;
  border-top: 1px solid var(--hairline);
}
.footer-link {
  color: #ecdfc4;
  text-decoration: underline;
  text-decoration-thickness: 1.5px;
  text-underline-offset: 0.25em;
  text-decoration-color: rgba(236, 223, 196, 0.35);
  transition: text-decoration-color 0.2s;
}
.footer-link:hover {
  text-decoration-color: #ecdfc4;
}
</style>
