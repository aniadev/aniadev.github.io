<script setup lang="ts">
// The street-name plate. Vietnamese signs letter the street type before the name ("Phố Hàng
// Bông"); the English locale puts it after ("… St."). The type word is part of the heading, set
// smaller, never a separate label above it.
const props = withDefaults(
  defineProps<{ name: string; sub?: string; size?: 'hero' | 'page'; as?: string; tilt?: boolean }>(),
  { size: 'page', as: 'h1', tilt: true },
)
const { t, locale } = useI18n()
const before = computed(() => locale.value === 'vi')
</script>

<template>
  <div
    class="plate street-sign inline-block max-w-full"
    :class="[size === 'hero' ? 'street-sign--hero' : 'street-sign--page', tilt && 'street-sign--tilt']"
  >
    <span class="rivet left-[14px] top-1/2 -mt-1" aria-hidden="true" />
    <span class="rivet right-[14px] top-1/2 -mt-1" aria-hidden="true" />
    <component :is="as" class="plate-type street-sign__name">
      <span v-if="before" class="street-sign__type">{{ t('street.type') }}&nbsp;</span>{{ props.name }}<span v-if="!before" class="street-sign__type">&nbsp;{{ t('street.type') }}</span>
    </component>
    <p v-if="sub" class="street-sign__sub plate-type">{{ sub }}</p>
  </div>
</template>

<style scoped>
.street-sign {
  --keyline: 7px;
}
.street-sign--tilt {
  transform: rotate(-1deg);
}
.street-sign--hero {
  --plate-r: 1.1rem;
  --keyline: 9px;
  padding: clamp(1.4rem, 3.2vw, 2.6rem) clamp(2.2rem, 5vw, 3.75rem) clamp(1.3rem, 2.8vw, 2.2rem);
}
.street-sign--page {
  padding: 1.15rem 2.4rem 1.05rem;
}
.street-sign__name {
  font-weight: 900;
  letter-spacing: 0.015em;
  text-wrap: balance;
}
.street-sign--hero .street-sign__name {
  font-size: clamp(3.2rem, 12vw, 6.5rem);
  line-height: 0.86;
}
@media (min-width: 640px) {
  .street-sign--hero .street-sign__name {
    font-size: clamp(3.2rem, 7vw, 6.5rem);
    white-space: nowrap;
  }
}
.street-sign--page .street-sign__name {
  font-size: clamp(2.4rem, 6vw, 4.25rem);
  line-height: 0.9;
}
.street-sign__type {
  font-size: 0.36em;
  font-weight: 800;
  letter-spacing: 0.26em;
  vertical-align: 0.95em;
}
.street-sign__sub {
  margin-top: 0.9rem;
  font-weight: 700;
  letter-spacing: 0.24em;
  color: var(--color-enamel-soft);
}
.street-sign--hero .street-sign__sub {
  font-size: clamp(0.95rem, 1.7vw, 1.5rem);
}
.street-sign--page .street-sign__sub {
  font-size: 0.95rem;
  margin-top: 0.6rem;
}
</style>
