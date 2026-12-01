<script setup lang="ts">
// About page backdrop: a small CFD-style room simulation behind the content.
//
// A stable-fluids solver (Jos Stam, 1999) runs on a coarse grid. Two fixed sources describe the
// room: an air conditioner blowing cold air down from the top right, and a warm plume rising from
// the bottom left (buoyancy makes hot air rise). The pointer stirs the air like a hand moving
// through the room and carries a little body heat. Temperature is drawn as a blurred cold-blue /
// hot-red field, and tracer particles draw short streamlines along the velocity field, the way a
// CFD post-processor shows flow. Behind it all, thermal formulas drift slowly, blurred.
//
// GSAP drives the frame loop (gsap.ticker), the formula drift and the pointer parallax.
// Under prefers-reduced-motion nothing moves: the field is solved once and drawn as a still.
import gsap from 'gsap'
import { ROOM, stepRoom } from '@/composables/useThermalRoom'

const root = ref<HTMLElement | null>(null)
const fieldCanvas = ref<HTMLCanvasElement | null>(null)
const flowCanvas = ref<HTMLCanvasElement | null>(null)
const formulaLayer = ref<HTMLElement | null>(null)

// Thermal formulas, set in Unicode so no math renderer ships for a decorative layer.
const formulas = [
  { t: 'ρcₚ ∂T/∂t + ρcₚ(u·∇)T = ∇·(k∇T) + q̇', x: 6, y: 14, s: 1.7, r: -4 },
  { t: 'C·dT/dt = Q̇ₛ + (UA + ṁcₚ)(T∞ − T) − Q̇ₗ', x: 50, y: 18, s: 1.6, r: -2 },
  { t: '∂u/∂t + (u·∇)u = −∇p/ρ + ν∇²u + gβ(T − T∞)', x: 44, y: 7, s: 1.45, r: 2 },
  { t: '∇·u = 0', x: 82, y: 22, s: 2.4, r: 6 },
  { t: 'q = −k∇T', x: 70, y: 40, s: 2.1, r: -3 },
  { t: 'Q̇ = hA(Tₛ − T∞)', x: 8, y: 38, s: 1.9, r: 3 },
  { t: 'Nu = hL/k', x: 30, y: 30, s: 1.5, r: -6 },
  { t: 'Re = ρuL/μ', x: 88, y: 55, s: 1.6, r: -2 },
  { t: 'Pr = ν/α', x: 4, y: 62, s: 1.8, r: 4 },
  { t: 'Gr = gβΔT L³/ν²', x: 56, y: 66, s: 1.6, r: -5 },
  { t: 'COP = Qₗ / W', x: 24, y: 78, s: 2.2, r: 2 },
  { t: 'η = 1 − Tₗ/Tₕ', x: 76, y: 82, s: 1.9, r: -4 },
  { t: '∮ δQ/T ≤ 0', x: 46, y: 92, s: 2.3, r: 3 },
  { t: 'h = u + pv', x: 12, y: 92, s: 1.5, r: -2 },
  { t: 'T(x,t) = T₀·erfc(x / 2√(αt))', x: 38, y: 50, s: 1.4, r: 1 },
  { t: '∂²T/∂x² + ∂²T/∂y² = 0', x: 62, y: 28, s: 1.3, r: -7 },
  { t: 'φ = pᵥ / pₛ', x: 90, y: 72, s: 1.7, r: 5 },
]

let cleanup: (() => void) | null = null
const room = useThermalRoom()

onMounted(() => {
  const el = root.value
  const fc = fieldCanvas.value
  const pc = flowCanvas.value
  const layer = formulaLayer.value
  if (!el || !fc || !pc || !layer) return
  const fctx = fc.getContext('2d')
  const pctx = pc.getContext('2d')
  if (!fctx || !pctx) return

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // --- Grid -----------------------------------------------------------------------------------
  const W = 112 // cells across; rows follow the viewport's aspect ratio
  let H = 64
  let size = 0
  let u: Float32Array, v: Float32Array, u0: Float32Array, v0: Float32Array
  let T: Float32Array, T0: Float32Array, p: Float32Array, div: Float32Array
  let img: ImageData
  const IX = (i: number, j: number) => i + (W + 2) * j

  function alloc() {
    const aspect = window.innerHeight / Math.max(1, window.innerWidth)
    H = Math.max(40, Math.min(140, Math.round(W * aspect)))
    size = (W + 2) * (H + 2)
    u = new Float32Array(size); v = new Float32Array(size)
    u0 = new Float32Array(size); v0 = new Float32Array(size)
    T = new Float32Array(size); T0 = new Float32Array(size)
    p = new Float32Array(size); div = new Float32Array(size)
    fc.width = W; fc.height = H
    img = fctx!.createImageData(W, H)
  }

  // Walls: velocity reflects (b = 1 for u, 2 for v), scalars copy (b = 0).
  function bound(b: number, x: Float32Array) {
    for (let i = 1; i <= W; i++) {
      x[IX(i, 0)] = b === 2 ? -x[IX(i, 1)] : x[IX(i, 1)]
      x[IX(i, H + 1)] = b === 2 ? -x[IX(i, H)] : x[IX(i, H)]
    }
    for (let j = 1; j <= H; j++) {
      x[IX(0, j)] = b === 1 ? -x[IX(1, j)] : x[IX(1, j)]
      x[IX(W + 1, j)] = b === 1 ? -x[IX(W, j)] : x[IX(W, j)]
    }
  }

  function advect(b: number, d: Float32Array, d0: Float32Array, uu: Float32Array, vv: Float32Array, dt: number) {
    for (let j = 1; j <= H; j++) {
      for (let i = 1; i <= W; i++) {
        let x = i - dt * uu[IX(i, j)]
        let y = j - dt * vv[IX(i, j)]
        x = Math.min(W + 0.5, Math.max(0.5, x))
        y = Math.min(H + 0.5, Math.max(0.5, y))
        const i0 = x | 0, j0 = y | 0
        const s1 = x - i0, s0 = 1 - s1, t1 = y - j0, t0 = 1 - t1
        d[IX(i, j)] =
          s0 * (t0 * d0[IX(i0, j0)] + t1 * d0[IX(i0, j0 + 1)]) +
          s1 * (t0 * d0[IX(i0 + 1, j0)] + t1 * d0[IX(i0 + 1, j0 + 1)])
      }
    }
    bound(b, d)
  }

  // Make the flow incompressible (∇·u = 0) with a few Jacobi iterations.
  function project() {
    for (let j = 1; j <= H; j++) {
      for (let i = 1; i <= W; i++) {
        div[IX(i, j)] = -0.5 * (u[IX(i + 1, j)] - u[IX(i - 1, j)] + v[IX(i, j + 1)] - v[IX(i, j - 1)])
        p[IX(i, j)] = 0
      }
    }
    bound(0, div); bound(0, p)
    for (let k = 0; k < 14; k++) {
      for (let j = 1; j <= H; j++) {
        for (let i = 1; i <= W; i++) {
          p[IX(i, j)] = (div[IX(i, j)] + p[IX(i - 1, j)] + p[IX(i + 1, j)] + p[IX(i, j - 1)] + p[IX(i, j + 1)]) / 4
        }
      }
      bound(0, p)
    }
    for (let j = 1; j <= H; j++) {
      for (let i = 1; i <= W; i++) {
        u[IX(i, j)] -= 0.5 * (p[IX(i + 1, j)] - p[IX(i - 1, j)])
        v[IX(i, j)] -= 0.5 * (p[IX(i, j + 1)] - p[IX(i, j - 1)])
      }
    }
    bound(1, u); bound(2, v)
  }

  // Gaussian splat of force and heat at a grid position.
  function splat(cx: number, cy: number, fx: number, fy: number, heat: number, r: number) {
    const r2 = r * r
    const i0 = Math.max(1, Math.floor(cx - r * 2)), i1 = Math.min(W, Math.ceil(cx + r * 2))
    const j0 = Math.max(1, Math.floor(cy - r * 2)), j1 = Math.min(H, Math.ceil(cy + r * 2))
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const dx = i - cx, dy = j - cy
        const w = Math.exp(-(dx * dx + dy * dy) / r2)
        u[IX(i, j)] += fx * w
        v[IX(i, j)] += fy * w
        T[IX(i, j)] += heat * w
      }
    }
  }

  // --- Pointer: a hand moving through the room -------------------------------------------------
  const pointer = { x: -1, y: -1, px: -1, py: -1, moved: false }
  function onMove(e: PointerEvent) {
    const gx = (e.clientX / window.innerWidth) * W + 1
    const gy = (e.clientY / window.innerHeight) * H + 1
    if (pointer.x < 0) { pointer.px = gx; pointer.py = gy } else { pointer.px = pointer.x; pointer.py = pointer.y }
    pointer.x = gx; pointer.y = gy; pointer.moved = true
  }

  // --- Tracer particles drawn as streamlines --------------------------------------------------
  type P = { x: number; y: number; life: number }
  const particles: P[] = []
  let dpr = 1
  function resizeFlow() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.75)
    pc.width = Math.round(window.innerWidth * dpr)
    pc.height = Math.round(window.innerHeight * dpr)
    const count = Math.round(Math.min(900, (window.innerWidth * window.innerHeight) / 1700))
    particles.length = 0
    for (let k = 0; k < count; k++) particles.push(spawn())
  }
  function spawn(): P {
    return { x: 1 + Math.random() * W, y: 1 + Math.random() * H, life: 60 + Math.random() * 140 }
  }

  // Theme colours come from CSS tokens so day / night can retune them.
  let cold = [31, 111, 178], hot = [200, 55, 45], fieldAlpha = 0.5
  function readTheme() {
    const cs = getComputedStyle(document.documentElement)
    const parse = (name: string, fb: number[]) => {
      const m = cs.getPropertyValue(name).trim().match(/^#?([0-9a-f]{6})$/i)
      return m ? [0, 2, 4].map((k) => parseInt(m[1]!.slice(k, k + 2), 16)) : fb
    }
    cold = parse('--thermal-cold', cold)
    hot = parse('--thermal-hot', hot)
    fieldAlpha = parseFloat(cs.getPropertyValue('--thermal-alpha')) || fieldAlpha
  }

  // --- One simulation step ---------------------------------------------------------------------
  // A small time step keeps the air slow and calm; the pointer still stirs it at full strength.
  const DT = 0.55
  let t = 0
  function step(dt = DT) {
    t += dt
    const r = room.value
    // Air conditioner: a jet from the top right, sweeping a little like a louvre. The supply air
    // is only cold while the thermostat calls for cooling (acLoad from the energy balance); at the
    // setpoint the unit just circulates air.
    if (r.ac) {
      const sweep = Math.sin(t * 0.012) * 0.35
      const chill = 0.03 + r.acLoad * 0.3
      splat(W * 0.86, H * 0.12, (-1.0 - sweep) * dt, (0.6 + sweep * 0.6) * dt, -chill * dt, 3.8)
    }
    // Heater near the floor on the left: heat only, buoyancy lifts it.
    if (r.heater) splat(W * 0.16, H * 0.9, Math.sin(t * 0.02) * 0.08 * dt, 0, 0.2 * dt, 4)
    // Open window on the left wall: outdoor air comes in, in gusts. It is warm when the room is
    // cooler than outside and cool when the room is hotter, as T_out − T says.
    if (r.window) {
      const gust = 0.6 + 0.4 * Math.sin(t * 0.03) * Math.sin(t * 0.011)
      const sign = Math.max(-1, Math.min(1, (ROOM.outdoor - r.temp) / 6))
      splat(2.5, H * 0.38, 1.2 * gust * dt, 0.1 * dt, 0.16 * sign * gust * dt, 4.5)
    }
    // Wall fan on the right, blowing across the room at three speeds.
    if (r.fan > 0) splat(W - 1.5, H * 0.55, -0.75 * r.fan * dt, Math.sin(t * 0.05) * 0.1 * dt, 0, 3.4)

    if (pointer.moved) {
      const dx = pointer.x - pointer.px, dy = pointer.y - pointer.py
      const speed = Math.min(6, Math.hypot(dx, dy))
      if (speed > 0.01) splat(pointer.x, pointer.y, dx * 2.4, dy * 2.4, 0.08 * speed, 3)
      pointer.px = pointer.x; pointer.py = pointer.y; pointer.moved = false
    }

    // Buoyancy (y grows downward, so hot air gets a negative v), then gentle damping.
    for (let k = 0; k < size; k++) {
      v[k] -= 0.045 * dt * T[k]
      u[k] *= 0.99; v[k] *= 0.99
      T[k] *= 0.996
      if (T[k] > 1.4) T[k] = 1.4; else if (T[k] < -1.4) T[k] = -1.4
    }
    project()
    u0.set(u); v0.set(v)
    advect(1, u, u0, u0, v0, dt)
    advect(2, v, v0, u0, v0, dt)
    project()
    T0.set(T)
    advect(0, T, T0, u, v, dt)
  }

  // The thermometer is the room's energy balance (see useThermalRoom), advanced in real time.
  // The field shows local deviations; `base` shifts the whole room's colour with its temperature,
  // so a room that drifts warm tints red and one held cold by the AC tints blue.
  let last = performance.now()
  let base = 0
  function advanceRoom(seconds: number) {
    stepRoom(room.value, seconds)
    base = Math.max(-0.7, Math.min(0.7, (room.value.temp - 26) / 8))
  }

  function drawField() {
    const d = img.data
    let o = 0
    for (let j = 1; j <= H; j++) {
      for (let i = 1; i <= W; i++) {
        const k = T[IX(i, j)]! + base
        const c = k >= 0 ? hot : cold
        const a = Math.min(1, Math.abs(k)) * fieldAlpha
        d[o] = c[0]!; d[o + 1] = c[1]!; d[o + 2] = c[2]!; d[o + 3] = a * 255
        o += 4
      }
    }
    fctx!.putImageData(img, 0, 0)
  }

  function drawFlow() {
    const sx = pc.width / W, sy = pc.height / H
    // Fade old trails instead of clearing, so each particle leaves a short streak.
    pctx!.globalCompositeOperation = 'destination-out'
    pctx!.fillStyle = 'rgba(0,0,0,0.08)'
    pctx!.fillRect(0, 0, pc.width, pc.height)
    pctx!.globalCompositeOperation = 'source-over'
    pctx!.lineWidth = 1.1 * dpr
    pctx!.lineCap = 'round'
    for (const q of particles) {
      const i = Math.min(W, Math.max(1, q.x | 0)), j = Math.min(H, Math.max(1, q.y | 0))
      const vx = u[IX(i, j)], vy = v[IX(i, j)]
      const nx = q.x + vx * 0.85, ny = q.y + vy * 0.85
      const k = T[IX(i, j)]! + base
      const c = k >= 0 ? hot : cold
      const a = Math.min(0.85, 0.18 + Math.abs(k) * 0.6) * Math.min(1, Math.hypot(vx, vy) * 3 + 0.15)
      pctx!.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`
      pctx!.beginPath()
      pctx!.moveTo((q.x - 1) * sx, (q.y - 1) * sy)
      pctx!.lineTo((nx - 1) * sx, (ny - 1) * sy)
      pctx!.stroke()
      q.x = nx; q.y = ny; q.life -= 0.7
      if (q.life <= 0 || q.x < 1 || q.x > W || q.y < 1 || q.y > H) Object.assign(q, spawn())
    }
  }

  alloc()
  resizeFlow()
  readTheme()
  // Warm the room up before the first frame so the page never opens on an empty field.
  for (let k = 0; k < 260; k++) step()
  advanceRoom(0)
  drawField()

  // With reduced motion the room does not run, so a control change re-solves it once as a still.
  const stopWatch = reduced
    ? watch(
        () => [room.value.ac, room.value.setpoint, room.value.fan, room.value.heater, room.value.window],
        () => {
          // Jump to the new steady state: two hours of simulated time.
          advanceRoom(7200)
          for (let k = 0; k < 200; k++) step()
          drawField()
        },
      )
    : null

  // Re-read the palette when day / night flips.
  const themeObserver = new MutationObserver(readTheme)
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

  let resizeTimer = 0
  function onResize() {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      alloc(); resizeFlow()
      for (let k = 0; k < 60; k++) step()
      drawField()
    }, 150)
  }
  window.addEventListener('resize', onResize)

  // Formulas: each drifts on its own slow loop; the whole layer leans against the pointer.
  const items = Array.from(layer.children) as HTMLElement[]
  const tweens: gsap.core.Tween[] = []
  gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.4, ease: 'power2.out' })
  let xTo: ((v: number) => void) | null = null
  let yTo: ((v: number) => void) | null = null

  if (!reduced) {
    items.forEach((node, n) => {
      tweens.push(
        gsap.to(node, {
          x: gsap.utils.random(-28, 28),
          y: gsap.utils.random(-22, 22),
          rotation: `+=${gsap.utils.random(-3, 3)}`,
          duration: gsap.utils.random(9, 16),
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          delay: n * 0.15,
        }),
      )
    })
    xTo = gsap.quickTo(layer, 'x', { duration: 1.6, ease: 'power3.out' })
    yTo = gsap.quickTo(layer, 'y', { duration: 1.6, ease: 'power3.out' })
  }

  function onPointer(e: PointerEvent) {
    onMove(e)
    if (xTo && yTo) {
      xTo((e.clientX / window.innerWidth - 0.5) * -24)
      yTo((e.clientY / window.innerHeight - 0.5) * -16)
    }
  }

  let tick: (() => void) | null = null
  if (!reduced) {
    window.addEventListener('pointermove', onPointer, { passive: true })
    tick = () => {
      step()
      drawField()
      drawFlow()
      const now = performance.now()
      const real = Math.min(0.25, (now - last) / 1000)
      last = now
      advanceRoom(real * ROOM.speedup)
    }
    gsap.ticker.add(tick)
  }

  cleanup = () => {
    if (tick) gsap.ticker.remove(tick)
    tweens.forEach((tw) => tw.kill())
    gsap.killTweensOf([el, layer])
    themeObserver.disconnect()
    stopWatch?.()
    window.removeEventListener('pointermove', onPointer)
    window.removeEventListener('resize', onResize)
    window.clearTimeout(resizeTimer)
  }
})

onBeforeUnmount(() => cleanup?.())
</script>

<template>
  <div ref="root" class="thermal" aria-hidden="true">
    <div ref="formulaLayer" class="thermal__formulas">
      <span
        v-for="(f, i) in formulas"
        :key="i"
        class="thermal__formula"
        :style="{ left: `${f.x}%`, top: `${f.y}%`, fontSize: `${f.s}rem`, rotate: `${f.r}deg` }"
      >{{ f.t }}</span>
    </div>
    <canvas ref="fieldCanvas" class="thermal__field" />
    <canvas ref="flowCanvas" class="thermal__flow" />
  </div>
</template>

<style scoped>
.thermal {
  position: fixed;
  inset: 0;
  z-index: -1; /* behind the page's content, above the wall (the page root is the stacking context) */
  pointer-events: none;
  overflow: hidden;
  visibility: hidden; /* GSAP fades it in once the room has warmed up */
}
.thermal__field,
.thermal__flow {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
/* The temperature field is a coarse grid scaled up: blur turns cells into a soft gradient. */
.thermal__field {
  filter: blur(18px) saturate(1.1);
  opacity: 0.85;
}
.thermal__flow {
  opacity: var(--thermal-flow-opacity, 0.55);
  filter: blur(0.4px);
}
.thermal__formulas {
  position: absolute;
  inset: -4%;
}
/* Formulas sit far behind: low contrast and a light blur so they never compete with the text. */
.thermal__formula {
  position: absolute;
  white-space: nowrap;
  font-family: 'STIX Two Text', serif;
  font-style: italic;
  color: var(--color-ink);
  opacity: var(--thermal-formula-opacity, 0.13);
  filter: blur(1.4px);
  translate: -50% -50%;
  will-change: transform;
}
</style>
