// Door centres and the direction out of the house. Rotate the paving, the
// footprint and the camera blocker together when a front is moved.
export const houses = [
  [-20.12, -10.45, -77, 'ev', '#f7d7aa', '#256c6c'],
  [-31.52, -9.2, 79, 'konak', '#f9ebd2', '#357295'],
  [-23.71, -21.85, -104, 'konak', '#ffefd2', '#a4482c'],
  [-27.46, -34, -109, 'ev', '#f5c18c', '#286456'],
  [-41.62, -31.53, 96, 'ev', '#f8e8c8', '#245b79'],
  [-39.8, -50.4, 165, 'konak', '#ffebbe', '#923e36'],
  [-58.8, -53.77, 181, 'ev', '#feeacd', '#256779'],
  [-71.1, -33.4, 173, 'ev', '#f2b083', '#2e7061'],
  [-49.9, -15.84, 5, 'konak', '#fae6ca', '#81523e'],
  [-69.8, -10.6, 91, 'ev', '#edbf85', '#275a6f'],
  [-84.36, -18.2, -9, 'ev', '#ffecc1', '#935440'],
].map(([x, s, degrees, model, wall, trim], i) => {
  const yaw = (degrees * Math.PI) / 180,
    cos = Math.cos(yaw),
    sin = Math.sin(yaw)
  return {
    x,
    s,
    yaw,
    cos,
    sin,
    model,
    wall,
    trim,
    id: 'sirt' + (i + 1),
    point: (u, d) => [x + cos * u + sin * d, s + sin * u - cos * d],
  }
})
export const tree = { x: -34.65, s: -22.4, r: 2.02 }
export const mill = { x: -89, s: -51, r: 3.48 }
export const stalls = [
  [-65.43, -27.38, 156, '#b84931', 'Narenciye'],
  [-60.42, -28, 178, '#277b74', 'Zeytin'],
  [-55.56, -26.9, 191, '#d99137', 'Sebze'],
  [-55.62, -16.96, -11, '#994365', 'Çiçek'],
].map(([x, s, angle, cloth, name]) => ({ x, s, yaw: (angle * Math.PI) / 180, cloth, name }))
// The trellises start beyond the bend, leaving a headland at either end.
export const vineyard = [-101.2, -86.94, -19.5, 0.45]
export const vines = Array.from({ length: 5 }, (_, j) => {
  const row = []
  for (let k = [3, 2, 1, 0, 0][j]; k < 9; k++)
    row.push({ x: -99 + j * 2.44 - 0.61 * Math.sin(k * 0.38), s: -18.1 + k * 1.89 + j * 0.21 })
  return row
})
export const upperStops = [
  ['vines', -93.5, -7, 'Üzüm Bağı'],
  ['plane', -31, -22, 'Çınaraltı'],
  ['bazaar', -59, -22, 'Üretici Pazarı'],
  ['mill', -89, -46, 'Yel Değirmeni'],
  ['orchard', -95, -22, 'Bağ Yolu'],
  ['upper', -37, -44, 'Yukarı Mahalle'],
]
export function entranceDistance(x, s) {
  if (s > 0 || x > -13) return Infinity
  let best = Infinity
  for (const h of houses) {
    const dx = x - h.x,
      ds = s - h.s
    if (Math.abs(dx) > 10 || Math.abs(ds) > 10) continue
    const u = h.cos * dx + h.sin * ds,
      d = h.sin * dx - h.cos * ds
    best = Math.min(best, Math.max(Math.abs(u) - 0.92, 0.82 - d, d - 6.1))
  }
  return best
}
export function upperBlocked(x, s, m = 0) {
  for (const c of [tree, mill]) if ((x - c.x) ** 2 + (s - c.s) ** 2 < (c.r - m) ** 2) return true
  for (const h of houses) {
    const dx = x - h.x,
      ds = s - h.s
    if (Math.abs(dx) > 9 || Math.abs(ds) > 9) continue
    const u = h.cos * dx + h.sin * ds,
      d = h.sin * dx - h.cos * ds
    if (Math.abs(u) < 4.18 - m && d < (Math.abs(u) < 1 ? 0.78 : 1.56) - m && d > -5.74 + m) return true
  }
  for (const stall of stalls) {
    const dx = x - stall.x,
      ds = s - stall.s
    if (Math.abs(dx) > 4 || Math.abs(ds) > 4) continue
    const c = Math.cos(stall.yaw),
      t = Math.sin(stall.yaw)
    if (Math.abs(c * dx + t * ds) < 2.05 - m && Math.abs(t * dx - c * ds) < 1.39 - m) return true
  }
  return false
}
