import { houses, mill, stalls } from './quarter.js'
import { roadDistance } from './roads.js'
import { covered, ease, pierHeight, shore } from './plan.js'
// s is downhill in metres (-Z). The path opens out twice, at the fountain and by the quay.
export const center = (s) => 3.45 * Math.sin(0.082 * s) + 2.15 * Math.sin(0.143 * s) + 1.4 * ease(62, 85, s)
export const width = (s) => 3.47 + 4.9 * (ease(31, 44, s) - ease(58, 70, s)) + 3.9 * ease(79, 90, s)
// Broad eased grades keep the house gate, fountain and docks level. The two
// descents have different shoulders instead of meeting the square at a crease.
export const level = (s) => 1.13 + 5.36 * (1 - grade(56, 89, s, 0.23)) + 5.72 * (1 - grade(0, 40, s, 0.185))
export const fountain = { x: center(49) - 2.5, s: 49, r: 1.85 }
export const districts = [
  'Evimizin önü',
  'Begonvil Yokuşu',
  'Çeşme Meydanı',
  'İskele Yolu',
  'Yelburnu İskelesi',
]
export const zone = (s) => (s < 7 ? 0 : s < 36 ? 1 : s < 62 ? 2 : s < 87 ? 3 : 4)
export const quay = 100
export const terraces = [
  { s: 44.1, x: center(44.1) + 5.63, r: 1.66 },
  { s: 50.3, x: center(50.3) + 5.83, r: 1.64 },
  { s: 94.2, x: center(94.2) - 4.89, r: 1.62 },
]
export const cargo = [
  { s: 98.36, x: center(100) + 5.58, r: 1.26 },
  { s: 98.61, x: center(100) - 4.06, r: 1.19 },
]
export const fisher = { x: center(100) + 3.66, s: 99.18, r: 0.74 }
const objects = [fountain, ...terraces, ...cargo, fisher]
// Join a straight middle section to the two level landings with matching tangents.
function grade(a, b, t, e = 0.225) {
  const k = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return (k < e ? (k * k) / (2 * e) : k > 1 - e ? 1 - e - (1 - k) ** 2 / (2 * e) : k - e * 0.5) / (1 - e)
}
function openLand(x, s) {
  const tower = ease(5.2, 11.3, Math.hypot(x - mill.x, s - mill.s))
  const rows = ease(0, 5.6, Math.max(x + 84, -103 - x, -21 - s))
  let nearest = Infinity
  for (const h of houses) nearest = Math.min(nearest, Math.hypot(h.x - x, h.s - s))
  for (const h of stalls) nearest = Math.min(nearest, Math.hypot(h.x - x, h.s - s) + 3.8)
  return tower * rows * ease(7.62, 11.2, nearest)
}
function inland(x, s) {
  const knoll = grade(-59, -88, x, 0.31) * grade(-5, -46, s, 0.25)
  const orchard = grade(-83, -106, x) * grade(-4, -28, s)
  const saddle = grade(-17, -31, x) * grade(-56, -43, x)
  return (
    10.55 +
    3.67 * grade(5, -20, s, 0.25) +
    2.85 * grade(-25, -48, s, 0.22) +
    2.86 * knoll -
    0.7 * orchard +
    0.44 * saddle * grade(-31, -42, s)
  )
}
export function ground(x, s) {
  if (x > 16 && s > 95) return pierHeight(s)
  if (x >= -10) return level(s)
  const w = ease(-10, -24, x)
  let y
  if (s < 7) {
    y = inland(x, s)
    // Leave the walking surface and building pads untouched. Round unused
    // strips of high ground into banks. Plants and soil sample the same relief.
    if (s < -3 && x < -13) {
      const weight = ease(0.94, 3.92, roadDistance(x, s))
      if (weight > 0)
        y +=
          weight *
          openLand(x, s) *
          ease(-3, -7, s) *
          ease(-13, -20, x) *
          (1.29 + 0.75 * Math.cos(x * 0.17 + s * 0.29) + 0.43 * Math.sin(x * 0.45 - s * 0.15))
    }
  } else {
    // The football pitch is a level bench. Outside it the contours bend
    // around the gardens and head back to sea at a different distance on each street.
    const west = ease(-53, -69, x) * ease(-122, -105, x)
    const shoulder = Math.sin((x + 18) * 0.124) * 1.51
    const top = grade(
      12.1 + 1.32 * west + 0.47 * shoulder,
      40.6 - 4.98 * west + shoulder * (1 - west),
      s,
      0.18,
    )
    const base = grade(53.5 + 6.78 * west, 86.8 + 0.81 * shoulder, s, 0.16)
    y = 10.55 - 4.71 * top - 4.71 * base
    // Give each junction its own gentle crowns, fading out by the pitch and promenade.
    y +=
      (1 - west) *
      0.39 *
      Math.sin(0.161 * x + 0.084 * s) *
      Math.sin(0.172 * s - 1.27) ** 2 *
      ease(9, 22, s) *
      ease(87, 73, s)
  }
  const sand = 1.29 * ease(94, shore(x) + 1.6, s) * ease(-9, -14, x)
  return level(s) * (1 - w) + w * y - sand
}
export function navigable(x, s, margin = 0) {
  return (s >= 0 && s <= quay && Math.abs(x - center(s)) <= width(s) - 0.48 + margin) || covered(x, s, margin)
}
export function step(x, s, dx, ds) {
  if (Math.abs(dx) + Math.abs(ds) > 0.25) {
    const count = Math.ceil((Math.abs(dx) + Math.abs(ds)) / 0.25)
    let p = { x, s }
    for (let i = 0; i < count; i++) p = step(p.x, p.s, dx / count, ds / count)
    return p
  }
  if (navigable(x + dx, s + ds)) {
    x += dx
    s += ds
  } else if (Math.abs(x - center(s)) <= width(s) - 0.4799 && s >= 0 && s <= quay) {
    s = Math.max(0, Math.min(quay, s + ds))
    const cx = center(s),
      half = width(s) - 0.48
    x = Math.max(cx - half, Math.min(cx + half, x + dx))
  } else {
    // At the outside of a curve retain the tangential part of a step, so a
    // walker holding forward can slide along the verge instead of catching on it.
    const normal = {}
    const over = roadDistance(x + dx, s + ds, normal)
    const length = Math.hypot(normal.nx, normal.ns)
    const push = (over + 0.001) / Math.max(0.001, length)
    const u = x + dx - normal.nx * push,
      v = s + ds - normal.ns * push
    if (
      over > 0 &&
      over < 0.26 &&
      length > 0 &&
      roadDistance(x, s) <= 0.001 &&
      (u - x) * dx + (v - s) * ds > 0 &&
      navigable(u, v)
    ) {
      x = u
      s = v
    } else if (navigable(x + dx, s)) x += dx
    else if (navigable(x, s + ds)) s += ds
  }
  for (const o of objects) {
    const u = x - o.x,
      v = s - o.s,
      r = Math.hypot(u, v)
    if (r < o.r) {
      x = o.x + o.r * (r ? u / r : 1)
      s = o.s + o.r * (r ? v / r : 0)
    }
  }
  return { x, s }
}
