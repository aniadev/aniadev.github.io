// Shared state of the About page's simulated room: the controls on both sides of the screen
// write it, ThermalBackdrop advances it every frame.
//
// The thermometer follows a lumped energy balance of the room air (one well-mixed zone):
//
//   C · dT/dt = Q̇_heater + Q̇_person + Q̇_fan + (UA + ṁ·cₚ) · (T_out − T) − Q̇_ac
//
//   C        heat capacity of the room: air (60 m³ · 1.2 kg/m³ · 1005 J/kg·K ≈ 72 kJ/K) plus the
//            furniture and inner wall surfaces that swing with it, about 3× that
//   UA       conductance of the envelope (walls, glazing, infiltration) to the outdoor air
//   ṁ·cₚ     ventilation through the open window (≈ 0.05 m³/s of outdoor air), zero when shut
//   Q̇_ac     an inverter AC with a PI thermostat: Q̇ = Kp·e + Kp/Tᵢ·∫e dt with e = T − T_set,
//            clamped to [0, capacity]. It only removes heat, and the integral term brings the room
//            to the setpoint exactly whenever the unit has capacity to spare (anti-windup keeps
//            the integral inside what the clamp can deliver)
//   Q̇_fan    a fan adds no cooling to the room; its motor adds a little heat
//
// Integrated with explicit Euler. dt / τ stays far below 1 (τ = C / (UA + ṁcₚ) ≈ 20-30 min of
// simulated time), so the step is stable. Time runs SPEEDUP× faster than the wall clock so a
// change shows on the thermometer within seconds.
export const ROOM = {
  outdoor: 30, // °C, a Hà Nội afternoon
  capacity: 2.2e5, // C, J/K
  envelope: 120, // UA, W/K
  ventilation: 60, // ṁ·cₚ with the window open, W/K
  heater: 1500, // W
  person: 100, // W, one person at a desk
  fanMotor: 20, // W per fan speed level
  acCapacity: 3500, // W of cooling, a 12 000 BTU/h unit
  acGain: 1500, // Kp, W/K
  acIntegral: 600, // Tᵢ, s: integral time of the thermostat
  speedup: 120, // simulated seconds per real second
} as const

export type ThermalRoom = {
  ac: boolean // air conditioner on the top right
  setpoint: number // AC setpoint in °C, 16-30
  fan: 0 | 1 | 2 | 3 // wall fan on the right, off and three speeds
  heater: boolean // heater by the floor on the left
  window: boolean // window on the left wall
  temp: number // room air temperature, °C (state of the energy balance)
  acLoad: number // 0-1: share of the AC's capacity in use right now
  acI: number // thermostat integral ∫(T − T_set) dt, K·s
}

// Heat flows into the room air at temperature T, in watts. Positive heats the room.
export function roomHeatFlows(r: ThermalRoom, T = r.temp) {
  const pi = ROOM.acGain * ((T - r.setpoint) + r.acI / ROOM.acIntegral)
  const qAc = r.ac ? Math.min(ROOM.acCapacity, Math.max(0, pi)) : 0
  const gains = (r.heater ? ROOM.heater : 0) + ROOM.person + ROOM.fanMotor * r.fan
  const exchange = (ROOM.envelope + (r.window ? ROOM.ventilation : 0)) * (ROOM.outdoor - T)
  return { qAc, gains, exchange, net: gains + exchange - qAc }
}

// Advance the room by `seconds` of simulated time.
export function stepRoom(r: ThermalRoom, seconds: number) {
  // Sub-step so a long frame (a background tab coming back) cannot overshoot the thermostat.
  const n = Math.max(1, Math.ceil(seconds / 20))
  const h = seconds / n
  for (let k = 0; k < n; k++) {
    const { net } = roomHeatFlows(r)
    if (r.ac) {
      // Integrate the error, then clamp so Kp/Tᵢ·∫e alone stays within [-Kp·e, capacity - Kp·e]:
      // the integral never asks for more cooling than the unit has, nor for heating.
      r.acI += (r.temp - r.setpoint) * h
      const e = r.temp - r.setpoint
      const lo = (-ROOM.acGain * e) * (ROOM.acIntegral / ROOM.acGain)
      const hi = (ROOM.acCapacity - ROOM.acGain * e) * (ROOM.acIntegral / ROOM.acGain)
      r.acI = Math.min(Math.max(r.acI, Math.min(lo, 0)), Math.max(hi, 0))
    } else {
      r.acI = 0
    }
    r.temp += (net / ROOM.capacity) * h
  }
  r.acLoad = roomHeatFlows(r).qAc / ROOM.acCapacity
}

// Initial state: start the page at the steady state of the default settings.
function settled(r: ThermalRoom) {
  for (let k = 0; k < 400; k++) stepRoom(r, 60)
  r.temp = Math.round(r.temp * 100) / 100
  return r
}

export function useThermalRoom() {
  return useState<ThermalRoom>('thermal-room', () =>
    settled({ ac: true, setpoint: 22, fan: 0, heater: false, window: false, temp: ROOM.outdoor, acLoad: 0, acI: 0 }),
  )
}
