<script setup lang="ts">
// The room's appliances, set on both sides of the About page: heat on the left (heater, window),
// cooling on the right (thermometer, air conditioner, fan). Each is a small enamel plate; switched
// on it takes its enamel colour, switched off it is an outline on the wall. Wide screens get two
// rails in the side margins; narrower screens get one small dock at the bottom.
import gsap from 'gsap'
import { ROOM } from '@/composables/useThermalRoom'

const { t } = useI18n()
const room = useThermalRoom()

type Item = { id: 'heater' | 'window' | 'ac' | 'fan'; icon: string; side: 'left' | 'right' }
const items: Item[] = [
  { id: 'heater', icon: 'lucide:heater', side: 'left' },
  { id: 'window', icon: 'lucide:app-window', side: 'left' },
  { id: 'ac', icon: 'lucide:air-vent', side: 'right' },
  { id: 'fan', icon: 'lucide:fan', side: 'right' },
]

function isOn(id: Item['id']) {
  return id === 'fan' ? room.value.fan > 0 : room.value[id]
}
function stateLabel(id: Item['id']) {
  if (id === 'fan') return room.value.fan === 0 ? t('about.room.off') : t('about.room.level', { n: room.value.fan })
  if (id === 'ac') return room.value.ac ? `${room.value.setpoint}°C` : t('about.room.off')
  if (id === 'heater' && room.value.heater) return `${ROOM.heater / 1000} kW`
  return isOn(id) ? t('about.room.on') : t('about.room.off')
}

function press(id: Item['id'], e: Event) {
  if (id === 'fan') room.value.fan = ((room.value.fan + 1) % 4) as 0 | 1 | 2 | 3
  else room.value[id] = !room.value[id]
  gsap.fromTo(e.currentTarget as Element, { scale: 0.9 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' })
}
function setpoint(delta: number) {
  room.value.setpoint = Math.min(30, Math.max(16, room.value.setpoint + delta))
  if (!room.value.ac) room.value.ac = true
}

// Fan blades turn at the fan's speed; GSAP keeps one tween per rendered fan icon.
const root = ref<HTMLElement | null>(null)
let spins: gsap.core.Tween[] = []
function spinFans() {
  spins.forEach((s) => s.kill())
  spins = []
  if (!root.value || room.value.fan === 0) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  root.value.querySelectorAll('[data-fan-icon]').forEach((el) => {
    spins.push(gsap.to(el, { rotation: '+=360', duration: 2.4 / room.value.fan, ease: 'none', repeat: -1 }))
  })
}
watch(() => room.value.fan, spinFans)
onMounted(() => {
  spinFans()
  if (root.value) gsap.from(root.value.querySelectorAll('.appliance'), { autoAlpha: 0, x: (i, el) => ((el as HTMLElement).dataset.side === 'left' ? -16 : 16), duration: 0.8, stagger: 0.08, ease: 'power3.out', delay: 0.4 })
})
onBeforeUnmount(() => spins.forEach((s) => s.kill()))
</script>

<template>
  <div ref="root" class="controls" role="group" :aria-label="t('about.room.title')">
    <!-- Wide screens: two rails in the side margins. -->
    <div v-for="side in ['left', 'right'] as const" :key="side" class="rail" :class="`rail--${side}`">
      <div v-if="side === 'right'" class="appliance thermo" data-side="right">
        <Icon name="lucide:thermometer" class="h-5 w-5" aria-hidden="true" />
        <span class="tnum font-mono text-[0.95rem] font-medium">{{ room.temp.toFixed(1) }}°C</span>
        <span class="appliance__label">{{ t('about.room.temp') }}</span>
        <span class="appliance__state tnum">{{ t('about.room.outdoor', { n: ROOM.outdoor }) }}</span>
      </div>
      <template v-for="it in items.filter((x) => x.side === side)" :key="it.id">
        <div class="appliance" :data-side="side">
          <button
            type="button"
            class="appliance__btn"
            :class="[isOn(it.id) && 'is-on', `appliance__btn--${it.id}`]"
            :aria-pressed="isOn(it.id)"
            :aria-label="`${t(`about.room.${it.id}`)}: ${stateLabel(it.id)}`"
            @click="press(it.id, $event)"
          >
            <Icon :name="it.icon" class="h-6 w-6" aria-hidden="true" :data-fan-icon="it.id === 'fan' ? '' : undefined" />
          </button>
          <span class="appliance__label">{{ t(`about.room.${it.id}`) }}</span>
          <span class="appliance__state tnum">{{ stateLabel(it.id) }}</span>
          <span v-if="it.id === 'ac' && room.ac" class="appliance__state">{{ room.acLoad > 0.02 ? t('about.room.cooling', { n: Math.round(room.acLoad * 100) }) : t('about.room.holding') }}</span>
          <div v-if="it.id === 'ac'" class="mt-1 flex gap-1">
            <button type="button" class="appliance__step" :aria-label="t('about.room.colder')" :disabled="room.ac && room.setpoint <= 16" @click="setpoint(-1)">
              <Icon name="lucide:minus" class="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button type="button" class="appliance__step" :aria-label="t('about.room.warmer')" :disabled="room.ac && room.setpoint >= 30" @click="setpoint(1)">
              <Icon name="lucide:plus" class="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </template>
    </div>

    <!-- Narrow screens: one small dock at the bottom. -->
    <div class="dock">
      <button
        v-for="it in items"
        :key="it.id"
        type="button"
        class="appliance__btn appliance__btn--sm"
        :class="[isOn(it.id) && 'is-on', `appliance__btn--${it.id}`]"
        :aria-pressed="isOn(it.id)"
        :aria-label="`${t(`about.room.${it.id}`)}: ${stateLabel(it.id)}`"
        @click="press(it.id, $event)"
      >
        <Icon :name="it.icon" class="h-5 w-5" aria-hidden="true" :data-fan-icon="it.id === 'fan' ? '' : undefined" />
      </button>
      <span class="tnum px-1.5 font-mono text-[0.8rem] font-medium">{{ room.temp.toFixed(1) }}°C</span>
    </div>
  </div>
</template>

<style scoped>
.controls {
  position: fixed;
  inset: 0;
  z-index: 30;
  pointer-events: none;
}
.rail,
.dock {
  pointer-events: auto;
}

/* Rails live in the side margins, only where the margin is wide enough to hold them clear of text. */
.rail {
  position: absolute;
  top: 50%;
  translate: 0 -50%;
  display: none;
  flex-direction: column;
  gap: 1.4rem;
}
.rail--left {
  left: max(1rem, calc((100vw - 78rem) / 2 - 5.5rem));
}
.rail--right {
  right: max(1rem, calc((100vw - 78rem) / 2 - 5.5rem));
}
@media (min-width: 1440px) {
  .rail {
    display: flex;
  }
  .dock {
    display: none !important;
  }
}

.appliance {
  display: flex;
  width: 4.5rem;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  text-align: center;
  color: var(--color-ink);
}
.appliance__label {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 0.82rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  line-height: 1.1;
}
.appliance__state {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--color-ink-soft);
}
.thermo {
  gap: 0.15rem;
  padding-bottom: 0.3rem;
}

/* Switched off: an outline on the wall. Switched on: an enamel plate in the appliance's colour. */
.appliance__btn {
  position: relative;
  display: inline-flex;
  width: 3.5rem;
  height: 3.5rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.7rem;
  border: 2px solid color-mix(in srgb, var(--color-ink) 45%, transparent);
  color: var(--color-ink);
  transition:
    background-color 0.25s,
    border-color 0.25s,
    color 0.25s,
    box-shadow 0.25s;
}
.appliance__btn:hover {
  border-color: var(--color-ink);
}
.appliance__btn.is-on {
  --plate-c: var(--color-enamel);
  border-color: var(--plate-c);
  background: var(--plate-c);
  color: #f6f2e7;
  box-shadow:
    inset 0 0 0 3px var(--plate-c),
    inset 0 0 0 4.5px rgba(246, 242, 231, 0.85),
    0 10px 18px -12px rgba(30, 18, 2, 0.7);
}
.appliance__btn--heater.is-on {
  --plate-c: var(--color-security);
}
.appliance__btn--window.is-on {
  --plate-c: var(--color-ai);
}
.appliance__btn--fan.is-on {
  --plate-c: var(--color-shutter-plate);
}
.appliance__btn--sm {
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 0.55rem;
}
.appliance__step {
  display: inline-flex;
  width: 1.6rem;
  height: 1.6rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.4rem;
  border: 1.5px solid color-mix(in srgb, var(--color-ink) 40%, transparent);
  color: var(--color-ink);
}
.appliance__step:hover:not(:disabled) {
  border-color: var(--color-ink);
}
.appliance__step:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.dock {
  position: absolute;
  bottom: 0.9rem;
  left: 50%;
  translate: -50% 0;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem;
  border-radius: 0.9rem;
  background: color-mix(in srgb, var(--color-wall) 92%, transparent);
  box-shadow:
    0 0 0 1px var(--hairline),
    0 12px 24px -14px rgba(30, 18, 2, 0.6);
  color: var(--color-ink);
}
</style>
