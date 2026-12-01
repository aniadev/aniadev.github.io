<script setup lang="ts">
import { useKind, type Kind } from '@/composables/useKind'

// A small enamel tag plate in the kind's enamel colour.
const props = defineProps<{ kind: Kind }>()
const { color, label } = useKind()
</script>

<template>
  <span class="kind-tag plate plate--sm" :style="{ backgroundColor: color(props.kind) }">
    {{ label(props.kind) }}
  </span>
</template>

<style scoped>
.kind-tag {
  display: inline-flex;
  align-items: center;
  padding: 0.28rem 0.7rem 0.24rem;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 0.82rem;
  line-height: 1;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #f6f2e7;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.2),
    0 1px 1px rgba(30, 18, 2, 0.3);
}
.kind-tag::after {
  inset: 2.5px;
  border-width: 1px;
  border-radius: 0.38rem;
}
</style>
