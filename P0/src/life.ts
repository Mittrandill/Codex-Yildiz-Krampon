import { diningRoom, dine, hasParcel, shareLunch } from './diner.ts'
import { atelier, atTailor } from './tailor.ts'
import { homes, isOpen, onLand, solids, venues } from './town.ts'
import { act, checkpoint, go, type Career, type Walk } from './career.ts'
import type { Match } from './match.ts'

export const gait = 4.52 // radians per metre of actual ground travel
// World coordinates are shared with the 3D scene. A point with no footprint
// can be walked over. Prop distances are measured from the nearest edge.
function prop(id: string, x: number, z: number, w: number, d: number, y: number) {
  return { id, x, z, w, d, y }
}
export type Prop = ReturnType<typeof prop>
export const room = [
  prop('bed', -4.42, -1.85, 1.83, 2.67, 0.76),
  prop('mirror', -1.95, -3.12, 1.28, 0.56, 2.05),
  prop('door', 0, -3.38, 1.36, 0.1, 1.55),
  prop('sink', 2.14, -2.99, 1.96, 0.82, 1.19),
  prop('oven', 4.42, -2.99, 2.62, 0.82, 1.16),
  prop('table', 2.55, 0.48, 2.15, 1.47, 1.05),
  prop('chair', 1.18, 0.48, 0.54, 0.55, 0.96),
  prop('chair', 3.92, 0.48, 0.54, 0.55, 0.96),
  prop('ball', -1.42, 0.54, 0, 0, 0.48),
  prop('', -5.3, 2.6, 0.82, 0.76, 0),
  prop('', 5.32, 2.63, 0.8, 0.82, 0),
]
export const town = [
  ...homes.map((h) => h.spot),
  ...venues.map((v) => v.spot),
  prop('home', 0, -4.15, 1.4, 0.32, 1.62),
  prop('asya', -2.7, -0.34, 0.57, 0.5, 1.87),
  prop('water', 2.8, 0.2, 2.05, 2.05, 1.74),
  prop('market', -7, -2.9, 3.05, 2.12, 2.47),
  prop('pitch', 8, -3.33, 2.5, 0.38, 2.63),
  prop('sell', -0.73, 3.56, 1.28, 1.11, 1.97),
  prop('pier', -3, 7.72, 0, 0, 0.72),
  prop('orange', -8.85, 2.32, 1.23, 1.23, 0),
  prop('orange', 7.9, 2.26, 1.23, 1.23, 0),
  prop('orange', 4.94, -3.21, 1.01, 1.13, 0),
  prop('bench', -5.58, 4.11, 2.04, 0.68, 0),
  prop('bench', 1.58, 4.11, 2.04, 0.68, 0),
]
export const obstacles = [...town, ...solids]
export const outside = (c: Career) => c.page === 'square'
const shops = {
  diner: { props: diningRoom, exit: 'exitDiner' },
  tailor: { props: atelier, exit: 'exitTailor' },
}
type Shop = keyof typeof shops
export const isShop = (id: string): id is Shop => Object.hasOwn(shops, id)
export const propsFor = (c: Career) => (isShop(c.page) ? shops[c.page].props : outside(c) ? town : room)

function shopDoor(c: Career, name: Shop) {
  const w = c.walk!
  const venue = venues.find((v) => v.id === name)!
  if (c.page === name) {
    c.page = 'square'
    Object.assign(w, { x: venue.spot.x, z: venue.spot.z + 0.8, yaw: 0 })
    return true
  }
  if (!outside(c) || !isOpen(venue, c.minute)) return false
  if (w.square) w.square.ball = null
  c.page = name
  Object.assign(w, { x: 0, z: 1.69, yaw: Math.PI })
  return true
}
const gate = town.find((p) => p.id === 'pitch')!

export function leavePitch(c: Career, match: Match) {
  if (c.page !== 'match' || match.phase === 'end') return false
  checkpoint(c, match)
  c.page = 'square'
  const w = enter(c)
  w.x = gate.x
  w.z = gate.z + 0.8
  w.yaw = 0
  return true
}
export const roaming = (c: Career) =>
  isShop(c.page) || ['window', 'morning', 'breakfast', 'home', 'evening', 'square'].includes(c.page)

export function enter(c: Career): Walk {
  c.oranges ??= 0
  c.juggleBest ??= 0
  const night = c.page === 'evening'
  // Saves made before walking was available may start in any scene.
  if (!c.walk || c.walk.day !== c.day || c.walk.night !== night) {
    const first = c.page === 'window'
    c.walk = {
      day: c.day,
      night,
      ate: night || outside(c) || c.page === 'home',
      filled: false,
      touched: !first,
      x: outside(c) ? 0 : night ? -1.42 : -2.8,
      z: outside(c) ? -2.52 : night ? -0.8 : 1.46,
      yaw: first ? 1.99 : 0.32,
    }
  }
  if (!outside(c) && !night && !isShop(c.page)) c.page = 'home'
  return c.walk
}
export const distance = (p: Prop, x: number, z: number) =>
  Math.hypot(Math.max(0, Math.abs(p.x - x) - p.w / 2), Math.max(0, Math.abs(p.z - z) - p.d / 2))

export function canStand(open: boolean | Shop, x: number, z: number, margin = 0.25) {
  if (open === true) {
    if (!onLand(x, z)) return false
  } else if (Math.abs(x) > 5.51 || Math.abs(z) > 3.19) return false
  return !(typeof open === 'string' ? shops[open].props : open ? obstacles : room).some(
    (p) =>
      p.w &&
      Math.abs(p.x - x) < p.w / 2 + margin &&
      Math.abs(p.z - z) < p.d / 2 + margin &&
      distance(p, x, z) < margin,
  )
}
export function move(c: Career, dx: number, dz: number) {
  const w = c.walk!
  const open = isShop(c.page) ? c.page : outside(c)
  const x = w.x,
    z = w.z
  const count = Math.ceil(Math.hypot(dx, dz) / 0.095)
  for (let i = 0; i < count; i++) {
    if (canStand(open, w.x + dx / count, w.z)) w.x += dx / count
    if (canStand(open, w.x, w.z + dz / count)) w.z += dz / count
  }
  return Math.hypot(w.x - x, w.z - z)
}
export function visible(c: Career, id: string) {
  if (!id || id === 'chair' || id === 'orange') return false
  if (id === 'table') return !c.walk!.ate && c.minute < 720
  if (id === 'ball') return !c.walk!.touched
  if (id === 'bed') return c.page === 'evening'
  if (id === 'door') return c.page !== 'evening'
  if (id === 'sink') return !c.walk!.filled
  if (id === 'asya') return c.passes < 3 || hasParcel(c)
  return true
}
export function nearby(c: Career) {
  if (!roaming(c)) return
  let best: Prop | undefined,
    range = Infinity
  const w = c.walk!
  for (const p of propsFor(c)) {
    if (!visible(c, p.id)) continue
    const d = distance(p, w.x, w.z)
    if (d < (p.w ? 0.98 : 1.12) && d < range) {
      best = p
      range = d
    }
  }
  return best
}
// Time passes during free play only. Entering a building or returning from
// a drill never bills an additional travel time or rewinds the clock.
export function elapse(c: Career, minutes: number) {
  // The 17.30 deadline only applies before kick-off. A suspended game holds the clock.
  if (!roaming(c) || c.page === 'evening' || c.fixture) return false
  go(c, c.page, Math.min(1051, c.minute + minutes))
  if (c.minute <= 1050) return false
  c.page = 'teams'
  return act(c, 'miss')
}

export function use(c: Career) {
  const target = nearby(c)
  if (!target) return false
  const w = c.walk!
  w.yaw = Math.atan2(target.x - w.x, target.z - w.z)
  if (isShop(c.page)) {
    if (target.id === shops[c.page].exit) return shopDoor(c, c.page)
    return c.page === 'diner' ? dine(c, target.id) : atTailor(c, target.id)
  }
  if (isShop(target.id)) return shopDoor(c, target.id)
  switch (target.id) {
    case 'ball':
      w.touched = true
      break
    case 'table':
      w.ate = true
      go(c, 'home', c.minute + 15)
      c.food = Math.min(100, c.food + 30)
      break
    case 'sink':
      w.filled = true
      c.water = Math.min(100, c.water + 25)
      break
    case 'oven':
      return act(c, 'cook')
    case 'mirror':
      break
    case 'door':
      c.page = 'square'
      w.x = 0
      w.z = -2.55
      w.yaw = 0
      break
    case 'home':
      if (w.square) w.square.ball = null
      c.page = 'home'
      w.x = 0
      w.z = -2.1
      w.yaw = 0
      break
    case 'bed':
      return act(c, 'sleep')
    case 'asya':
      if (hasParcel(c)) return shareLunch(c)
      if (w.square) w.square.ball = null
      c.page = 'street'
      break
    case 'water':
      return act(c, 'water')
    case 'market':
      return act(c, 'tomato')
    case 'sell':
      return act(c, 'sell')
    case 'pitch':
      return act(c, c.fixture ? 'resume' : 'wait')
    case 'pier':
      if (c.minute >= 1020) return false
      if (w.square) w.square.ball = null
      c.page = 'pier'
      break
    default:
      return false
  }
  return true
}
