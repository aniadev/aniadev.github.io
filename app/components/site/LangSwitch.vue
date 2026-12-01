<script setup lang="ts">
// VI / EN toggle. no_prefix strategy → just sets the locale; the choice is persisted to the
// `ph-lang` cookie and restored after hydration by plugins/lang-cookie.client.ts.
const { locale, setLocale, t } = useI18n()
const saved = useCookie<'vi' | 'en' | null>('ph-lang', { maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
const order = ['vi', 'en'] as const

function choose(code: (typeof order)[number]) {
  saved.value = code
  setLocale(code)
}
</script>

<template>
  <div class="flex items-center gap-0.5 font-mono text-[0.75rem] uppercase" role="group" :aria-label="t('actions.language')">
    <button
      v-for="code in order"
      :key="code"
      type="button"
      class="rounded-[5px] px-1 py-1 transition-colors sm:px-1.5"
      :class="locale === code ? 'bg-ink text-wall' : 'text-ink-soft hover:text-ink'"
      :aria-pressed="locale === code"
      @click="choose(code)"
    >
      {{ code }}
    </button>
  </div>
</template>
