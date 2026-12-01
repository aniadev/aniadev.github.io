<script setup lang="ts">
// MDC block for annotated posts:  ::callout{type="danger" title="Root cause"} … ::
// A small enamel tag plate carries the type; the box is a quiet tint with a full keyline border.
const props = withDefaults(
  defineProps<{ type?: 'note' | 'insight' | 'warning' | 'danger'; title?: string }>(),
  { type: 'note' },
)

const MAP = {
  note: { icon: 'lucide:info', plate: 'var(--color-engineering)' },
  insight: { icon: 'lucide:lightbulb', plate: 'var(--color-protocol)' },
  warning: { icon: 'lucide:triangle-alert', plate: 'var(--color-ai)' },
  danger: { icon: 'lucide:shield-alert', plate: 'var(--color-security)' },
} as const

const cfg = computed(() => MAP[props.type] ?? MAP.note)
</script>

<template>
  <aside class="callout not-prose my-7" :style="{ '--plate': cfg.plate }">
    <span class="callout__tag">
      <Icon :name="cfg.icon" class="h-3.5 w-3.5" aria-hidden="true" />
      {{ title ?? type }}
    </span>
    <div class="callout-body mt-3 text-[0.98rem] leading-relaxed">
      <slot />
    </div>
  </aside>
</template>

<style scoped>
.callout {
  border: 1.5px solid color-mix(in srgb, var(--plate) 45%, transparent);
  border-radius: 0.7rem;
  background: color-mix(in srgb, var(--plate) 6%, var(--color-panel));
  padding: 1rem 1.15rem 1.05rem;
  color: var(--color-panel-ink);
}
.callout__tag {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  border-radius: 0.4rem;
  background: var(--plate);
  color: #f6f2e7;
  padding: 0.3rem 0.6rem 0.24rem;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 0.85rem;
  line-height: 1;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  box-shadow:
    inset 0 0 0 2px var(--plate),
    inset 0 0 0 3px rgba(246, 242, 231, 0.85);
}
.callout-body :deep(p) {
  margin: 0.4rem 0;
}
.callout-body :deep(p:first-child) {
  margin-top: 0;
}
.callout-body :deep(p:last-child) {
  margin-bottom: 0;
}
.callout-body :deep(a) {
  color: var(--color-signal);
  text-decoration: underline;
  text-underline-offset: 2px;
}
.callout-body :deep(code) {
  font-family: var(--font-mono);
  font-size: 0.86em;
}
</style>
