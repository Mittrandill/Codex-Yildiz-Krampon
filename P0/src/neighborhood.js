import * as T from 'three'
import { texture } from './coast.js'
import { brush } from './surfaces.js'
import { yard, cutaway } from './yard.js'
import { houses, roads, crops, venues, lamps, groves, tower, shelter, net, shades, stalls } from './town.ts'

const milk = '#fff0c8',
  pine = '#245956',
  ink = '#283e45',
  clay = '#bc4834',
  wood = '#874732'
const leaves = ['#758d3e', '#425f37', '#98a842', '#567e3a', '#a6af54']

function ground(root) {
  const map = texture(3840, 2016, (c, w, h) => {
    const { rnd, range, pick } = brush(782)
    c.scale(w / 128, h / 67.2)
    c.translate(64, 62.45)
    function spot(color, x, z, rx, rz) {
      c.fillStyle = color
      c.beginPath()
      c.ellipse(x, z, rx, rz, 0, 0, 7)
      c.fill()
    }
    c.fillStyle = '#9ca958'
    c.fillRect(-64, -63, 128, 69)
    for (let i = 0; i < 32000; i++) {
      const x = range(-59, 59),
        z = range(-56, 5)
      spot(
        pick(['#5b6b391b', '#c6b55329', '#72844832', '#e4cd7226']),
        x,
        z,
        range(0.12, 1.6),
        range(0.1, 0.73),
      )
      for (let j = 0; j < 3; j++)
        spot(pick(['#5b732580', '#e9d87599', '#778335']), x + rnd(), z + rnd(), 0.027, 0.086)
    }
    for (let i = 0; i < 900; i++) {
      const x = range(-46, 46),
        z = range(-45, 5),
        flower = pick(['#fff6c2', '#ffc248', '#db6657'])
      for (let j = 0; j < 7; j++) spot(flower, x + rnd(), z + rnd(), 0.045, 0.053)
    }
    function strip(line, width, color) {
      c.lineWidth = width
      c.strokeStyle = color
      c.beginPath()
      for (const [x, z] of line) c.lineTo(x, z)
      c.stroke()
    }
    c.lineCap = c.lineJoin = 'round'
    const streets = [
      ...roads,
      ...houses.map((o) => [
        [o.x - o.w / 2, o.z + 0.5],
        [o.x + o.w / 2, o.z + 0.5],
      ]),
      ...houses.map((o) => [
        [o.x, o.z],
        [o.x, o.z + 4],
      ]),
    ]
    for (const [width, col] of [
      [3.9, '#c9b97080'],
      [3.53, '#be985d'],
      [3.4, '#dcb67b'],
      [2.94, '#e8c48a'],
    ]) {
      streets.forEach((line, i) => strip(line, width * (i < roads.length ? 1 : 0.65), col))
    }
    for (const line of roads)
      for (let j = 1; j < line.length; j++) {
        const [x, z] = line[j - 1],
          [u, v] = line[j],
          a = Math.atan2(v - z, u - x)
        c.save()
        c.translate(x, z)
        c.rotate(a)
        for (let d = 0; d < Math.hypot(u - x, v - z); d += 0.52)
          for (let k = -2; k <= 2; k++) {
            c.fillStyle = pick(['#a8704430', '#fce3b77f', '#fff0c558', '#c4986538'])
            c.beginPath()
            c.roundRect(d + 0.25 * (k % 2), k * 0.48 - 0.21, 0.48, 0.425, 0.072)
            c.fill()
          }
        c.restore()
      }
    strip(
      [
        [-48, 4.2],
        [15, 4.2],
      ],
      1.65,
      '#cfa66c',
    )
    for (let i = 0; i < 3500; i++) {
      spot(
        pick(['#efc989', '#efd095', '#f3d597', '#edca89']),
        range(19.85, 33.4),
        range(-3.4, 5),
        range(0.35, 1.42),
        range(0.44, 1.07),
      )
    }
    for (let j = 0; j < 2400; j++)
      spot(j % 2 ? '#b177453b' : '#ffe4a9', range(19.2, 34), range(-3.51, 5), range(0.016, 0.058), 0.027)
    for (let i = 0; i < 46000; i++)
      spot(i % 3 ? '#734b2529' : '#fff2c13d', range(-46, 46), range(-45, 5), range(0.019, 0.094), 0.028)
    for (const { x, z, w } of houses)
      strip(
        [
          [x - w / 2, z],
          [x + w / 2, z],
        ],
        0.94,
        '#76402140',
      )
    for (const [x, z] of groves) for (let i = 1; i <= 9; i++) spot('#33351613', x, z, 0.17 * i, 0.127 * i)
  })
  const land = new T.Mesh(new T.PlaneGeometry(128, 67.2), new T.MeshStandardMaterial({ map, roughness: 1 }))
  land.rotation.x = -Math.PI / 2
  land.position.set(0, -0.038, -28.85)
  land.receiveShadow = true
  root.add(land)
}

function sign(b, x, y, z, t, w, col) {
  const map = texture(Math.round(w * 160), 94, (c, width, h) => {
    c.fillStyle = col
    c.fillRect(0, 0, width, h)
    c.lineWidth = 4
    c.strokeStyle = '#efc47b'
    c.strokeRect(6, 6, width - 12, h - 12)
    c.font = '900 55px "Nunito Sans", sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = '#fff0bc'
    c.fillText(t.toLocaleUpperCase('tr'), width / 2, 50, width - 29)
  })
  const label = new T.Mesh(new T.PlaneGeometry(w, 0.59), new T.MeshBasicMaterial({ map }))
  label.position.set(x, y, z)
  b.root.add(label)
  b.board(wood, x, y, z - 0.075, w + 0.07, 0.66, 0.13)
}

function shop(b, lot, i) {
  const { x, z, w, levels, d, id } = lot
  const { board, stone, box, tiles, oval, cylinder, pole, pick } = b
  const h = 3.26 + (levels - 1) * 2.62
  const trim = [pine, clay, '#23748a', '#9a462d', '#376672', '#758144'][i % 6]
  const wall = ['#f6cc87', '#fff4d8', '#eeb383', '#f3dcac', '#f8edce'][i % 5]
  stone(wall, x, h / 2, z - d / 2, w, h, d)
  stone('#d8a67b', x, 0.205, z - d / 2, w + 0.12, 0.41, d + 0.13)
  for (let side of [-1, 1]) {
    const u = x + side * (w / 2 - 0.135)
    for (let j = 0; j < h / 0.43 - 1; j++)
      stone(milk, u, 0.21 + j * 0.43, z + 0.03, j % 2 ? 0.29 : 0.39, 0.416, 0.13)
    for (let floor = 0; floor < levels; floor++) {
      const y = 1.45 + 2.68 * floor,
        a = x + w * side * 0.314
      box('#49342a', a, y, z + 0.06, 1.39, 1.59, 0.1)
      box('#344f57', a, y, z + 0.12, 1.17, 1.4, 0.05)
      for (const k of [-1, 1]) {
        board(trim, a + k * 0.861, y, z + 0.156, 0.364, 1.48, 0.124, 0, k * 0.16)
        for (let j = -3; j <= 3; j++)
          board('#f7cf97', a + k * 0.861, y + j * 0.172, z + 0.218, 0.296, 0.023, 0.043)
        box('#f5bd75', a + k * 0.46, y, z + 0.164, 0.216, 1.31, 0.05)
      }
      board(milk, a, y, z + 0.18, 0.073, 1.47, 0.063)
      board(milk, a, y + 0.23, z + 0.18, 1.27, 0.061, 0.092)
      stone(milk, a, y - 0.8, z + 0.15, 1.64, 0.13, 0.42)
      if (i % 3 !== 2 || floor) {
        board(clay, a, y - 0.65, z + 0.266, 1.26, 0.24, 0.31)
        for (let j = 0; j < 21; j++) {
          const u = a + b.range(-0.62, 0.62),
            v = z + b.range(0.21, 0.43)
          b.leaf(pick(leaves), u, y - 0.5, v, 0.1, 0.19, 0.11, 0.9, j)
          oval(pick(['#ed567a', '#ba274f', '#ff8b75']), u, y - b.range(0.31, 0.51), v, 0.055, 0.064, 0.058)
        }
      }
      box(trim, x + (side * w) / 2, y, z - 2.1, 0.1, 1.31, 1.28)
      for (const k of [-1, 1])
        box('#354c4d', x + side * (w / 2 + 0.065), y, z - 2.1 + k * 0.28, 0.07, 1.12, 0.45)
      box(trim, a, y, z - d, 1.39, 1.54, 0.12)
    }
  }
  board(wood, x, 1.22, z + 0.06, 1.61, 2.44, 0.15)
  for (let j = -3; j <= 3; j++) board(trim, x + j * 0.19, 1.12, z + 0.16, 0.184, 2.23, 0.1)
  box('#283943', x, 1.59, z + 0.224, 1.08, 0.93, 0.05)
  for (let j = -2; j <= 2; j++) board(milk, x + j * 0.246, 1.6, z + 0.256, 0.036, 0.96, 0.033)
  oval('#ffc769', x + 0.48, 1.02, z + 0.249, 0.077, 0.068, 0.076)
  stone(milk, x, 0.06, z + 0.16, 1.83, 0.14, 0.44)
  board(wood, x, h, z - d / 2, w + 0.58, 0.17, d + 0.65)
  for (let s of [-1, 1])
    tiles(i % 4 ? '#fff0d8' : '#efa888', x, h + 0.49, z - d / 2 + s * 1.26, w + 0.62, 0.147, 2.68, s * 0.34)
  pole(clay, [x - w / 2 - 0.32, h + 0.99, z - d / 2], [x + w / 2 + 0.32, h + 0.99, z - d / 2], 0.139)
  const u = x + w * 0.298
  stone(wall, u, h + 0.87, z - 2.96, 0.6, 1.61, 0.56)
  stone(wood, u, h + 1.66, z - 2.96, 0.76, 0.15, 0.71)
  cylinder(clay, u, h + 1.86, z - 2.96, 0.188, 0.31)
  if (levels > 1) {
    board(wood, x, 3, z + 0.051, w + 0.1, 0.158, 0.254)
    board(trim, x, 4.27, z, 1.51, 1.98, 0.19)
    box('#32494d', x, 4.32, z + 0.121, 1.31, 1.6, 0.04)
    board(milk, x, 4.32, z + 0.164, 0.078, 1.6, 0.06)
  }
  for (const side of [-1, 1]) {
    const u = x + side * 0.99
    cylinder(ink, u, 2.23, z + 0.29, 0.116, 0.055)
    cylinder('#ffd37c', u, 2.09, z + 0.29, 0.092, 0.24, true)
    cylinder(ink, u, 1.95, z + 0.29, 0.102, 0.056)
    board(wood, u, 2.29, z + 0.145, 0.07, 0.08, 0.34)
  }
  if (id.startsWith('house')) {
    sign(b, x, 2.79, z + 0.26, id.slice(5), 0.76, trim)
    // Potted geraniums on the threshold, laundry on the upper rail.
    for (const side of [-1, 1]) {
      const u = x + side * 1.1
      cylinder(clay, u, 0.214, z + 0.28, 0.239, 0.45, true)
      cylinder(wood, u, 0.428, z + 0.28, 0.27, 0.061)
      for (let k = 0; k < 22; k++) {
        const v = u + b.range(-0.21, 0.21),
          t = z + b.range(0.14, 0.51)
        b.leaf(pick(leaves), v, 0.579, t, 0.095, 0.217, 0.087, k * 0.4, k, 0.77)
        oval(pick(['#c32b47', '#de4a66', '#ff8b64']), v, b.range(0.6, 0.84), t, 0.061, 0.052, 0.054)
      }
    }
    if (levels > 1) {
      stone(milk, x, 3.26, z + 0.42, 2.87, 0.17, 1.02)
      pole(ink, [x - 1.39, 4.09, z + 0.85], [x + 1.39, 4.09, z + 0.85], 0.035)
      for (let k = -7; k <= 7; k++) cylinder(ink, x + k * 0.194, 3.66, z + 0.85, 0.019, 0.85)
      for (let j = -1; j <= 1; j++)
        box(
          [milk, trim, '#cf633c'][j + 1],
          x + j * 0.771,
          3.78,
          z + 0.893,
          0.618,
          0.739 + j * 0.078,
          0.045,
          0.07,
        )
    }
  } else if (id) {
    const name = venues.find((v) => v.id === id).name[0]
    sign(b, x, 2.78, z + 0.272, name, Math.min(w - 0.6, Math.max(2.45, name.length * 0.29)), trim)
    if (['diner', 'tailor', 'radio', 'bikes', 'boots'].includes(id)) {
      const color = id === 'diner' ? '#bb3930' : trim
      for (const side of [-1, 1])
        for (let j = -3; j <= 3; j++) {
          const u = x + side * w * 0.31 + j * 0.34,
            col = j % 2 ? milk : color
          box(col, u, 2.43, z + 0.677, 0.348, 0.086, 1.41, 0.32)
          box(col, u, 2.11, z + 1.326, 0.344, 0.26, 0.059)
        }
    }
    if (id === 'clinic') {
      box(milk, x, 4.48, z + 0.22, 1.85, 1.85, 0.149)
      for (let i = 0; i < 2; i++) box('#ba3230', x, 4.48, z + 0.31, i ? 0.47 : 1.43, i ? 1.43 : 0.47, 0.086)
    }
    if (id === 'school') {
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6
        box(ink, x + 0.53 * Math.sin(a), 4.49 + 0.53 * Math.cos(a), z + 0.47, 0.046, 0.09, 0.04, 0, 0, -a)
      }
      oval(milk, x, 4.49, z + 0.331, 0.676, 0.676, 0.114)
      box(ink, x, 4.71, z + 0.491, 0.05, 0.45, 0.05)
      box(ink, x + 0.131, 4.46, z + 0.491, 0.31, 0.056, 0.05)
    }
    if (id === 'bikes') {
      for (let wheel of [-1, 1]) {
        const cx = x + 2 + wheel * 0.54
        const rim = new T.TorusGeometry(0.346, 0.035, 5, 30)
        b.put(rim, b.mats.plain, ink, cx, 0.37, z + 0.412, 1, 1, 1)
        rim.dispose()
        for (let k = 0; k < 10; k++) {
          const a = k * Math.PI * 0.2
          pole(
            milk,
            [cx, 0.37, z + 0.41],
            [cx + Math.sin(a) * 0.327, 0.37 + Math.cos(a) * 0.327, z + 0.41],
            0.009,
          )
        }
        pole(clay, [cx, 0.37, z + 0.42], [cx - 0.14, 1.05, z + 0.42], 0.038)
        pole(clay, [x + 2, 0.37, z + 0.42], [cx - 0.09, 0.85, z + 0.42], 0.036)
        board(ink, cx - 0.14, 1.06, z + 0.42, 0.245, 0.075, 0.165)
      }
      pole(clay, [x + 1.34, 0.86, z + 0.42], [x + 2.45, 0.86, z + 0.42], 0.037)
    }
    if (id === 'club' || id === 'gym') {
      for (const s of [-1, 1]) {
        const u = x + w * s * 0.411
        pole(ink, [u, 3.29, z + 0.61], [u - s * 0.78, 3.29, z + 0.61], 0.037)
        for (let j = 0; j < 5; j++)
          box(j % 2 ? '#efb641' : pine, u - s * 0.161 * j, 2.21, z + 0.62, 0.167, 2.15, 0.043)
      }
    }
    if (id === 'wood')
      for (let i = 0; i < 5; i++)
        board(
          i % 2 ? '#9f5730' : '#d98d49',
          x - 2.68,
          0.094 + i * 0.172,
          z + 0.26,
          2.05 + i * 0.07,
          0.164,
          0.49,
        )
  }
}

function landmark(root, mats, { x, z, w, d }, height, draw, seed) {
  const group = new T.Group()
  root.add(group)
  const b = yard(group, mats, seed)
  draw(b)
  const parts = b.finish()
  for (const p of parts) p.material = p.material.clone()
  const fade = cutaway(parts, 0.13)
  return (walk) => {
    group.visible = Math.abs(walk.x - x) < 22 && Math.abs(walk.z - z) < 22
    if (!group.visible) return
    const behind = (o) =>
      o && o.z < z - d + 0.19 && o.z > z - d - height * 1.85 && Math.abs(o.x - x) < w / 2 + 0.72
    const blocked = !!(behind(walk) || behind(walk.square.ball))
    fade(blocked)
    for (const m of group.children) if (!parts.includes(m)) m.visible = !blocked
  }
}

function boulevard(b) {
  const { box, board, cylinder, pole, oval, stone, range, pick } = b
  for (const [x, z] of lamps) {
    cylinder(ink, x, 1.33, z, 0.065, 2.68)
    cylinder(ink, x, 0.31, z, 0.142, 0.62)
    cylinder('#ffd683', x, 2.96, z, 0.178, 0.46, true)
    for (const y of [2.7, 3.21]) cylinder(ink, x, y, z, 0.241, 0.077)
    oval(ink, x, 3.26, z, 0.221, 0.125, 0.221)
  }
  for (const [x, z] of stalls) {
    cylinder(wood, x, 0.377, z, 0.082, 0.75)
    cylinder('#bd7542', x, 0.75, z, 0.507, 0.084)
    for (const s of [-1, 1]) {
      board(pine, x + s * 0.699, 0.437, z, 0.42, 0.087, 0.464)
      board(pine, x + s * 0.887, 0.67, z, 0.057, 0.583, 0.474)
      for (const d of [-1, 1]) board(wood, x + s * 0.688, 0.208, z + 0.183 * d, 0.272, 0.475, 0.058)
    }
    cylinder(milk, x, 0.812, z, 0.172, 0.05)
    cylinder('#b23b20', x, 0.92, z, 0.074, 0.194, true)
  }
  for (const o of crops) {
    const { x, z, w, d } = o
    stone('#99552f', x, 0.073, z, w, 0.185, d)
    for (const side of [-1, 1]) {
      board(wood, x + (side * w) / 2, 0.108, z, 0.1, 0.282, d)
      board(wood, x, 0.108, z + (side * d) / 2, w, 0.282, 0.092)
      for (let j = 0; j < 8; j++) {
        const a = x + side * 0.475,
          v = z - 2.4 + j * 0.68
        pole('#a87948', [a, 0, v], [a, 1.1, v], 0.028)
        for (let n = 0; n < 8; n++)
          b.leaf(pick(leaves), a + range(-0.22, 0.22), range(0.41, 0.88), v, 0.23, 0.29, 0.28, 0.93, n)
        for (let n = 0; n < 4; n++)
          oval(
            pick(['#dc4420', '#e88932', '#e75127']),
            a + range(-0.23, 0.23),
            range(0.428, 0.906),
            v + 0.194,
            0.116,
            0.114,
            0.116,
          )
      }
    }
  }
  for (let x = -39.6; x <= -23; x += 0.52) board(milk, x, 0.63, -42.8, 0.34, 1.27, 0.096)
  for (let y of [0.4, 0.94]) board('#d7ad72', -31.5, y, -42.66, 16.7, 0.138, 0.115)
  for (let u = -1; u <= 1; u += 2) {
    const z = net.z + u * 2.25
    cylinder(clay, net.x, 1.036, z, 0.056, 2.1)
    box(milk, 26, 0.007, z + u * 0.26, 9.6, 0.014, 0.061)
    box(milk, 26 + 4.8 * u, 0.007, net.z, 0.063, 0.014, 5.069)
  }
  for (let i = 0; i < 7; i++)
    box(i === 6 ? milk : ink, 26, 1.1 + i * 0.136, net.z, 0.027, i === 6 ? 0.088 : 0.023, 4.5)
  for (let i = 0; i < 29; i++) box(ink, 26, 1.52, net.z - 2.24 + i * 0.16, 0.019, 0.835, 0.017)
  for (const [x, z] of shades) {
    cylinder(wood, x, 1.06, z, 0.046, 2.12)
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      b.leaf(
        i % 2 ? milk : x > 33 ? '#378585' : clay,
        x + Math.sin(a) * 0.54,
        1.99,
        z + Math.cos(a) * 0.54,
        0.392,
        0.095,
        0.735,
        0.28,
        a,
      )
    }
  }
  // Sand continues below the water line.
  box('#e9be7c', 26.5, -0.443, 5.74, 16.12, 0.235, 2.49, 0.25)
  for (let j = 0; j < 440; j++) {
    const x = range(18.7, 34.4),
      z = range(4.7, 6.9)
    oval(
      pick(['#e5b873', '#e5b579', '#ffe3a2']),
      x,
      -0.32 + (5.74 - z) * 0.257,
      z,
      range(0.016, 0.057),
      0.018,
      0.043,
      0.25,
    )
  }
  for (let j = 0; j < 134; j++) {
    const x = j % 2 ? range(-56, 56) : (j % 4 ? -1 : 1) * range(45.3, 52)
    const z = j % 2 ? range(-54, -46) : range(-45, 3)
    oval(pick(leaves), x, 0, z, range(1.3, 3.4), range(1.4, 4.9), range(1.18, 2.96))
  }
  for (let i = -44; i <= 44; i += 2) {
    const h = range(0.72, 1.17)
    stone('#b99677', i, h * 0.5, -44.68, 1.99, h, 0.68)
    for (const s of [-1, 1]) if (i <= 4) stone('#c0a37c', 44.69 * s, 0.445, i, 0.69, 0.9, 2)
  }
}

function lighthouse(b) {
  const { x, z } = tower
  for (let i = 0; i < 5; i++) b.cylinder(i % 2 ? clay : milk, x, 0.6 + i * 1.2, z, 1.43 - i * 0.123, 1.215)
  b.cylinder(ink, x, 6.08, z, 1.33, 0.22)
  b.cylinder('#ffe59b', x, 6.85, z, 0.76, 1.39)
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5
    b.cylinder(ink, x + Math.sin(a) * 0.779, 6.84, z + Math.cos(a) * 0.779, 0.036, 1.49)
    b.cylinder(ink, x + Math.sin(a) * 1.25, 6.49, z + Math.cos(a) * 1.25, 0.03, 0.72)
    b.pole(
      ink,
      [x + Math.sin(a) * 1.25, 6.85, z + Math.cos(a) * 1.25],
      [x + Math.sin(a + Math.PI / 5) * 1.25, 6.85, z + Math.cos(a + Math.PI / 5) * 1.25],
      0.03,
    )
  }
  b.oval(clay, x, 7.57, z, 1.16, 0.61, 1.16)
  b.cylinder(ink, x, 8.15, z, 0.044, 0.94)
  b.board(pine, x, 1.08, z + 1.39, 1.1, 2.16, 0.22)
}

export function neighborhood(root, mats) {
  ground(root)
  const b = yard(root, mats, 497)
  boulevard(b)
  b.finish()
  const updates = houses.map((h, i) =>
    landmark(root, mats, h, 1.2 + h.levels * 3.25, (b) => shop(b, h, i), 719 + i),
  )
  updates.push(landmark(root, mats, { ...tower, z: tower.z + tower.d / 2 }, 8, lighthouse, 32))
  updates.push(
    landmark(
      root,
      mats,
      { ...shelter, z: shelter.z + shelter.d / 2 },
      3,
      (b) => {
        const { x, z } = shelter
        for (const side of [-1, 1])
          for (const s of [-1, 1]) b.cylinder(pine, x + side * 2.14, 1.37, z + s * 0.69, 0.07, 2.74)
        b.tiles('#f6c58f', x, 2.85, z, 5.16, 0.19, 2.23, 0.13)
        for (let j = 0; j < 5; j++) b.board(wood, x, 0.5, z + 0.094 * j, 4.28, 0.086, 0.088)
        for (const s of [-1, 1]) b.box(pine, x + s * 1.6, 0.26, z + 0.18, 0.1, 0.48, 0.41)
        sign(b, x, 2.34, z + 0.831, 'Yelburnu', 3, pine)
        sign(b, x, 2.35, z - 0.68, 'Durak', 2.4, pine)
      },
      91,
    ),
  )
  for (const [i, [x, z]] of groves.entries()) {
    const tall = i % 4 === 1
    updates.push(
      landmark(
        root,
        mats,
        { x, z, w: 2.23, d: 0 },
        4,
        (b) => {
          b.pole('#75452c', [x, 0, z], [x + 0.15, 2.52, z], 0.163, true)
          for (let k = 0; k < 13; k++) {
            const a = k * 2.4,
              r = tall ? 0.32 : 0.953,
              h = tall ? 1.46 : 0.79
            const u = x + Math.sin(a) * r * 0.81,
              v = z + Math.cos(a) * r * 0.81,
              y = 1.92 + b.rnd() * h
            b.oval(
              b.pick(tall ? ['#305c41', '#466835', '#527439'] : leaves),
              u,
              y,
              v,
              r * 0.852,
              h,
              0.846 * r,
            )
            if (k % 3 === 1) b.pole('#874929', [x, 1, z], [u, y, v], 0.084, true)
            // Scatter leaves across the outside of each crown, away from the trunk.
            for (let j = 0; j < 33; j++) {
              const yaw = a + b.range(-1.76, 1.76)
              const up = b.range(-0.93, 1),
                width = 0.88 * r * Math.sqrt(1 - up * up)
              const col = b.pick(tall ? ['#2a5734', '#577531', '#6d8a3c'] : leaves)
              b.leaf(
                col,
                u + Math.sin(yaw) * width,
                y + up * h,
                v + Math.cos(yaw) * width,
                0.095,
                0.191,
                0.06,
                b.range(-0.97, 0.18) + up,
                yaw,
                b.range(-1.26, 1.26),
              )
            }
          }
        },
        931 + i,
      ),
    )
  }
  return (w) => updates.forEach((update) => update(w))
}
