import * as T from 'three'
import { texture } from './coast.js'
import { town } from './life.ts'
import { oldStreet } from './town.ts'
import { yard, cutaway } from './yard.js'

const white = '#fff3cf',
  ink = '#324147',
  clay = '#c05b39',
  wood = '#834530',
  pine = '#23595a'
const colors = ['#cf3057', '#eb4967', '#f0687b', '#a62251', '#eb547f']
const greens = ['#517031', '#7f9837', '#668332', '#345929', '#a0a53c']

function blooms(b, x, y, z, r, n) {
  const { leaf, rnd, range, pick } = b
  for (let i = 0; i < n; i++) {
    const a = i * 2.39,
      d = r * Math.sqrt(rnd())
    const px = x + Math.sin(a) * d,
      py = y + r * range(-0.62, 0.62),
      pz = z + Math.cos(a) * d * 0.7
    leaf(pick(greens), px, py, pz, r * 0.44, r * 0.33, r * 0.41, a, 0.5, a)
    if (i % 3) {
      for (let j = 0; j < 4; j++)
        leaf(
          pick(colors),
          px + range(-0.08, 0.08),
          py + range(-0.04, 0.12),
          pz + 0.053,
          r * 0.23,
          r * 0.2,
          r * 0.24,
          j,
          a,
          a,
        )
    }
  }
}
function pot(b, x, y, z, s = 1) {
  const { cylinder, leaf, rnd, pick } = b
  cylinder('#ac4b2c', x, y + 0.18 * s, z, 0.23 * s, 0.36 * s, true)
  cylinder('#e87c49', x, y + 0.345 * s, z, 0.251 * s, 0.066 * s)
  cylinder('#663627', x, y + 0.38 * s, z, 0.214 * s, 0.017 * s)
  for (let i = 0; i < 20; i++) {
    const a = i * 2.4
    leaf(
      pick(greens),
      x + 0.15 * s * Math.sin(a),
      y + s * (0.46 + 0.18 * rnd()),
      z + 0.15 * s * Math.cos(a),
      0.068 * s,
      0.23 * s,
      0.04 * s,
      0.93,
      a,
      i * 0.07,
    )
  }
  blooms(b, x, y + 0.72 * s, z, 0.21 * s, 12)
}

function windowFrame(b, x, y, z, paint, flowers) {
  const { board, box, stone } = b
  box('#633c31', x, y, z + 0.018, 1.12, 1.47, 0.094)
  box('#285163', x, y, z + 0.078, 0.95, 1.26, 0.05)
  for (const side of [-1, 1]) {
    const u = x + side * 0.76
    board(paint, u, y, z + 0.125, 0.41, 1.36, 0.071, 0, -side * 0.17)
    for (let j = 0; j < 9; j++)
      board(
        j % 3 ? paint : '#428482',
        u,
        y - 0.49 + j * 0.125,
        z + 0.169,
        0.322,
        0.107,
        0.058,
        -0.32,
        -side * 0.17,
      )
    for (const k of [-1, 1]) {
      board(paint, u + k * 0.184, y, z + 0.187 + 0.031 * side * k, 0.051, 1.36, 0.072)
      box(ink, u + side * 0.076, y + k * 0.48, z + 0.229, 0.215, 0.052, 0.028, 0, -side * 0.17)
    }
    box('#3d6d75', x + side * 0.228, y + 0.274, z + 0.106, 0.395, 0.57, 0.02)
    box('#ecbf84', x + side * 0.228, y - 0.304, z + 0.107, 0.39, 0.47, 0.02)
    for (let i = 0; i < 4; i++)
      box(
        i % 2 ? '#e5b571' : '#ffe5a6',
        x + side * (0.294 + 0.037 * i),
        y + 0.104,
        z + 0.119,
        0.046,
        1.002,
        0.03,
        0,
        0,
        -side * 0.104,
      )
    board('#f1bd7a', x + side * 0.468, y, z + 0.142, 0.068, 1.28, 0.048)
  }
  board('#ffdba2', x, y, z + 0.14, 0.051, 1.25, 0.061)
  for (const h of [-0.62, 0.09, 0.62]) board('#f8cd8d', x, y + h, z + 0.144, 0.94, 0.056, 0.042)
  stone('#e4c4a1', x, y - 0.746, z + 0.119, 1.32, 0.115, 0.36)
  stone(white, x, y + 0.761, z + 0.086, 1.26, 0.11, 0.22)
  if (flowers) {
    board('#b25733', x, y - 0.65, z + 0.243, 1.03, 0.21, 0.254)
    board('#ea9464', x, y - 0.56, z + 0.264, 1.12, 0.06, 0.289)
    for (let i = -2; i <= 2; i++) blooms(b, x + i * 0.21, y - 0.461, z + 0.308, 0.133, 10)
  }
}

// Buildings face the waterfront. The outside face of the home shares the
// door mesh, height and threshold used by the room on the other side.
function house(b, x, z, w, levels, paint, wall, sameDoor) {
  const { box, board, tiles, stone, cylinder, pole, pick } = b
  const h = levels * 2.77 + 0.19,
    depth = 4.3
  stone(wall, x, h / 2, z - depth / 2, w, h, depth)
  stone('#ba9679', x, 0.21, z + 0.036, w, 0.42, 0.143)
  for (let i = 0; i < Math.floor(w / 0.5); i++) {
    const L = w / Math.floor(w / 0.5)
    stone(
      pick(['#e1c2a2', '#d4b090', '#cba481']),
      x - w / 2 + L * (i + 0.5),
      0.214,
      z + 0.08,
      L - 0.014,
      0.33,
      0.112,
    )
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < Math.floor(h / 0.37); i++)
      stone(
        i % 2 ? '#f1d7af' : '#eed0a4',
        x + s * (w * 0.5 - 0.095),
        i * 0.371 + 0.185,
        z + 0.046,
        i % 2 ? 0.26 : 0.385,
        0.357,
        0.154,
      )
  }
  if (sameDoor) {
    const a = sameDoor(b.root)
    a.door(x, z + 0.022)
    a.finish()
    board('#216060', x, 2.56, z + 0.068, 1.14, 0.19, 0.125)
    for (let j = -2; j <= 2; j++) box(white, x + 0.203 * j, 2.56, z + 0.138, 0.083, 0.083, 0.028, 0, 0, 0.785)
    for (const s of [-1, 1]) pot(b, x + 1.064 * s, 0, z + 0.355, 0.89)
  } else {
    board('#472c22', x, 1.206, z + 0.012, 1.382, 2.412, 0.156)
    for (let i = 0; i < 7; i++) board(paint, x + (i - 3) * 0.165, 1.12, z + 0.11, 0.162, 2.222, 0.104)
    for (const y of [0.26, 1.2, 2.097]) board('#da9958', x, y, z + 0.166, 1.144, 0.077, 0.06)
    box('#344e4f', x, 1.67, z + 0.164, 0.96, 0.694, 0.031)
    for (let k = -1; k <= 1; k++) board('#efbf80', x + k * 0.235, 1.67, z + 0.182, 0.031, 0.75, 0.028)
    stone('#e8c8a9', x, 0.084, z + 0.225, 1.53, 0.168, 0.56)
  }
  // Blackened iron brackets and warm brass porch lanterns.
  for (const s of [-1, 1]) {
    const u = x + s * 0.912
    board(wood, u, 2.133, z + 0.086, 0.107, 0.296, 0.081)
    pole(ink, [u, 2.242, z + 0.104], [u, 2.242, z + 0.374], 0.026)
    pole(ink, [u, 2.242, z + 0.346], [u, 2.127, z + 0.346], 0.021)
    cylinder(ink, u, 2.104, z + 0.346, 0.122, 0.053)
    cylinder('#ffcf69', u, 1.951, z + 0.346, 0.093, 0.269)
    for (const t of [-1, 1])
      pole(ink, [u + t * 0.069, 1.817, z + 0.408], [u + t * 0.069, 2.107, z + 0.408], 0.013)
    cylinder(ink, u, 1.823, z + 0.346, 0.111, 0.039)
  }
  for (const s of [-1, 1]) {
    windowFrame(b, x + s * w * 0.302, 1.42, z, paint, true)
    if (levels > 1) windowFrame(b, x + s * w * 0.303, 4.22, z, paint, false)
  }
  if (levels > 1) {
    stone('#c6a486', x, 2.793, z + 0.11, w + 0.15, 0.12, 0.342)
    board('#263f49', x, 3.962, z + 0.069, 1.4, 2.06, 0.109)
    for (const s of [-1, 0, 1]) board(paint, x + s * 0.664, 3.96, z + 0.135, 0.105, 2.06, 0.086)
    stone('#fbe4bf', x, 2.946, z + 0.361, 2.4, 0.17, 0.99)
    for (let i = -7; i <= 7; i++)
      pole(ink, [x + i * 0.15, 3, z + 0.794], [x + i * 0.15, 3.84, z + 0.794], 0.02)
    for (const y of [3.13, 3.74, 3.84]) pole(ink, [x - 1.13, y, z + 0.794], [x + 1.13, y, z + 0.794], 0.029)
    for (const s of [-1, 1]) {
      pole(ink, [x + s * 1.06, 3.84, z + 0.794], [x + s * 1.06, 3.84, z], 0.04)
      pot(b, x + s * 0.685, 3.03, z + 0.49, 0.9)
    }
  }
  const eave = z + 0.445
  board(wood, x, h - 0.02, z - depth / 2, w + 0.44, 0.138, depth + 0.68)
  board('#d39256', x, h + 0.062, eave - 0.088, w + 0.55, 0.13, 0.18)
  for (let u = -w * 0.49; u < w * 0.5; u += 0.433)
    board('#94522f', x + u, h - 0.144, z + 0.145, 0.115, 0.153, 0.517)
  // Rows on the pitched roof are shaded in the texture, with real eave tiles,
  // ridge caps and rain channels for a readable silhouette from the square.
  const run = depth * 0.5 + 0.445,
    rise = 1.097,
    slope = Math.atan2(rise, run)
  for (const s of [-1, 1]) {
    tiles(
      '#fff4ec',
      x,
      h + rise * 0.5 + 0.077,
      z - depth * 0.5 + s * run * 0.5,
      w + 0.63,
      0.131,
      Math.hypot(run, rise),
      s * slope,
    )
  }
  for (let u = -w * 0.5 - 0.194; u < w * 0.5 + 0.262; u += 0.24) {
    const y = h + 0.154
    const tile = pick(['#d56438', '#c65432', '#db7441'])
    pole(tile, [x + u, y, eave + 0.01], [x + u, y + 0.107, eave - 0.269], 0.088)
    pole('#813525', [x + u, y - 0.011, eave + 0.027], [x + u, y - 0.007, eave + 0.013], 0.054)
  }
  pole(
    clay,
    [x - w * 0.5 - 0.31, h + rise + 0.14, z - depth * 0.5],
    [x + w * 0.5 + 0.31, h + rise + 0.14, z - depth * 0.5],
    0.143,
  )
  stone('#edc499', x + 0.33 * w, h + 1.01, z - 1.86, 0.48, 1.33, 0.47)
  board(wood, x + 0.33 * w, h + 1.71, z - 1.86, 0.53, 0.153, 0.54)
  for (const a of [-0.145, 0.145]) cylinder(clay, x + 0.33 * w + a, h + 1.87, z - 1.86, 0.106, 0.28)
  for (const s of [-1, 1]) {
    const u = x + s * (w * 0.5 - 0.11)
    const len = s < 0 ? 2.27 : 1.49
    pole(wood, [u, 0, z + 0.183], [u - s * 0.145, h - 0.34, z + 0.25], 0.046, true)
    for (let j = 0; j < 11; j++) {
      const t = j / 10
      blooms(
        b,
        u - s * (0.25 + 0.28 * Math.sin(j * 0.61)),
        h - 0.134 - len * t,
        z + 0.306,
        0.335 - 0.135 * t,
        12,
      )
      if (j < 7) blooms(b, u - s * 0.235 * j, h - 0.21 + Math.sin(j) * 0.102, z + 0.408, 0.29 - j * 0.011, 10)
    }
  }
}

function stall(b, p, fish) {
  const { x, z, w, d } = p
  const { board, box, oval, pick, leaf, cylinder, pole } = b
  const front = z - d * 0.5 + (fish ? 0.266 : 1.71)
  const trim = fish ? pine : clay
  for (const s of [-1, 1]) {
    for (const t of [-1, 1])
      board(wood, x + s * (w * 0.5 - 0.095), 0.378, front + t * 0.214, 0.105, 0.78, 0.102)
    if (!fish) {
      board(wood, x + s * (w * 0.5 - 0.091), 1.19, front - 0.25, 0.085, 2.38, 0.091)
      pole(wood, [x + s * 1.411, 1.711, front - 0.25], [x + s * 1.411, 2.67, z - 0.91], 0.035)
    }
  }
  for (let i = 0; i < 6; i++)
    board(i % 2 ? '#c9844b' : '#d99a59', x, 0.786, front - 0.275 + i * 0.11, w, 0.09, 0.107)
  for (let i = 0; i < Math.floor(w / 0.164); i++) {
    const l = w / Math.floor(w / 0.164)
    board(
      i % 3 ? '#aa6038' : '#b6753f',
      x - w * 0.5 + l * (i + 0.5),
      0.441,
      front + (fish ? -0.28 : 0.28),
      l - 0.006,
      0.63,
      0.052,
    )
  }
  for (const y of [0.183, 0.701]) board(trim, x, y, front + (fish ? -0.319 : 0.319), w, 0.081, 0.048)
  if (fish) {
    box('#60a6ad', x, 0.84, front, w - 0.097, 0.08, 0.488)
    for (let j = 0; j < 5; j++) {
      const u = x + (j - 2) * 0.214
      oval(j % 2 ? '#a9ccd6' : '#cee2dc', u, 0.93, front - 0.053, 0.066, 0.052, 0.159, 0, -0.23)
      leaf('#447481', u - 0.05, 0.94, front + 0.124, 0.08, 0.022, 0.07)
      oval(ink, u + 0.052, 0.962, front - 0.155, 0.013, 0.013, 0.013)
    }
    for (let i = 0; i < 2; i++)
      cylinder(i ? white : '#346773', x, 0.4 + i * 0.233, front - 0.34, 0.064, 0.101)
    return
  }
  for (let j = -1; j <= 1; j++) {
    const u = x + j * 0.91
    for (const t of [-1, 1]) {
      board('#ecb36a', u, 0.924, front + t * 0.276, 0.865, 0.181, 0.045)
      board('#c48340', u + t * 0.408, 0.927, front, 0.053, 0.19, 0.53)
    }
    for (let i = 0; i < 15; i++) {
      const X = u + ((i % 5) - 2) * 0.152 + b.range(-0.018, 0.018),
        Z = front + (Math.floor(i / 5) - 1) * 0.159 + b.range(-0.021, 0.021)
      const color = j === 0 ? pick(['#e8351c', '#cf3417', '#f54322']) : j === 1 ? '#98ad3d' : '#f9a326'
      const h = b.range(0.978, 1.038)
      oval(color, X, h, Z, 0.09, 0.078, 0.09)
      leaf('#507234', X, h + 0.079, Z, 0.042, 0.023, 0.039)
    }
  }
  for (let i = 0; i < 15; i++) {
    const u = x + (0.5 + i - 7.5) * 0.224
    const col = i % 2 ? '#fff2d2' : '#b9392b'
    box(col, u, 2.54, z - 0.28, 0.225, 0.048, 1.51, 0.26)
    box(col, u, 2.247, z + 0.456, 0.223, 0.192, 0.04)
    oval(col, u, 2.154, z + 0.456, 0.112, 0.072, 0.024)
  }
  board(wood, x, 2.295, z + 0.414, 3.45, 0.096, 0.073)
  pot(b, x - 1.242, 0, z - 0.21, 1.16)
}

function field(b, p) {
  const { box, grass, board, root, pole, stone } = b
  const { x, z } = p
  const middle = -11.1
  grass('#fffdf8', x, -0.096, middle, 9.4, 0.151, 13.2)
  for (const t of [-1, 1]) {
    box(white, x + t * 4.19, 0.004, middle, 0.066, 0.014, 11.6)
    box(white, x, 0.004, middle + t * 5.8, 8.42, 0.014, 0.068)
    box(white, x, 0.004, middle + t * 3.961, 4.22, 0.014, 0.064)
    for (const s of [-1, 1]) box(white, x + s * 2.095, 0.004, middle + t * 4.87, 0.062, 0.014, 1.83)
  }
  box(white, x, 0.003, middle, 8.392, 0.016, 0.07)
  for (let i = 0; i < 40; i++) {
    const a = (i * Math.PI) / 20
    box(white, x + Math.sin(a) * 1.37, 0.003, middle + Math.cos(a) * 1.37, 0.227, 0.014, 0.078, 0, a)
  }
  for (let i = -1; i <= 1; i += 2) {
    const u = x + i * 1.349
    stone('#d6b591', u, 1.236, z, 0.27, 2.472, 0.303)
    stone('#ffe1b9', u, 2.475, z, 0.391, 0.107, 0.409)
    stone('#e1b082', u, 0.196, z, 0.353, 0.392, 0.397)
    board(pine, u, 1.54, z + 0.15, 0.14, 1.59, 0.071)
    const v = x + i * 1.61
    pole(white, [v, 0, -16.74], [v, 1.79, -16.74], 0.055)
    for (let j = 1; j <= 8; j++) pole(white, [v, 0.19 * j, -16.74], [v - i * 1.61, 0.19 * j, -16.74], 0.012)
    for (let j = 0; j < 8; j++)
      pole(white, [x + i * 0.2 * j, 0, -16.74], [x + i * 0.2 * j, 1.78, -16.74], 0.012)
  }
  pole(white, [x - 1.61, 1.79, -16.74], [x + 1.61, 1.79, -16.74], 0.055)
  board(wood, x, 2.196, z, 2.95, 0.647, 0.195)
  const sign = texture(768, 144, (c, w, h) => {
    c.fillStyle = pine
    c.fillRect(0, 0, w, h)
    c.lineWidth = 6
    c.strokeStyle = '#f2bb69'
    c.strokeRect(6, 6, w - 12, h - 12)
    c.fillStyle = white
    c.font = '900 93px "Nunito Sans", sans-serif'
    c.textAlign = 'center'
    c.fillText('S A H A', 365, 107)
    c.beginPath()
    c.moveTo(620, 102)
    c.lineTo(620, 38)
    c.moveTo(588, 68)
    c.lineTo(620, 37)
    c.lineTo(652, 68)
    c.stroke()
  })
  const panel = new T.Mesh(new T.PlaneGeometry(2.825, 0.56), new T.MeshStandardMaterial({ map: sign }))
  panel.position.set(x, 2.201, z + 0.135)
  panel.rotation.x = -0.21
  root.add(panel)
  for (let i = 0; i < 7; i++)
    stone(i % 2 ? '#c5a786' : '#ebcb95', x, 0.014, z - 0.29 - i * 0.31, 2.319, 0.036, 0.285)
  // A run of pennants leads to the pitch, above head height.
  const origin = x - 3.2,
    delta = 0.416
  for (const u of [origin, origin + 16 * delta]) {
    pole(wood, [u, 0, z - 0.53], [u, 4.12, z - 0.53], 0.049)
    b.oval('#e29446', u, 4.11, z - 0.53, 0.085, 0.093, 0.085)
  }
  const y = (i) => 3.99 - Math.sin((i * Math.PI) / 16) * 0.68
  for (let j = 0; j < 16; j++) {
    const a = origin + delta * j
    pole(ink, [a, y(j), z - 0.53], [a + delta, y(j + 1), z - 0.53], 0.012)
    const geom = new T.BufferGeometry()
    geom.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [a + 0.046, y(j), z - 0.53, a + 0.209, y(j + 0.5) - 0.39, z - 0.436, a + 0.368, y(j + 1), z - 0.53],
        3,
      ),
    )
    geom.setIndex([0, 1, 2])
    geom.computeVertexNormals()
    b.put(geom, b.mats.plain, [clay, white, pine, '#efb145'][j % 4], 0, 0, 0, 1, 1, 1)
  }
}

export function street(root, mats, workshop) {
  const b = yard(root, mats)
  field(
    b,
    town.find((p) => p.id === 'pitch'),
  )
  b.finish(false)
  const palette = [
    ['#308883', '#fff7df'],
    ['#25707a', '#f6cd86'],
    ['#a44733', '#f5dea7'],
    ['#2d7383', '#fff4d6'],
  ]
  const rows = oldStreet.map(({ x, z, w, levels }, i) => {
    const group = new T.Group()
    root.add(group)
    const builder = yard(group, mats, 37 + i)
    house(builder, x, z, w, levels, ...palette[i], i === 0 ? workshop : null)
    if (i === 1) {
      const back = z - 4.3
      builder.board('#284942', x, 1.2, back, 1.45, 2.46, 0.21)
      builder.stone(white, x, 0.06, back - 0.15, 1.63, 0.13, 0.52)
      builder.board(wood, x, 2.58, back - 0.25, 1.87, 0.13, 0.74)
    }
    const parts = builder.finish()
    for (const p of parts) p.material = p.material.clone()
    const fade = cutaway(parts, 0.14)
    return (wlk) => {
      group.visible = Math.abs(wlk.x - x) < 24 && Math.abs(wlk.z - z) < 21
      if (!group.visible) return
      const behind = (o) =>
        o && o.z < z - 3.7 && o.z > z - 7 - levels * 4.7 && Math.abs(o.x - x) < w / 2 + 0.8
      fade(!!(behind(wlk) || behind(wlk.square.ball)))
    }
  })
  // Low garden wall and cypresses behind the citrus trees.
  for (const [x, w] of [
    [4.997, 3.19],
    [9.656, 0.4],
  ]) {
    b.stone('#e5bd91', x, 0.427, -4.49, w, 0.854, 0.456)
    b.stone(white, x, 0.894, -4.46, w + 0.14, 0.1, 0.54)
  }
  for (const p of town) if (p.id === 'market' || p.id === 'sell') stall(b, p, p.id === 'sell')
  b.finish()
  return (w) => rows.forEach((update) => update(w))
}
