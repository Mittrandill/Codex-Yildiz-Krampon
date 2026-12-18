import { center, step, navigable } from './route.js'
import { along, field, vine, climb, bazaar, orchard } from './roads.js'
import { ease } from './plan.js'
import { cycleRate } from './walk.js'

const routes = [
  [9, 32, 1.7, 1.1, '#ae5355'],
  [16, 37, -1.83, 1.34, '#3c7b81'],
  [40, 60, 2, 1.13, '#d1a438'],
  [45, 52, -5.1, 0.76, '#934564'],
  [61.5, 84, 1.8, 1.3, '#ca6342'],
  [75, 95, -1.66, 1.26, '#357a81'],
  [89, 98, 4.2, 0.53, '#cf9432'],
  // Cross-street paths use x as the travelling coordinate and s as the lane.
  [-58, -14, 10.04, 1.33, '#1f7a72', true],
  [-90, -46, 12.43, 0.89, '#a54347', true],
  [-56, -17, 48.22, 1.21, '#ba5229', true],
  [-46, -11, 50.53, 0.86, '#177078', true],
  [-61, -34, 51.28, 1.03, '#e39b3a', true],
  [-102, -63, 71.16, 1.15, '#c04a49', true],
  [-62, -15, 90.93, 0.95, '#564c76', true],
  [-110, -57, 89.3, 1.27, '#347568', true],
  [-73, -41, 92.23, 1.08, '#ad525c', true],
  [13, 80, 0.61, 1.01, '#86513e', false, field],
  [10, 73, -0.66, 1.24, '#d19a48', false, vine],
  [-18, 8, 0.3, 1.15, '#397e88', false, climb],
  [-74, -39, -0.75, 0.92, '#d3633f', true, bazaar],
  [-62, -42, 1.06, 1.28, '#607745', true, bazaar],
  [11, 68, -0.56, 1.03, '#cf8830', false, orchard],
]

const clearance = 0.76
const lane = (p, t) =>
  p.offset + (p.road ? along(p.road, t, p.across) : p.across === undefined ? center(t) : 0)
const point = (p, t, side) => (p.across ? { x: t, s: side } : { x: side, s: t })
export function createCrowd() {
  return routes.map(([from, to, offset, pace, localColor, across, road], i) => {
    const span = to - from,
      phase = (i * 7) % (2 * span)
    const dir = phase < span ? 1 : -1
    const t = from + Math.min(phase, 2 * span - phase)
    const variant = [3, 1, 4, 0, 5, 2, 0, 1, 4, 3, 0, 2, 4, 5, 0, 1, 3, 2, 3, 0, 4, 2][i]
    const scale = [1.03, 0.962, 1.064, 0.919, 1.08, 0.979][variant]
    const p = {
      from,
      to,
      offset,
      pace,
      localColor,
      across,
      road,
      dir,
      variant,
      scale,
      speed: pace,
      passing: 0,
      stride: 0,
      yaw: across ? (dir * Math.PI) / 2 : dir === 1 ? Math.PI : 0,
    }
    return Object.assign(p, point(p, t, lane(p, t)))
  })
}

// Project only the blocked part of a step onto the contact circle. Keep the
// tangent so the player can brush past without pushing anyone through a wall.
function slide(q, other, radius) {
  const x = q.x - other.x,
    s = q.s - other.s
  if (x * x + s * s >= radius * radius) return q
  const d = Math.hypot(x, s)
  return step(q.x, q.s, d ? x * (radius / d - 1) : radius, d ? s * (radius / d - 1) : 0)
}
function clear(q, other, radius) {
  return (q.x - other.x) ** 2 + (q.s - other.s) ** 2 >= radius * radius - 1e-7
}
export function walkAmong(p, dx, ds, crowd, player = null) {
  let q = step(p.x, p.s, dx, ds)
  if (player) q = slide(q, player, clearance)
  const radius = player ? 0.67 : clearance
  for (const other of crowd) if (other !== p) q = slide(q, other, radius)
  // In a tight corner, preserve the last valid position until a direction opens up.
  if ((player && !clear(q, player, clearance)) || crowd.some((o) => o !== p && !clear(q, o, radius)))
    return { x: p.x, s: p.s }
  return q
}

function canPass(p, t, offset) {
  const { x, s } = point(p, t, offset)
  if (!navigable(x, s, -0.1)) return false
  const q = step(x, s, 0, 0)
  return x === q.x && s === q.s
}

export function advanceCrowd(crowd, player, dt) {
  for (const p of crowd) {
    const along = p.across ? p.x : p.s,
      side = p.across ? p.s : p.x
    if (along >= p.to - 0.001) p.dir = -1
    if (along <= p.from + 0.001) p.dir = 1
    const next = Math.max(p.from, Math.min(p.to, along + p.dir * p.pace * dt))
    const lead = p.across ? player.x : player.s,
      cross = p.across ? player.s : player.x
    const distance = Math.abs(lead - along)
    const target = lane(p, next)
    let offset = 0
    if (distance > 3.8 || Math.abs(cross - target) > 1.55) p.passing = 0
    else {
      // Choose a side once, and keep it until we have passed the player.
      const gap = lane(p, lead) - cross
      if (!p.passing && Math.abs(gap) < 1.04) {
        const preferred = Math.sign(gap) || p.dir
        p.passing = canPass(p, lead, cross + preferred * 0.98) ? preferred : -preferred
      }
      if (p.passing) {
        const boost = Math.max(0, 0.98 - (target - cross) * p.passing)
        offset = p.passing * Math.min(1.14, boost) * ease(3.8, 0.94, distance)
      }
    }
    // On a crossing, the pedestrian who has farther to go yields first.
    if (!p.passing) {
      for (const other of crowd) {
        if (p === other) continue
        const ahead = ((p.across ? other.x : other.s) - along) * p.dir
        if (ahead <= 0 || ahead >= 1.55) continue
        const gap = target - (p.across ? other.s : other.x)
        if (Math.abs(gap) > 0.78 || Math.abs(gap) > ahead) continue
        const move = (Math.sign(gap) || p.dir) * (0.81 - Math.abs(gap)) * ease(1.55, 0.46, ahead)
        if (canPass(p, next, target + move)) offset = move
      }
    }
    const across = target - side + offset
    const limit = (p.pace * 0.62 + 1.52) * dt
    const shift = Math.max(
      -limit,
      Math.min(limit, across * (1 - Math.exp(-9 * dt)) + (target - lane(p, along))),
    )
    const goal = point(p, next, side + shift)
    const q = walkAmong(p, goal.x - p.x, goal.s - p.s, crowd, player)
    const dx = q.x - p.x,
      ds = q.s - p.s,
      len = Math.hypot(dx, ds)
    if (len > 0.0001) {
      const delta = Math.atan2(dx, -ds) - p.yaw
      p.yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-11 * dt))
    }
    p.speed += (len / dt - p.speed) * (1 - Math.exp(-18 * dt))
    p.stride += (len / p.scale) * cycleRate(p.speed / p.scale)
    p.x = q.x
    p.s = q.s
  }
}
