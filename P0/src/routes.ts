import { canStand, distance, town, type Prop } from './life.ts'
import { homes, limits, type Point, type Pair, venues } from './town.ts'

export const stops = [
  ...venues.map((v) => ({ name: v.name, prop: v.spot })),
  ...homes.map((h) => ({ name: h.name, prop: h.spot })),
  ...Object.entries({
    home: ['Ev', 'Home'],
    pitch: ['Saha', 'Pitch'],
    market: ['Pazar', 'Market'],
    water: ['Çeşme', 'Fountain'],
    pier: ['İskele', 'Pier'],
    sell: ['Balıkçı', 'Fish stall'],
    asya: ['Asya', 'Asya'],
  }).map(([id, name]) => ({ name: name as Pair, prop: town.find((p) => p.id === id)! })),
]
const width = (limits.east - limits.west) * 2 + 1
const size = width * (1 + 2 * (8 - limits.north))
const point = (i: number) => ({
  x: limits.west + (i % width) / 2,
  z: limits.north + Math.floor(i / width) / 2,
})
let walkable: Uint8Array
const deltas = [1, -1, width, -width, 1 + width, 1 - width, width - 1, -width - 1]
const norm = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
function clear(a: Point, b: Point, margin = 0.29) {
  const steps = Math.ceil(norm(a, b) / 0.095)
  for (let j = 1; j <= steps; j++) {
    const x = a.x + ((b.x - a.x) * j) / steps
    if (
      !canStand(true, x, a.z + ((b.z - a.z) * (j - 1)) / steps, margin) ||
      !canStand(true, x, a.z + ((b.z - a.z) * j) / steps, margin)
    )
      return false
  }
  return true
}
// Flood once from the chosen entrance, reusing the field as the walker
// changes course. Diagonal moves may never cut through a building corner.
export function directions(goal: Prop) {
  if (!walkable)
    walkable = Uint8Array.from({ length: size }, (_, i) => {
      const { x, z } = point(i)
      return +canStand(true, x, z, 0.37)
    })
  const next = new Int32Array(size).fill(-1)
  const queue = new Int32Array(size)
  let tail = 0
  for (let i = 0; i < size; i++) {
    const { x, z } = point(i)
    if (walkable[i] && distance(goal, x, z) < 0.84) {
      next[i] = i
      queue[tail++] = i
    }
  }
  for (let head = 0; head < tail; head++) {
    const i = queue[head]
    for (const delta of deltas) {
      const n = i + delta
      if (!walkable[n] || next[n] !== -1) continue
      const dx = (n % width) - (i % width)
      if (Math.abs(dx) > 1 || !walkable[i + dx] || !walkable[n - dx]) continue
      next[n] = i
      queue[tail++] = n
    }
  }
  return (p: Point) => {
    const path: Point[] = [{ x: p.x, z: p.z }]
    if (distance(goal, p.x, p.z) < 0.96) return { path, metres: 0 }
    let at = -1,
      best = Infinity
    const u = Math.round((p.x - limits.west) * 2),
      v = Math.round((p.z - limits.north) * 2)
    for (let y = v - 2; y <= v + 2; y++)
      for (let x = u - 2; x <= u + 2; x++) {
        const i = y * width + x
        if (x < 0 || x >= width || !(next[i] >= 0)) continue
        const candidate = point(i),
          d = norm(p, candidate)
        if (d < best && clear(p, candidate, 0.25)) {
          at = i
          best = d
        }
      }
    if (at === -1) return { path, metres: Infinity }
    const steps = [point(at)]
    while (next[at] !== at) steps.push(point((at = next[at])))
    let metres = 0
    for (let j = 0; j < steps.length;) {
      const a = path[path.length - 1]
      let k = j
      while (k + 1 < steps.length && clear(a, steps[k + 1])) k++
      path.push(steps[k])
      metres += norm(a, steps[k])
      j = k + 1
    }
    return { path, metres }
  }
}
