import * as T from 'three'
import { center, level, width } from './route.js'
import { ease } from './plan.js'
import { geo, paint, pi, rand, sample, show } from './art.js'

// The seaward edge of each terrace lies beyond the front steps. Interpolate
// only in the gaps between plots, so each footprint has a level foundation.
export const cottages = [
  { x: 17.2, s: 8.7, y: 8.86 },
  { x: 16.3, s: 22, y: 6.81 },
  { x: 13.5, s: 33.2, y: 5.34 },
  { x: 14.1, s: 66.8, y: 2.87 },
]
const terraces = [
  ...cottages.slice(0, 3),
  { x: 14.65, s: 45, y: 5.96 },
  { x: 14.65, s: 55, y: 5.96 },
  cottages[3],
  { x: 8.3, s: 78, y: 1.18 },
  { x: 12.2, s: 89, y: 0.7 },
]
function shelf(s) {
  let current = terraces[0]
  for (const next of terraces.slice(1)) {
    if (s < next.s) {
      const t = ease(current.s + 4.45, next.s - 4.45, s)
      return { x: current.x + (next.x - current.x) * t, y: current.y + (next.y - current.y) * t }
    }
    current = next
  }
  return current
}
export function coastEdge(s) {
  const { x } = shelf(s)
  return x + 6.96 + 1.06 * Math.sin(s * 0.33) + 0.55 * Math.sin(s * 0.812) - 3.8 * ease(79, 90, s)
}
const rim = (s) => center(s) + width(s)
export function bankHeight(x, s) {
  const ledge = shelf(s)
  const inside = level(s) - 0.109
  const slope = ease(rim(s) + 1.69, Math.max(ledge.x - 5.56, rim(s) + 2.89), x)
  const sea = ease(ledge.x + 1.31, coastEdge(s), x)
  const roll = Math.sin(x * 1.71 + s * 0.7) * 0.51 + 0.294 * Math.cos(s * 2.29 - x)
  const y = inside * (1 - slope) + Math.min(inside, ledge.y) * slope + roll * slope * (1 - slope)
  return (
    y * (1 - sea) - 1.43 * sea + roll * sea * (1 - sea) * 2.2 - ease(87, 91, s) * 2.3 - ease(-9, -16, s) * 14
  )
}

export function bluff(scene, art, plants, models, material) {
  const r = rand(240),
    { add } = art
  const pos = [],
    uv = [],
    idx = [],
    colors = []
  const n = 39
  for (let row = 0; row <= 214; row++) {
    const s = row * 0.5 - 16
    const start = rim(s) + 0.84
    for (let j = 0; j <= n; j++) {
      const x = start + ((coastEdge(s) - start) * j) / n
      const y = bankHeight(x, s)
      const steep = Math.abs(bankHeight(x + 0.33, s) - bankHeight(x - 0.33, s))
      const color = paint(
        y < 0.61 ? '#cfaf80' : steep > 0.56 ? '#aa916e' : steep > 0.25 ? '#8d8a4f' : '#849341',
        r(0.83, 1.055),
      )
      const k = pos.length / 3
      pos.push(x, y, -s)
      colors.push(...color.toArray())
      uv.push(x / 6, (s - y * 0.6) / 6)
      if (j && row) idx.push(k - n - 2, k - n - 1, k, k, k - 1, k - n - 2)
    }
  }
  show(scene, geo(pos, idx, colors, uv), new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }))
  for (const { x, s, y } of cottages) {
    const home = show(scene, models.ev, material, true)
    home.position.set(x, y + 0.036, -s)
    home.rotation.y = pi / 2
    const tiles = show(scene, models.tiles, material)
    tiles.position.set(x, y + 3.086, -s)
    tiles.rotation.y = pi / 2
    for (const side of [-1, 1]) {
      plants.planter(x + 0.68, y, -s + side * 1.18)
      for (let i = 0; i < 5; i++) {
        const u = x + 1.05,
          v = s + side * (1.84 + i * 0.5)
        plants.tuft(u, y + 0.317, -v, 0.54, plants.greens, false, 8)
        plants.tuft(u, y + 0.66, -v, 0.305, plants.pinks, true, 6)
      }
    }
  }
  const rocks = ['#ac906d', '#93836e', '#d2b185', '#817764', '#b7a082']
  for (let i = 0; i < 174; i++) {
    const s = r(-7, 89),
      x = coastEdge(s) - r(0.32, 3.68)
    const y = bankHeight(x, s)
    add(
      'stone',
      sample(r, rocks),
      x,
      y - 0.41,
      -s,
      r(1.71, 3.84),
      r(1.83, 3.6),
      r(1.7, 4.8),
      r(-0.26, 0.28),
      r(),
      r(-0.51, 0.32),
      false,
    )
    if (i % 3 === 0 && y > 0.62) plants.tuft(x, y + 0.52, -s, 0.74, plants.greens, false, 9)
  }
  for (const s of [
    3.89, 4.56, 13.9, 15.1, 17.2, 26.85, 27.4, 28.2, 38.1, 39.41, 40.65, 49.28, 50.61, 59.6, 60.48, 61.64,
    71.53, 72.3, 74.4, 80.7,
  ]) {
    const x = shelf(s).x - r(0.32, 2.91)
    plants.cypress(x, bankHeight(x, s) - 0.36, -s, r(4.3, 7.74), true)
  }
  for (const [x, s] of [
    [16, 15],
    [13, 27],
    [12, 38.5],
    [11.4, 60.86],
    [8.11, 72.1],
    [6.53, 77.13],
    [9.47, 82.3],
  ]) {
    plants.pine(x, bankHeight(x, s) - 0.36, -s, r(4.16, 5.1))
  }
  for (let i = 0; i < 215; i++) {
    const s = r(2, 87),
      x = r(rim(s) + 0.87, shelf(s).x + 1.2)
    if (terraces.some((l) => Math.abs(l.s - s) < 4.04 && x > l.x - 5.92)) continue
    const y = bankHeight(x, s)
    plants.tuft(x, y + 0.27, -s, 0.73, plants.greens, false, 11)
    if (i % 4 === 0) plants.tuft(x, y + 0.615, -s, 0.467, plants.pinks, true, 7)
  }
}

// Rocks continue the lighthouse foundation past the last handrail.
export function cape({ add }, plants) {
  const r = rand(11)
  for (let i = 0; i < 82; i++) {
    const x = r(29.24, 42),
      s = r(146.87, 153.6)
    const height = Math.min(2.27, 2.93 - 0.135 * (x - 29) - 0.196 * (s - 147))
    const y = height - r(1.13, 1.45)
    add(
      'stone',
      sample(r, ['#74675e', '#a39275', '#d7b790', '#a79281']),
      x,
      y,
      -s,
      r(2.85, 4.56),
      3.11,
      r(2.22, 4.84),
      r(-0.16, 0.16),
      r(),
      r(-0.2, 0.2),
      false,
    )
    if (i % 3 === 0 && height > 1.04) plants.tuft(x, y + 1.49, -s, 0.638, plants.greens, false, 9)
  }
}
