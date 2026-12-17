import { onLand } from './town.ts'
import { go, type Career, type Walk } from './career.ts'
import { canStand, distance, nearby, outside, obstacles, town, type Prop } from './life.ts'
import { dist, v, type V, HZ } from './match.ts'

type LooseBall = V & {
  vx: number
  vz: number
  state: 'feet' | 'kicked' | 'asya' | 'return' | 'loose'
  ticks: number
  spinX: number
  spinZ: number
}
type Orange = V & { tree: number; age: number }
export type Square = {
  ball: LooseBall | null
  picked: number[]
  drops: Orange[]
}
export type Event = 'kick' | 'stop' | 'tap' | 'back' | 'pass' | 'orange' | 'take' | 'bump'
export const trees = town.filter((p) => p.id === 'orange')
export const asya = town.find((p) => p.id === 'asya')!
const targets = [asya, ...trees]
const radius = 0.169
const drag = 2.15
const heading = (w: Walk) => v(Math.sin(w.yaw), Math.cos(w.yaw))

export function plaza(w: Walk): Square {
  return (w.square ??= { ball: null, picked: [], drops: [] })
}
function obstacle(x: number, z: number) {
  return obstacles.find((p) => p.w > 0 && distance(p, x, z) < radius)
}
const curb = (x: number, z: number) => !onLand(x,z)
export const freeAt = (x: number, z: number) => !curb(x, z) && !obstacle(x, z)

// Look down the passing lane. A small directional allowance helps eight-way input.
// The ball still has to physically reach the intended receiver or tree.
export function aim(w: Walk, ball: V) {
  const dir = heading(w)
  let range = 8
  for (const p of targets) {
    const x = p.x - ball.x,
      z = p.z - ball.z,
      d = Math.hypot(x, z)
    if (d > 0.01 && d < range && x * dir.x + z * dir.z > d * 0.957) {
      dir.x = x / d
      dir.z = z / d
      range = d
    }
  }
  return dir
}
function launch(b: LooseBall, to: V, speed: number, state: 'kicked' | 'return') {
  const m = Math.hypot(to.x, to.z) || 1
  b.state = state
  b.ticks = 0
  b.vx = (to.x / m) * speed
  b.vz = (to.z / m) * speed
}

export function playBall(c: Career) {
  if (!outside(c)) return false
  const w = c.walk!,
    s = plaza(w),
    b = s.ball
  if (!b) {
    for (const delta of [0, 0.7, -0.7, 1.57, -1.57, Math.PI]) {
      const x = w.x + 0.44 * Math.sin(w.yaw + delta),
        z = w.z + 0.44 * Math.cos(w.yaw + delta)
      if (!freeAt(x, z)) continue
      s.ball = { x, z, vx: 0, vz: 0, state: 'feet', ticks: 0, spinX: 0, spinZ: 0 }
      return 'ready'
    }
    return false
  }
  if (b.state !== 'feet' || dist(w, b) > 0.83) return false
  launch(b, aim(w, b), 6.1, 'kicked')
  return 'kick'
}

function shake(s: Square, p: Prop, b: LooseBall) {
  const tree = trees.indexOf(p)
  if (tree < 0 || s.picked.includes(tree)) return false
  const angle = Math.atan2(b.z - p.z, b.x - p.x)
  for (const angleDelta of [0.48, -0.48, 0, Math.PI / 2, -Math.PI / 2, Math.PI]) {
    const a = angle + angleDelta,
      x = p.x + 1.28 * Math.cos(a),
      z = p.z + 1.28 * Math.sin(a)
    if (!canStand(true, x, z) || z > 4.58) continue
    s.drops.push({ tree, x, z, age: 0 })
    s.picked.push(tree)
    return true
  }
  return false
}
function rotate(b: LooseBall, x: number, z: number) {
  b.spinX += (b.z - z) / radius
  b.spinZ -= (b.x - x) / radius
}

// One 60 Hz step. MatchClock supplies the same cadence used on the pitch.
export function advanceSquare(c: Career, emit: (event: Event) => void) {
  if (!outside(c)) return
  const w = c.walk!,
    s = plaza(w),
    b = s.ball
  for (let i = s.drops.length - 1; i >= 0; i--) {
    const d = s.drops[i]
    d.age = Math.min(1, d.age + 1 / HZ)
    if (d.age >= 0.7 && dist(d, w) < 0.76) {
      s.drops.splice(i, 1)
      c.oranges++
      emit('take')
    }
  }
  if (!b) return
  const x = b.x,
    z = b.z
  b.ticks = Math.min(b.ticks + 1, 120)
  if (b.state === 'feet') {
    const dir = heading(w)
    const dx = w.x + 0.44 * dir.x - x,
      dz = w.z + 0.44 * dir.z - z
    const k = Math.min(0.31, 0.155 / Math.max(0.001, Math.hypot(dx, dz)))
    if (freeAt(x + dx * k, z)) b.x += dx * k
    if (freeAt(b.x, z + dz * k)) b.z += dz * k
    rotate(b, x, z)
    if (dist(w, b) > 1.05) {
      b.state = 'loose'
      b.ticks = 0
    }
    return
  }
  if (b.state === 'asya') {
    if (b.ticks === 11) emit('tap')
    if (b.ticks >= 23) {
      const d = dist(w, b)
      launch(b, v(w.x - b.x, w.z - b.z), Math.sqrt(2 * drag * d + 8), 'return')
      emit('back')
    }
    return
  }
  const speed = Math.hypot(b.vx, b.vz)
  if (speed > 0) {
    // At maximum speed the substep remains shorter than the ball radius.
    const nx = x + b.vx / HZ,
      nz = z + b.vz / HZ
    const hit = obstacle(nx, nz)
    if (hit || curb(nx, nz)) {
      if (hit === asya && b.state === 'kicked') {
        b.state = 'asya'
        b.ticks = 0
        b.vx = b.vz = 0
        emit('tap')
        return
      }
      const fruit = hit && b.state === 'kicked' && speed >= 1.4 && shake(s, hit, b)
      if (!freeAt(nx, z)) b.vx *= -0.56
      if (!freeAt(x, nz)) b.vz *= -0.56
      if (freeAt(nx, z) && freeAt(x, nz)) {
        b.vx *= -0.56
        b.vz *= -0.56
      }
      b.state = 'loose'
      emit(fruit ? 'orange' : 'bump')
    } else {
      b.x = nx
      b.z = nz
      rotate(b, x, z)
    }
    const k = Math.max(0, 1 - drag / (HZ * speed))
    b.vx *= k
    b.vz *= k
  }
  if (dist(w, b) < 0.8 && (b.ticks >= 7 || b.state === 'return')) {
    const complete = b.state === 'return'
    b.state = 'feet'
    b.vx = b.vz = b.ticks = 0
    if (complete) c.passes = Math.min(3, c.passes + 1)
    emit(complete ? 'pass' : 'stop')
  } else if (speed === 0) b.state = 'loose'
}

export function canRest(c: Career) {
  return (
    outside(c) && c.minute + 30 <= 1050 && (c.energy < 100 || c.load > 0 || (c.oranges > 0 && c.food < 100))
  )
}
// Commit only after sitting for the entire interval. No partial reward on cancel.
export function finishRest(c: Career, bench: Prop) {
  if (!canRest(c) || bench.id !== 'bench' || nearby(c) !== bench) return false
  const snack = c.oranges > 0 && c.food < 100
  go(c, 'square', c.minute + 30)
  c.energy = Math.min(100, c.energy + 10)
  c.load = Math.max(0, c.load - 6)
  if (snack) {
    c.oranges--
    c.food = Math.min(100, c.food + 10)
  }
  return true
}
