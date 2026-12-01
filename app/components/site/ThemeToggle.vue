<script setup lang="ts">
// Day street / night street.
const colorMode = useColorMode()
const { t } = useI18n()

function toggle() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}
</script>

<template>
  <button
    type="button"
    :aria-label="t('actions.toggleTheme')"
    :title="t('actions.toggleTheme')"
    class="inline-flex h-9 w-9 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-[var(--accent)] hover:text-ink"
    @click="toggle"
  >
    <ClientOnly>
      <Icon :name="colorMode.value === 'dark' ? 'lucide:sun' : 'lucide:moon'" class="h-[18px] w-[18px]" />
      <template #fallback>
        <Icon name="lucide:moon" class="h-[18px] w-[18px]" />
      </template>
    </ClientOnly>
  </button>
</template>
