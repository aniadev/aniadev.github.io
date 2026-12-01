<script setup lang="ts">
// A house-number plate: one rivet at the top, the number in plate lettering. It hangs, so the
// parent decides whether it settles on load (.hang) or swings when touched (.swing).
const props = withDefaults(defineProps<{ n: number | string; size?: 'lg' | 'md' | 'sm'; tone?: 'blue' | 'green' | 'rust' | 'white' }>(), {
  size: 'md',
  tone: 'blue',
})
const label = computed(() => (typeof props.n === 'number' ? String(props.n).padStart(2, '0') : props.n))
</script>

<template>
  <span
    class="plate house-number plate-type tnum"
    :class="[`house-number--${size}`, size === 'sm' && 'plate--sm', tone === 'green' && 'plate--green', tone === 'rust' && 'plate--rust', tone === 'white' && 'plate--white']"
    aria-hidden="true"
  >
    <span class="rivet left-1/2 -ml-1" :class="size === 'sm' ? 'top-[2px] scale-[0.6]' : size === 'md' ? 'top-[4px] scale-75' : 'top-[7px]'" />
    <span class="house-number__n">{{ label }}</span>
  </span>
</template>

<style scoped>
.house-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-weight: 900;
  letter-spacing: 0.02em;
}
.house-number__n {
  padding-top: 0.12em;
}
.house-number--md .house-number__n,
.house-number--sm .house-number__n {
  padding-top: 0.26em;
}
.house-number--lg {
  width: 6.25rem;
  height: 6.25rem;
  font-size: 3.9rem;
}
.house-number--md {
  width: 4.25rem;
  height: 4.25rem;
  font-size: 2.45rem;
}
.house-number--sm {
  width: 2.6rem;
  height: 2.6rem;
  font-size: 1.35rem;
}
@media (max-width: 640px) {
  .house-number--lg {
    width: 4.75rem;
    height: 4.75rem;
    font-size: 2.9rem;
  }
}
</style>
