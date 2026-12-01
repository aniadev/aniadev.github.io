<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t } = useI18n()
const is404 = computed(() => (props.error?.statusCode ?? 500) === 404)
</script>

<template>
  <NuxtLayout>
    <section class="flex min-h-[70vh] flex-col items-start justify-center gap-8 py-20">
      <HouseNumber :n="error?.statusCode ?? 500" size="lg" class="!w-auto px-6" />
      <h1 class="font-display text-[3rem] font-black uppercase leading-[1.12] tracking-[0.02em] md:text-[4.5rem]">
        {{ is404 ? t('error.notFound') : t('error.other') }}
      </h1>
      <p class="max-w-[44ch] text-[1.15rem] leading-relaxed text-ink-soft">{{ is404 ? t('error.notFoundBody') : error?.statusMessage }}</p>
      <button type="button" class="plate plate-type inline-flex items-center gap-3 px-6 pb-4 pt-5 text-[1.2rem]" @click="clearError({ redirect: '/' })">
        <Icon name="lucide:arrow-left" class="h-5 w-5" aria-hidden="true" />{{ t('error.back') }}
      </button>
    </section>
  </NuxtLayout>
</template>
