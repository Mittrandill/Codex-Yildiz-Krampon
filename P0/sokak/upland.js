import * as T from 'three'
import { vec, show, geo, paint, rand, pi, sample } from './art.js'
import { frontage, recolor } from './architecture.js'
import { plaque } from './wayfinding.js'
import { lamp } from './lane.js'
import { joinery } from './trim.js'
import { houses, tree, mill, stalls, upperBlocked, vines, vineyard } from './quarter.js'
import { roads, roadDistance } from './roads.js'
import { ground, navigable } from './route.js'
import { lots, inside } from './plan.js'

const wood = '#794027',
  cedar = '#af6638',
  white = '#fff1d3',
  iron = '#284848'
const stone = ['#d8b088', '#b78c65', '#e8c799', '#d0a678', '#bb946f']
const brick = ['#af552c', '#cd673b', '#cf7b42', '#b96131']

function cottages(scene, art, plants, models, material, blockers, tiles) {
  const roofs = material.clone()
  roofs.onBeforeCompile = material.onBeforeCompile
  roofs.side = T.DoubleSide
  for (const [i, h] of houses.entries()) {
    const { x, s, yaw, trim, wall, model } = h
    const base = ground(x, s) + 0.118,
      top = model === 'ev' ? 3.05 : 6.1
    const f = frontage(scene, art, h, base)
    const { point, box, panel } = f
    const home = show(scene, recolor(models[model], wall, trim), material, true)
    home.rotation.y = yaw
    home.position.copy(point(0, 0, 0))
    const roof = show(scene, models.tiles, roofs, true)
    roof.position.copy(point(0, top, 0))
    roof.rotation.y = yaw
    blockers.push({ base: home.position, yaw, w: 3.96, d: 0.74, top: top + 1.43 })
    // Plinths carry the floor across the changing fall of the hillside.
    box('#b29676', 0, -1.067, -2.654, 7.49, 2.14, 5.32)
    panel(tiles.lime, 0, -0.786, 0.014, 7.421, 1.57, [3.2, 0.79])
    box(white, 0, -0.028, 0.054, 7.49, 0.09, 0.177)
    for (let j = 0; j < 2; j++)
      box(j ? '#bd9b72' : '#ddc49b', 0, -0.169 - j * 0.106, 0.294 + j * 0.314, 1.79 + j * 0.29, 0.34, 0.355)
    for (const d of [-1, 1]) {
      const u = 1.92 * d
      for (let a = 1.51; a < top; a += 3.05) {
        box(trim, u, a, -5.317, 1.544, 1.669, 0.077)
        box('#29515b', u, a, -5.39, 1.29, 1.428, 0.107)
        box(white, u, a, -5.462, 1.325, 0.073, 0.081)
        box(white, u, a, -5.462, 0.063, 1.414, 0.081)
        for (const j of [-1, 1]) box(trim, u + j * 0.994, a, -5.352, 0.39, 1.66, 0.123)
      }
      const p = point(d * 1.49, 0, 0.651)
      plants.planter(p.x, ground(p.x, -p.z), p.z, 1.02)
    }
    joinery(f, plants, top > 4 ? 'villa' : 'cottage', top, trim)
    const side = i % 2 ? 1 : -1
    for (let k = 0; k < 10; k++) {
      const p = point(side * (3.37 + 0.16 * Math.sin(k)), 0.42 + k * top * 0.089, 0.382)
      plants.tuft(p.x, p.y, p.z, 0.374, plants.greens, false, 6)
      if (k > 1)
        plants.tuft(p.x, p.y + 0.126, p.z, 0.286, i % 3 ? plants.pinks : ['#fff0cd', '#f08832'], true, 6)
    }
    box(wood, 0, 2.433, 0.531, 2.05, 0.094, 1.128, 0.121)
    for (let n = 0; n < 13; n++) box(brick[n % 4], (n - 6) * 0.16, 2.488, 0.537, 0.152, 0.108, 1.143, 0.121)
    if (i % 3 !== 1) {
      box(wall, -side * 2.33, top + 0.623, -2.65, 0.557, 1.72, 0.623)
      box(wood, -side * 2.33, top + 1.49, -2.65, 0.681, 0.124, 0.719)
      box(cedar, -side * 2.33, top + 1.62, -2.65, 0.566, 0.151, 0.6)
    }
  }
}
function square(scene, art, plants, blockers) {
  const { x, s } = tree,
    y = ground(x, s)
  const { add, pole } = art
  const r = rand(339)
  plants.pine(x, y - 0.11, -s, 11.95)
  blockers.push({ base: vec(x, y, -s + 0.64), yaw: 0, w: 0.594, d: 0.22, back: 1.36, top: 6 })
  for (let j = 0; j < 28; j++) {
    const a = (j * pi) / 14
    const u = x + Math.sin(a) * 1.34,
      z = -s + Math.cos(a) * 1.34
    add('block', sample(r, stone), u, y + 0.134, z, 0.319, 0.481, 0.417, 0, a)
    add('block', '#f3d6a1', u, y + 0.394, z, 0.337, 0.095, 0.505, 0, a)
    for (let k = 0; k < 2; k++)
      add(
        'block',
        k ? '#a95a2c' : '#b9703b',
        u + Math.sin(a) * (k - 0.5) * 0.18,
        y + 0.471,
        z + Math.cos(a) * (k - 0.5) * 0.18,
        0.303,
        0.071,
        0.156,
        0,
        a,
      )
    plants.tuft(x + 0.895 * Math.sin(a), y + 0.334, -s + 0.895 * Math.cos(a), 0.305, plants.greens, false, 6)
    if (j % 2)
      plants.tuft(x + 0.932 * Math.sin(a), y + 0.49, -s + 0.932 * Math.cos(a), 0.175, plants.pinks, true, 6)
    for (const rad of [2.74, 3.14]) {
      const tx = x + Math.sin(a) * rad,
        ts = s - Math.cos(a) * rad
      add('block', j % 2 ? '#b8693e' : '#327d7d', tx, ground(tx, ts) - 0.012, -ts, 0.333, 0.053, 0.158, 0, a)
    }
  }
  for (const [u, v] of [
    [-31.5, -9.45],
    [-24, -22.62],
    [-41.12, -30.73],
  ]) {
    const a = vec(u, ground(u, v) + 4.91, -v),
      b = vec(x, y + 5.83, -s)
    let prev = a
    for (let k = 1; k <= 24; k++) {
      const p = a.clone().lerp(b, k / 24)
      p.y -= 1.26 * Math.sin((k * pi) / 24)
      pole(iron, prev, p, 0.012)
      if (k % 2 === 1) {
        add('rod', iron, p.x, p.y - 0.059, p.z, 0.052, 0.133, 0.052)
        add('ball', k % 4 === 1 ? '#ffd46c' : white, p.x, p.y - 0.167, p.z, 0.138, 0.154, 0.138)
      }
      prev = p
    }
  }
}

function bazaar(scene, art, plants, blockers) {
  const rng = rand(155)
  for (const [id, stall] of stalls.entries()) {
    const { x, s, yaw, cloth } = stall
    const y = ground(x, s)
    const { box, piece, point, pole } = frontage(scene, art, stall, y)
    blockers.push({ base: point(0, 0, 0), yaw, w: 1.95, d: 1.21, back: 1.14, top: 3.08 })
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        const u = side * 1.674,
          b = end * 0.81
        box(wood, u, 1.154, b, 0.097, 3.022, 0.097)
        pole(cedar, [u, 1.962, b], [u - side * 0.48, 2.487, b], 0.036)
      }
      box(cedar, 0, 2.518, side * 0.83, 3.674, 0.125, 0.109)
    }
    for (let j = 0; j < 13; j++) {
      const u = (j - 6) * 0.296,
        col = j % 2 ? white : cloth
      for (const side of [-1, 1]) box(col, u, 2.71, side * 0.605, 0.3, 0.061, 1.326, 0.386 * side)
      box(col, u, 2.375, 1.215, 0.301, 0.192, 0.04)
      piece('ball', col, u, 2.29, 1.215, 0.298, 0.212, 0.046)
    }
    // A pale linen windbreak behind the seller, tied to the rear posts.
    box('#ffe3b4', 0, 1.42, -0.84, 3.29, 1.854, 0.038)
    for (const d of [-1, 1]) {
      box(cloth, 1.482 * d, 1.42, -0.805, 0.092, 1.854, 0.042)
      box(wood, 0, 1.42 + 0.91 * d, -0.861, 3.38, 0.066, 0.076)
    }
    box(cedar, 0, -0.031, -0.247, 3.39, 0.31, 1.16)
    box(wood, 0, 0.281, 0.625, 3.41, 1.02, 0.657)
    for (let i = 0; i < 5; i++)
      box(i % 2 ? '#b66c3c' : '#cb8147', 0, 0.119 + i * 0.141, 0.96, 3.406, 0.121, 0.058)
    box('#de9c56', 0, 0.794, 0.64, 3.538, 0.102, 0.878)
    const stock = [
      ['#e98019', '#ffd04c', '#eb8b0e', '#de6524'],
      ['#476133', '#342335', '#638133', '#29272a'],
      ['#c03622', '#638926', '#db542e', '#77425d'],
    ]
    for (let k = 0; k < 4; k++) {
      const u = (k - 1.5) * 0.775
      if (id === 3) {
        const pot = point(u, 0, 0.669)
        piece('pot', '#bc5e2e', u, 1.008, 0.66, 0.469, 0.367, 0.469)
        plants.tuft(pot.x, y + 1.196, pot.z, 0.38, plants.greens, false, 12)
        plants.tuft(pot.x, y + 1.32, pot.z, 0.301, k % 2 ? plants.pinks : ['#ffcf44', '#fff4be'], true, 11)
      } else {
        if (id === 1) {
          piece('pot', cedar, u, 0.957, 0.657, 0.636, 0.28, 0.628)
          piece('ring', iron, u, 1.047, 0.657, 0.655, 0.626, 0.652)
          piece('rod', stock[id][k], u, 1.087, 0.66, 0.594, 0.027, 0.594)
        } else {
          box(wood, u, 0.946, 0.644, 0.734, 0.16, 0.659, 0.18)
          for (const d of [-1, 1]) box(cedar, u + 0.348 * d, 1.045, 0.64, 0.044, 0.181, 0.68, 0.18)
          box('#ca8844', u, 0.984, 0.976, 0.738, 0.16, 0.041, 0.18)
        }
        for (let j = 0; j < 17; j++) {
          const a = j * 2.4,
            off = 0.068 * Math.sqrt(j)
          piece(
            'ball',
            stock[id][k],
            u + off * Math.cos(a),
            1.159 - 0.084 * off * Math.sin(a) - 0.004 * j + rng(-0.019, 0.023),
            0.64 + off * Math.sin(a),
            0.151,
            0.17,
            0.157,
          )
        }
      }
    }
    const accent = id % 2 ? cloth : '#1b655e'
    for (let j = 0; j < 8; j++)
      box(j % 2 ? white : accent, -1.375 + j * 0.043, 0.505, 1.028, 0.044, 0.568, 0.027)
    plaque(scene, stall.name, point(0, 2.394, 1.279), yaw, 1.63, 0.345, 0, cloth)
  }
}

function windmill(scene, art, tiles) {
  const { x, s } = mill
  const y = ground(x, s)
  const { box, piece, pole, point } = frontage(scene, art, { x, s, yaw: pi + 0.347 }, y)
  const stucco = tiles.lime.clone()
  stucco.repeat.set(5.5, 3.47)
  stucco.needsUpdate = true
  const tower = show(
    scene,
    new T.CylinderGeometry(2.13, 3.07, 10.08, 36),
    new T.MeshStandardMaterial({ map: stucco, bumpMap: stucco, bumpScale: 0.394, color: '#fff7de' }),
    true,
  )
  tower.position.copy(point(0, 4, 0))
  piece('tip', '#aa432b', 0, 10.288, 0, 5.16, 2.966, 5.16)
  piece('rod', wood, 0, 8.828, 0, 4.92, 0.29, 4.92)
  piece('rod', white, 0, 8.62, 0, 4.463, 0.23, 4.463)
  piece('ball', '#c5822a', 0, 11.83, 0, 0.378, 0.425, 0.378)
  for (let k = 0; k < 28; k++) {
    const a = (k * pi) / 14
    pole('#d67e4e', [Math.sin(a) * 2.54, 8.842, Math.cos(a) * 2.54], [0, 11.763, 0], 0.044)
  }
  box(white, 0, 1.274, 2.881, 1.748, 2.72, 0.284)
  for (let j = 0; j < 11; j++)
    box(j % 2 ? '#14626c' : '#236c6e', (j - 5) * 0.124, 1.169, 3.036, 0.123, 2.381, 0.095)
  for (const d of [-1, 1]) {
    box(iron, d * 0.479, 1.52, 3.097, 0.28, 0.049, 0.046)
    box(iron, d * 0.479, 0.453, 3.097, 0.28, 0.049, 0.046)
    box(white, d * 1.54, 4.65, 1.986, 0.727, 1.181, 0.291)
    box('#244048', d * 1.54, 4.65, 2.137, 0.496, 0.953, 0.069)
    box(wood, d * 1.54, 4.15, 2.193, 0.798, 0.115, 0.276)
  }
  piece('ball', '#e6ae51', 0.418, 1.04, 3.117, 0.123, 0.122, 0.084)
  plaque(scene, 'Yel Değirmeni', point(0, 2.943, 2.831), pi + 0.347, 1.973, 0.388)
  // Six canvas sails turn as a rigid assembly about the driven shaft.
  const rotor = new T.Group()
  const axle = new T.Group()
  // Even at the lowest point the tips clear both the door and the camera.
  rotor.scale.setScalar(0.838)
  axle.position.copy(point(0, 8.08, 3.51))
  axle.rotation.y = pi + 0.347
  scene.add(axle)
  axle.add(rotor)
  pole(wood, [0, 8.08, 1.91], [0, 8.08, 3.86], 0.243)
  piece('ball', '#bd7741', 0, 8.08, 3.83, 0.613, 0.613, 0.469)
  const pos = [],
    colors = []
  const tri = (a, b, c, col) => {
    pos.push(...a, ...b, ...c)
    for (let i = 0; i < 3; i++) colors.push(...paint(col).toArray())
  }
  for (let j = 0; j < 6; j++) {
    const a = (pi * j) / 3
    const at = (u, v, d = 0) => [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a), d]
    function tape(u, v, w, h, color, d) {
      tri(at(u, v, d), at(w, v, d), at(w, h, d), color)
      tri(at(u, v, d), at(w, h, d), at(u, h, d), color)
    }
    tape(-0.068, 0.1, 0.068, 6.49, wood, 0.079)
    tape(-0.017, 0.1, 0.062, 6.41, cedar, 0.081)
    tape(-0.094, 5.839, 1.86, 5.927, wood, 0)
    for (let k = 0; k < 8; k++) {
      const v = 1.113 + k * 0.587
      const a = k * 0.214 + 0.049,
        b = a + 0.214
      const color = k === 7 ? '#b75431' : k % 2 ? '#ffe2ad' : '#fff0d6'
      tri(at(0, v), at(a, v, 0.06), at(b, v + 0.59, 0.061), color)
      tri(at(0, v), at(b, v + 0.59, 0.061), at(0, v + 0.59), color)
    }
    const tip = at(0, 6.39)
    tri(tip, at(-5.51, 3.161), at(-5.51, 3.2), '#684931')
  }
  show(
    rotor,
    geo(pos, null, colors),
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    true,
  )
  return (t) => {
    rotor.rotation.z = 0.16 + t * 0.183 + 0.044 * Math.sin(t * 0.51)
  }
}

function gardens(art, plants) {
  const r = rand(2917)
  // The limestone coping is laid in the local slope of each individual bay.
  function wall(a, b, height) {
    const dx = b.x - a.x,
      ds = b.s - a.s,
      span = Math.hypot(dx, ds)
    const ya = ground(a.x, a.s),
      yb = ground(b.x, b.s),
      y = (ya + yb) / 2
    const tilt = Math.atan2(yb - ya, span),
      yaw = Math.atan2(ds, dx)
    const x = (a.x + b.x) / 2,
      z = -(a.s + b.s) / 2
    const len = Math.hypot(span, yb - ya)
    art.add(
      'block',
      sample(r, stone),
      x,
      y + height * 0.4,
      z,
      len + 0.056,
      height + 0.078,
      0.337,
      0,
      yaw,
      tilt,
    )
    art.add('block', '#ebd5ac', x, y + height * 0.89, z, len - 0.016, 0.117, 0.43, 0, yaw, tilt)
    if (r() < 0.35) plants.tuft(x, y + height, z, 0.244, plants.greens, false, 6)
  }
  for (const { name, points } of roads) {
    const bands = {
      asma: [
        [1, 15, 33],
        [-1, 53, 70],
        [1, 73, 85],
      ],
      saha: [
        [-1, 14, 38],
        [1, 27, 43],
        [1, 55, 69],
        [-1, 74, 85],
      ],
      zeytinlik: [
        [-1, 16, 33],
        [1, 34, 59],
        [-1, 58, 84],
      ],
      çınar: [
        [1, -12, 4],
        [-1, -7, 4],
      ],
      durak: [[-1, -15, 4]],
      sırt: [
        [1, -37, -24],
        [-1, -19, 3],
      ],
      bağlar: [[1, -42, -27]],
    }[name]
    if (!bands) continue
    for (const [side, start, end] of bands) {
      let prior
      for (let i = 1; i < points.length - 1; i++) {
        const p = points[i],
          a = points[i - 1],
          b = points[i + 1]
        if (p.s < start || p.s > end) continue
        const k = (side * (p.w + 0.753)) / Math.hypot(b.x - a.x, b.s - a.s)
        const x = p.x + (b.s - a.s) * k,
          s = p.s - (b.x - a.x) * k
        if (
          navigable(x, s, 0.38) ||
          roadDistance(x, s) < 0.355 ||
          lots.some((h) => Math.abs(h.x - x) < 4.25 && Math.abs(h.s - s) < 5.31)
        ) {
          prior = null
          continue
        }
        const next = { x, s }
        if (prior) wall(prior, next, 0.58)
        if (i % 3 === 0)
          plants.tuft(
            x,
            ground(x, s) + 0.524,
            -s,
            0.321,
            i % 2 ? plants.pinks : plants.greens,
            i % 2 === 1,
            7,
          )
        prior = next
      }
    }
  }
  for (let i = 0; i < 710; i++) {
    const x = r(-128, -13),
      s = r(-62, 3)
    if (
      inside(x, s, vineyard, 0.65) ||
      navigable(x, s, 1.53) ||
      roadDistance(x, s) < 1.62 ||
      upperBlocked(x, s, -1.1) ||
      houses.some((h) => Math.hypot(h.x - x, h.s - s) < 6.9) ||
      Math.hypot(x + 89, s + 51) < 9.2
    )
      continue
    const y = ground(x, s)
    if (i % 13 === 0) plants.pine(x, y - 0.241, -s, r(4.1, 7.5), i % 3 === 0)
    else if (i % 7 === 0) plants.cypress(x, y - 0.17, -s, r(4.33, 9.82), true)
    else if (i % 4 === 0)
      art.add(
        'stone',
        sample(r, stone),
        x,
        y - 0.31,
        -s,
        r(1, 3.5),
        r(1, 2.74),
        r(1.1, 2.95),
        0.12,
        r(0, pi),
        0.14,
        false,
      )
    else
      plants.tuft(x, y + 0.313, -s, r(0.46, 0.87), i % 8 === 1 ? plants.pinks : plants.greens, i % 8 === 1, 9)
  }
  // Low vines leave a sight line over the valley to the cupola of the mill.
  for (const row of vines) {
    let prev
    for (const { x, s } of row) {
      const y = ground(x, s)
      const p = vec(x, y + 1.113, -s)
      art.add('rod', wood, x, y + 0.579, -s, 0.074, 1.358, 0.074)
      if (prev) {
        art.pole('#855731', prev, p, 0.027)
        for (const t of [0.21, 0.51, 0.84]) {
          const q = p.clone().lerp(prev, t)
          plants.tuft(q.x, q.y, q.z, 0.49, plants.greens, false, 8)
          if (r() < 0.76) art.add('ball', '#713e55', q.x + 0.263, q.y - 0.21, q.z, 0.144, 0.25, 0.145)
        }
      }
      prev = p
    }
  }
  for (const [x, s] of [
    [-30.34, -14.75],
    [-34.19, -31.74],
    [-53.31, -25.42],
    [-77.7, -44.87],
    [-63.57, -2.96],
    [-33.2, 16],
    [-22.65, 32.13],
    [-62.34, 52.76],
  ]) {
    if (!navigable(x, s, 0.35)) lamp(art, x, ground(x, s), -s)
  }
}
export function upland(scene, art, plants, models, material, blockers, tiles) {
  cottages(scene, art, plants, models, material, blockers, tiles)
  square(scene, art, plants, blockers)
  bazaar(scene, art, plants, blockers)
  gardens(art, plants)
  return windmill(scene, art, tiles)
}
