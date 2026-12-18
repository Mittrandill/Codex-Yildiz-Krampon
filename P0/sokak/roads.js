// Survey points in metres [east, towards the sea, usable half-width].
// The same smoothed centre lines guide paving, walkers, kerbs and the paper map.
export const roads = []
const cells = new Map()
const key = (i, j) => i * 1024 + j
function register(a, b, dirt) {
  const dx = b.x - a.x,
    ds = b.s - a.s
  const reach = Math.max(a.w, b.w) + 4
  const span = { a, b, dx, ds, inverse: 1 / (dx * dx + ds * ds), dirt }
  for (
    let i = Math.floor((Math.min(a.x, b.x) - reach) / 8);
    i <= Math.floor((Math.max(a.x, b.x) + reach) / 8);
    i++
  )
    for (
      let j = Math.floor((Math.min(a.s, b.s) - reach) / 8);
      j <= Math.floor((Math.max(a.s, b.s) + reach) / 8);
      j++
    ) {
      const id = key(i, j)
      if (!cells.has(id)) cells.set(id, [])
      cells.get(id).push(span)
    }
}
function road(name, knots, dirt = false) {
  const points = []
  const curve = (a, b, c, d, t) =>
    b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (-a + 3 * b - 3 * c + d)))
  const add = ([x, s, w]) => {
    const p = { x, s, w }
    if (points.length) register(points.at(-1), p, dirt)
    points.push(p)
  }
  for (let i = 0; i < knots.length - 1; i++) {
    const a = knots[i - 1] ?? knots[i],
      b = knots[i],
      c = knots[i + 1],
      d = knots[i + 2] ?? c
    const count = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.45)
    for (let j = 0; j < count; j++) add(b.map((v, k) => curve(a[k], v, c[k], d[k], j / count)))
  }
  add(knots.at(-1))
  roads.push({ name, points, dirt })
  return points
}
road('okul', [
  [-111, 10.7, 2.6],
  [-88, 11.65, 2.6],
  [-73, 10.7, 2.8],
  [-61, 11.5, 3.4],
  [-46, 11, 3.18],
  [-30, 10.85, 3],
  [-20, 11.38, 2.7],
  [-10, 10.83, 2.7],
  [2, 11, 2.83],
])
road('çarşı', [
  [-111, 49.5, 2.45],
  [-86, 49.5, 3],
  [-64, 49.5, 3.4],
  [-51, 49.5, 3.07],
  [-39, 49.5, 3.21],
  [-29, 49.6, 3.2],
  [-21, 49.48, 3.02],
  [-7, 49.5, 3.07],
])
road('kordon', [
  [-126, 90.5, 2.6],
  [-112, 90.5, 2.84],
  [-64, 90.5, 2.84],
  [-29.4, 90.5, 2.84],
  [0, 90.5, 2.85],
])
export const vine = road('asma', [
  [-29.4, 10, 3],
  [-28.4, 16, 2.66],
  [-24.67, 24, 2.31],
  [-26, 29, 2.5],
  [-29.4, 36.6, 2.69],
  [-29.4, 41, 2.84],
  [-30, 50, 3.07],
  [-29.35, 55, 2.57],
  [-34.4, 64.5, 2.59],
  [-33.7, 69.3, 2.24],
  [-27.48, 77.5, 2.19],
  [-29.4, 90.5, 2.91],
])
export const field = road('saha', [
  [-61, 10, 2.84],
  [-59.3, 17, 2.45],
  [-60, 22, 2.32],
  [-65.6, 29.6, 2.68],
  [-65.2, 33.4, 2.45],
  [-61.8, 42.2, 2.91],
  [-61, 49.5, 3.1],
  [-58.7, 57.4, 2.46],
  [-59.3, 63.6, 2.69],
  [-63.85, 72, 2.92],
  [-62, 79, 2.34],
  [-60.1, 84, 2.32],
  [-61, 90.5, 2.8],
])
export const orchard = road('zeytinlik', [
  [-111, 10, 2.77],
  [-109.5, 21.2, 2.06],
  [-112, 32, 2.6],
  [-108.1, 44, 2.4],
  [-109.3, 54, 2.5],
  [-113.5, 65, 2.39],
  [-110.7, 76.5, 2.25],
  [-111, 90.5, 2.8],
])
road('çamlıtepe', [
  [-65.6, 29.6, 2.44],
  [-57, 30.22, 2.1],
  [-47, 27.4, 2.28],
  [-37, 28.53, 2.05],
  [-26, 29, 2.56],
])
road('geçit', [
  [-29, 35, 1.83],
  [-20.5, 34.9, 1.65],
  [-13.6, 35, 1.64],
])
road('ustalar', [
  [-112, 72, 2.41],
  [-94, 71.9, 2.61],
  [-75, 72.36, 2.76],
  [-64, 72, 2.81],
  [-49, 70.54, 2.33],
  [-40.6, 71.6, 2.2],
  [-32, 72, 2.21],
])
export const climb = road('çınar', [
  [-34, -22, 3.1],
  [-29, -18, 2.5],
  [-25, -11, 2.28],
  [-25.5, -5, 2.22],
  [-29.65, 3, 2.5],
  [-29.4, 11, 3.08],
])
export const bazaar = road('pazar', [
  [-83, -27, 2.31],
  [-72, -25.9, 2.45],
  [-62, -21.7, 3.09],
  [-54, -21.3, 3.23],
  [-45, -23.1, 2.16],
  [-34, -22, 3.3],
])
road('durak', [
  [-61.5, -22, 2.68],
  [-64, -14, 2.67],
  [-63.53, -7.5, 2.2],
  [-59.9, 3.4, 2.49],
  [-61, 11.5, 3.27],
])
road('taş evler', [
  [-34, -22, 3],
  [-35, -30, 2.36],
  [-32, -38.5, 2.22],
  [-38, -44.5, 2.41],
  [-49, -44.6, 2.53],
  [-56, -47.8, 2.3],
  [-62, -48, 2.18],
])
road(
  'bağlar',
  [
    [-51.8, -21.7, 2.02],
    [-51, -28, 1.63],
    [-50.5, -35, 1.82],
    [-47, -40.2, 1.84],
    [-47, -44.4, 2.22],
  ],
  true,
)
road(
  'değirmen',
  [
    [-62, -48, 2.19],
    [-70, -45, 2.3],
    [-77, -41.4, 2.28],
    [-83, -43, 2.74],
    [-89, -44, 3.42],
  ],
  true,
)
road(
  'sırt',
  [
    [-78, -41.5, 2.3],
    [-77.7, -36, 1.9],
    [-83, -27, 2.36],
    [-95, -21.8, 2.23],
    [-105, -11.4, 2.04],
    [-111, 1, 2.53],
    [-111, 10.8, 2.63],
  ],
  true,
)
road(
  'seyir',
  [
    [-89, -44, 3.34],
    [-96, -42.5, 2.82],
    [-102, -35, 2.07],
    [-99, -26, 1.92],
    [-95, -21.8, 2.39],
  ],
  true,
)
road(
  'bağ kapısı',
  [
    [-110.5, 4.2, 1.45],
    [-106, 1.09, 1.52],
    [-102, -3, 1.57],
    [-101, -9, 1.49],
    [-102.74, -14.25, 1.67],
  ],
  true,
)
export const courts = [
  { x: -34, s: -22, r: 7.63 },
  { x: -60, s: -22, r: 5.45 },
  { x: -88.65, s: -44.6, r: 5.3, dirt: true },
]
// Optional output lets the renderer sample a whole height field without allocating vectors.
export function roadDistance(x, s, out) {
  let best = Infinity,
    dirt = false,
    nx = 0,
    ns = 0
  const candidates = cells.get(key(Math.floor(x / 8), Math.floor(s / 8)))
  if (candidates)
    for (const { a, b, dx, ds, inverse, dirt: gravel } of candidates) {
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (s - a.s) * ds) * inverse))
      const u = x - a.x - t * dx,
        v = s - a.s - t * ds
      const d = Math.sqrt(u * u + v * v) - a.w - (b.w - a.w) * t
      if (d < best) {
        best = d
        dirt = gravel
        nx = u
        ns = v
      }
    }
  if (s < 0)
    for (const c of courts) {
      const u = x - c.x,
        v = s - c.s,
        d = Math.sqrt(u * u + v * v) - c.r
      if (d < best) {
        best = d
        dirt = !!c.dirt
        nx = u
        ns = v
      }
    }
  if (out) {
    out.dirt = dirt
    out.nx = nx
    out.ns = ns
  }
  return best
}
// A pedestrian follows one monotone street, retaining an offset to pass others.
export function along(points, t, across = false) {
  const axis = across ? 'x' : 's',
    other = across ? 's' : 'x'
  let lo = 0,
    hi = points.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (points[mid][axis] < t) lo = mid
    else hi = mid
  }
  const a = points[lo],
    b = points[hi]
  return a[other] + (b[other] - a[other]) * Math.max(0, Math.min(1, (t - a[axis]) / (b[axis] - a[axis])))
}
