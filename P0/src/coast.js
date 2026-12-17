import * as T from 'three'
import { GOAL as GOAL_WIDTH } from './match'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

let seed = 25
const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
const r = (lo, hi) => lo + (hi - lo) * random()
const pick = (a) => a[Math.floor(random() * a.length)]
const pi = Math.PI
export function texture(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}
function chalk(c) {
  c.save()
  c.translate(1400, 1000)
  c.scale(100, 100)
  c.strokeStyle = '#fff8db'
  c.lineWidth = 0.072
  c.strokeRect(-12, -8, 24, 16)
  c.beginPath()
  c.moveTo(0, -8)
  c.lineTo(0, 8)
  c.stroke()
  c.beginPath()
  c.arc(0, 0, 2.48, 0, 2 * pi)
  c.stroke()
  c.fillStyle = '#fffbe0'
  c.beginPath()
  c.arc(0, 0, 0.14, 0, 7)
  c.fill()
  for (const s of [-1, 1]) {
    c.strokeRect(s * 12, -3.85, -s * 3.65, 7.7)
    c.strokeRect(s * 12, -2.4, -s * 1.25, 4.8)
    c.beginPath()
    c.arc(s * 9.55, 0, 2.05, s === 1 ? pi - 0.94 : -0.94, s === 1 ? pi + 0.94 : 0.94)
    c.stroke()
    c.beginPath()
    c.arc(s * 9.55, 0, 0.095, 0, 7)
    c.fill()
    for (const t of [-1, 1]) {
      c.save()
      c.scale(-s, -t)
      c.beginPath()
      c.arc(-12, -8, 0.45, 0, pi / 2)
      c.stroke()
      c.restore()
    }
  }
  c.restore()
}
function dust() {
  return texture(2800, 2000, (c, w, h) => {
    c.fillStyle = '#da995e'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 2400; i++) {
      const x = r(0, w),
        y = r(0, h),
        sz = r(12, 175)
      let g = c.createRadialGradient(x, y, 0, x, y, sz)
      g.addColorStop(0, pick(['#ffd78d40', '#a7532324', '#edb87654', '#ffd08b30']))
      g.addColorStop(1, '#cf904c00')
      c.fillStyle = g
      c.fillRect(x - sz, y - sz, sz * 2, sz * 2)
    }
    for (let i = 0; i < 3600; i++) {
      const x = r(0, w),
        y = r(0, h)
      c.strokeStyle = pick(['#ffe9a525', '#99532922'])
      c.lineWidth = r(0.7, 3)
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + r(-36, 36), y + r(-17, 17))
      c.stroke()
    }
    chalk(c)
    for (let i = 0; i < 195000; i++) {
      const x = r(0, w),
        y = r(0, h),
        sz = r(0.6, 3.8)
      c.fillStyle = pick(['#94572338', '#bd713938', '#ffecba4a'])
      c.fillRect(x, y, sz, sz * 0.67)
    }
    for (let i = 0; i < 600; i++) {
      let x = r(50, w - 50),
        y = r(20, h - 20)
      c.fillStyle = '#9f572325'
      for (let j = 0; j < 6; j++) c.fillRect(x + r(-12, 12), y + r(-9, 9), r(2, 6), r(1, 4))
    }
  })
}
export function coast(scene) {
  seed = 25
  const ground = new T.Mesh(
    new T.PlaneGeometry(28, 20),
    new T.MeshStandardMaterial({ map: dust(), roughness: 1 }),
  )
  ground.rotation.x = -pi / 2
  ground.receiveShadow = true
  scene.add(ground)
  const shapes = [],
    sea = [],
    far = []
  let group = shapes
  const cube = new T.BoxGeometry(),
    rock = new T.DodecahedronGeometry(1, 0),
    bush = new T.IcosahedronGeometry(1, 0)
  function put(g, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const geo = g.index ? g.toNonIndexed() : g.clone()
    geo.deleteAttribute('uv')
    geo.scale(w, h, d)
    geo.rotateX(rx)
    geo.rotateY(ry)
    geo.rotateZ(rz)
    geo.translate(x, y, z)
    const rgb = new T.Color(color),
      a = new Float32Array(geo.attributes.position.count * 3)
    for (let j = 0; j < a.length; j += 3) rgb.toArray(a, j)
    geo.setAttribute('color', new T.BufferAttribute(a, 3))
    group.push(geo)
  }
  const box = (...args) => put(cube, ...args)
  const lump = (...args) => put(rock, ...args)
  const cyl = (c, x, y, z, top, bottom, h, n = 10) =>
    put(new T.CylinderGeometry(top, bottom, h, n), c, x, y, z, 1, 1, 1)
  function pole(c, a, b, rad = 0.03) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b),
      mid = start.clone().lerp(end, 0.5),
      vec = end.sub(start)
    const geo = new T.CylinderGeometry(rad, rad, vec.length(), 6)
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), vec.normalize()))
    put(geo, c, mid.x, mid.y, mid.z, 1, 1, 1)
  }
  const plaster = ['#fff1cb', '#fff7e3', '#f8d8ad', '#ffeddb'],
    blue = ['#126f9a', '#1b90a9', '#318888', '#315587']
  const woods = ['#8a4e2d', '#af6837', '#955832']
  const green = ['#608138', '#789939', '#45804b', '#91a743']
  const tiles = ['#c85831', '#df7642', '#c45130', '#b1442e']
  const leaf = (x, y, z, s) =>
    put(bush, pick(green), x, y, z, s, s * r(0.62, 1.05), s * 0.82, 0, r(0, 4))
  function tree(x, z, s = 1) {
    cyl('#845438', x, 1.05 * s, z, 0.11 * s, 0.21 * s, 2.1 * s)
    for (let j = 0; j < 12; j++)
      leaf(x + r(-1.13, 1.13) * s, r(2, 3.4) * s, z + r(-0.76, 0.76) * s, r(0.6, 1.2) * s)
  }
  function cypress(x, z, h) {
    cyl('#794928', x, h * 0.2, z, 0.08, 0.15, h * 0.4)
    lump('#24594a', x, h * 0.62, z, 0.48, h * 0.54, 0.47)
    lump('#43713c', x - 0.08, h * 0.79, z, 0.39, h * 0.47, 0.4)
  }
  function flowers(x, y, z, n = 28) {
    for (let j = 0; j < n; j++) {
      const t = r(-1, 1),
        s = r(0.1, 0.32)
      put(
        bush,
        pick(['#c92464', '#fe6593', '#bd265b', '#e43177', '#586b27']),
        x + t,
        y + t * t * 0.5 + r(-0.3, 0.36),
        z + r(-0.25, 0.25),
        s,
        s,
        s,
      )
    }
  }
  function house(x, z, w, h, d) {
    const trim = pick(blue),
      terra = pick(tiles)
    box(pick(plaster), x, h / 2 - 0.3, z, w, h + 0.6, d)
    const f = z + d / 2
    box('#e6c9a1', x, 0.24, f, w, 0.46, 0.11)
    for (const yy of h > 4 ? [1.3, h - 1.25] : [1.3]) {
      for (let j = -1; j <= 1; j++) {
        const xx = x + j * w * 0.31,
          door = !j && yy === 1.3
        box('#23475b', xx, yy - (door ? 0.23 : 0), f + 0.02, 0.84, door ? 2.1 : 1.08, 0.05)
        box(trim, xx, yy + 0.58, f + 0.1, 1.02, 0.1, 0.18)
        box('#f9ebc6', xx, yy - 0.58, f + 0.1, 1, 0.12, 0.26)
        if (!door) {
          box('#fcedd5', xx, yy, f + 0.06, 0.05, 1.08, 0.04)
          box('#fcedd5', xx, yy, f + 0.07, 0.86, 0.045, 0.04)
          for (const s of [-1, 1]) box(trim, xx + s * 0.61, yy, f + 0.09, 0.35, 1.1, 0.09)
        } else box(trim, xx, 1, f + 0.06, 0.78, 2, 0.09)
      }
    }
    for (let j = -1; j <= 1; j++)
      for (const s of [-1, 1]) {
        box(trim, x + s * w * 0.5, h - 1.28, z + j * 1.28, 0.07, 1.22, 0.91)
        box('#163e4c', x + s * (w * 0.5 + 0.05), h - 1.28, z + j * 1.28, 0.05, 1, 0.7)
      }
    for (const s of [-1, 1]) {
      box(terra, x, h + 0.32, z + s * d * 0.25, w + 0.45, 0.22, d * 0.56, s * 0.32)
      for (let j = 0; j < w * 4; j++)
        box(
          pick(tiles),
          x - w / 2 + j * 0.25,
          h + 0.44,
          z + s * d * 0.25,
          0.08,
          0.08,
          d * 0.56,
          s * 0.32,
        )
    }
    box('#a34326', x, h + 0.8, z, w + 0.52, 0.19, 0.25)
    box('#ffedcc', x + w * 0.26, h + 0.86, z - 0.5, 0.54, 1.35, 0.54)
    box(terra, x + w * 0.26, h + 1.55, z - 0.5, 0.68, 0.18, 0.68)
    flowers(x - w * 0.3, h - 1.92, f + 0.28)
  }
  box('#9b9a4b', 0, -0.45, 5, 56, 0.84, 40)
  for (let i = -16; i <= 16; i++) {
    box(pick(['#dbc59d', '#edcca6', '#efdeb6']), i, 0.11, 11, 0.99, 0.57, 0.59)
    box('#ffefcf', i, 0.45, 11, 1.01, 0.12, 0.65)
    if (i % 5 === 0) flowers(i, 0.53, 11.35, 20)
    for (let j = 0; j < 5; j++) leaf(i + r(-0.6, 0.6), 0.05, r(11.6, 14), r(0.4, 0.95))
  }
  for (let i = 0; i < 350; i++) {
    let x = r(-16, 16),
      z = r(-12, 12)
    if (Math.abs(x) < 13.15 && Math.abs(z) < 9.64) continue
    for (let j = 0; j < 4; j++)
      put(
        bush,
        pick(green),
        x + r(-0.12, 0.12),
        0.052,
        z + r(-0.12, 0.12),
        0.042,
        r(0.09, 0.23),
        0.044,
        0,
        0,
        r(-0.61, 0.61),
      )
  }
  for (let i = 0; i < 300; i++) {
    const x = r(-18, 18),
      z = r(-11.5, 10)
    if (Math.abs(x) < 13 && Math.abs(z) < 8.75) continue
    lump(
      pick(['#8e9a43', '#b4ac4c', '#b4a15b', '#7c943f']),
      x,
      -0.07,
      z,
      r(0.15, 0.7),
      r(0.08, 0.21),
      r(0.1, 0.6),
    )
  }
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      lump('#79736b', s * 12, 0.125, t * GOAL_WIDTH, 0.28, 0.29, 0.235, 0, r(0, 2))
      lump('#eee2c3', s * 12 - 0.04, 0.24, t * GOAL_WIDTH, 0.27, 0.21, 0.23, 0, r(0, 2))
      cyl('#f3e3c2', s * 12, 0.43, t * 8, 0.025, 0.025, 0.86)
      box(t > 0 ? '#cf5530' : '#e3ae33', s * 12 + 0.14, 0.78, t * 8, 0.32, 0.19, 0.04)
    }
    for (let i = -10; i <= 10; i++) {
      const y = r(0.42, 0.66)
      box(pick(['#adc3bf', '#f0dcaf', '#e3cda1']), s * 14.4, y - 0.26, i, 1, 1, 0.98, 0, r(-0.07, 0.07))
    }
    for (let j = 0; j < 6; j++) tree(s * r(15.6, 17.4), r(-10, 9), r(0.65, 1.4))
  }
  for (let x = -17; x < 18; x += 0.86) {
    box(pick(['#ebd9b5', '#f5dfba', '#d8b893']), x, 0.22, -10, 0.86, 0.66, 0.54, 0, r(-0.04, 0.04))
    box('#fff0cb', x, 0.6, -10, 0.89, 0.13, 0.64)
  }
  for (let j = 0; j < 12; j++) {
    let x = pick([-1, 1]) * r(7, 16)
    leaf(x, 0.55, -10.58, r(0.65, 1.25))
  }
  function bench(x, z) {
    for (let j = 0; j < 3; j++) box(pick(woods), x, 0.47, z + 0.18 * j, 2.45, 0.09, 0.16)
    for (let j = 0; j < 2; j++) box(pick(woods), x, 0.83 + j * 0.22, z - 0.12, 2.45, 0.17, 0.06)
    for (const s of [-1, 1]) {
      box('#29484a', x + s * 0.92, 0.55, z - 0.08, 0.095, 1.15, 0.1)
      box('#29484a', x + s * 0.92, 0.23, z + 0.31, 0.1, 0.46, 0.1)
    }
  }
  bench(-5.5, -9.42)
  bench(6, -9.42)
  for (let i = 0; i < 3; i++)
    cyl(i === 2 ? '#e06830' : '#2796ac', -4.4 + i * 0.22, 0.18, -8.87, 0.068, 0.085, 0.32)
  box('#29525b', 5.2, 0.22, -8.9, 0.79, 0.38, 0.44)
  box('#fff2d2', 5.2, 0.43, -8.9, 0.82, 0.08, 0.48)
  for (const s of [-1, 1]) {
    house(16 * s, -13.5, 5.2, 4.7, 5)
    house(10.9 * s, -17.1, 4.7, 3.5, 4)
    house(22 * s, -16, 5, 5.7, 5)
    tree(13 * s, -11.3, 0.9)
    cypress(8 * s, -14, 3.9)
    cypress(8.9 * s, -14.4, 3)
    flowers(9.7 * s, 0.8, -10.2, 38)
    for (let j = 0; j < 5; j++) lump('#c1a37b', s * (11 + j * 1.4), -1.9, -18, r(2, 4), 2.4, 4)
  }
  function flags(x1, x2, y1, y2, z) {
    const at = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t - Math.sin(t * pi) * 0.66, z]
    for (let i = 0; i < 17; i++) {
      const a = at(i / 17),
        b = at((i + 1) / 17),
        mid = at((i + 0.5) / 17)
      pole('#644d38', a, b, 0.018)
      let g = new T.BufferGeometry()
      g.setAttribute(
        'position',
        new T.Float32BufferAttribute([...a, ...b, mid[0] + 0.14, mid[1] - 0.43, mid[2] + 0.09], 3),
      )
      g.computeVertexNormals()
      put(g, pick(['#fbbe3b', '#ef6744', '#f8f0d6', '#2895ad']), 0, 0, 0, 1, 1, 1)
    }
  }
  for (const s of [-1, 1]) {
    cyl('#745942', 3.8 * s, 1.68, -10.3, 0.046, 0.072, 3.36)
    flags(15 * s, 3.8 * s, 5.4, 3.34, -10.3)
  }
  group = far
  for (let n = 0; n < 20; n++)
    lump(pick(['#739994', '#658c79', '#659794']), r(-56, 56), -5, -58, r(6, 16), r(4, 11), r(5, 11))
  const islandStart = far.length
  for (let j = 0; j < 17; j++)
    lump(
      pick(['#858066', '#9d956e', '#577953']),
      5 + r(-3.5, 3.5),
      -1.6,
      r(-32, -28),
      r(1, 3.3),
      r(0.8, 2.4),
      r(1.5, 3),
    )
  for (let j = 0; j < 4; j++)
    cyl(j % 2 ? '#d75032' : '#fff1d5', 5, 0.64 + 1.12 * j, -30, 0.92 - j * 0.09, 1.01 - j * 0.09, 1.14)
  cyl('#234758', 5, 4.6, -30, 0.98, 0.98, 0.2)
  cyl('#ffd383', 5, 5.14, -30, 0.55, 0.55, 1)
  cyl('#a02f1a', 5, 5.93, -30, 0.04, 0.83, 0.65)
  for (const s of [-1, 1]) box('#133e50', 5 + s * 0.4, 5.13, -29.7, 0.07, 1, 0.07)
  for (const geo of far.slice(islandStart))
    geo.translate(-5, 0, 30).scale(0.66, 0.62, 0.65).translate(7.2, -0.35, -24.5)
  for (let j = 0; j < 4; j++) {
    const x = [-2, -12, 2, 11][j],
      z = [-22, -31, -20, -23][j]
    box('#ecdfbc', x, -1.07, z, 1.75, 0.32, 0.62)
    box('#25768c', x, -1.2, z, 1.72, 0.13, 0.64)
    cyl('#715644', x, 0.32, z, 0.03, 0.04, 2.9)
    put(
      new T.ConeGeometry(0.67, 2.38, 3),
      j === 2 ? '#ffa960' : '#fff3d1',
      x - 0.32,
      0.37,
      z,
      1,
      1,
      0.12,
      0,
      0,
      -0.23,
    )
  }
  for (let i = 0; i < 100; i++) {
    const x = r(-14, 14)
    lump(
      pick(['#dfbe8b', '#c4936c', '#ac7755']),
      x,
      -0.62,
      r(-14.6, -13.8),
      r(0.34, 0.92),
      r(0.35, 0.7),
      r(0.48, 0.92),
    )
  }
  group = sea
  box('#279ca7', 0, -1.46, -38, 160, 0.3, 70)
  for (let n = 0; n < 1100; n++) {
    const z = r(-50, -10)
    box(
      pick(['#66d5cb', '#4fc0bc', '#31afb7', '#d6f2d7', '#3bb4ba']),
      r(-35, 35),
      -1.3,
      z,
      r(0.12, 1.5),
      0.01,
      r(0.03, 0.15),
    )
  }
  for (const [geos, shadow] of [
    [shapes, true],
    [far, false],
    [sea, false],
  ]) {
    const geo = mergeGeometries(geos)
    const mesh = new T.Mesh(
      geo,
      new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, flatShading: true }),
    )
    mesh.castShadow = mesh.receiveShadow = shadow
    scene.add(mesh)
    for (const g of geos) g.dispose()
  }
}
