import * as T from 'three'
import { yard, cutaway } from './yard.js'
import { town } from './life.ts'
import { texture } from './coast.js'
import { brush } from './surfaces.js'

const pi = Math.PI,
  iron = '#324145',
  ivory = '#fff0cc',
  walnut = '#603929',
  rope = '#d9aa68'
function quay(b) {
  const { stone, box, board, pole, cylinder, pick } = b
  stone('#865947', 0, -0.49, 4.51, 136, 0.94, 0.47)
  for (let i = -98; i < 98; i++) {
    const x = (i + 0.5) * 0.698
    if (x > 18.5 && x < 34.6) continue
    stone(pick(['#d4b490', '#b1987f', '#bb886b']), x, -0.382, 4.606, 0.689, 0.582, 0.48)
    stone('#efcfaa', x, -0.046, 4.62, 0.688, 0.133, 0.51)
  }
  for (let i = 0; i < 19; i++) {
    const z = 4.835 + i * 0.195
    board(pick(['#ca8549', '#df9f62', '#ba7948', '#d59259']), -3, -0.047, z, 2.481, 0.099, 0.186)
    for (const side of [-1, 1]) cylinder(iron, -3 + side * 0.926, 0.004, z, 0.018, 0.011)
  }
  for (const s of [-1, 1]) {
    const x = -3 + 1.134 * s
    board(walnut, x, -0.18, 6.608, 0.15, 0.244, 3.803)
    for (let j = 0; j < 3; j++) {
      const z = 4.95 + 1.58 * j
      cylinder(walnut, x, -0.243, z, 0.115, 1.272)
      cylinder('#b57c52', x, 0.402, z, 0.118, 0.045)
      for (let k = 0; k < 3; k++) cylinder(rope, x, 0.185 + k * 0.044, z, 0.136, 0.038)
      if (j < 2)
        for (let a = 0; a < 8; a++) {
          const knot = (u) => [x, 0.246 - 0.185 * Math.sin((u * pi) / 8), z + (1.58 * u) / 8]
          pole(rope, knot(a), knot(a + 1), 0.022)
        }
    }
  }
  for (let i = 0; i < 4; i++)
    cylinder(i % 2 ? '#9a633d' : '#cd9251', -2.286, 0.073 + i * 0.066, 7.612, 0.198 + i * 0.014, 0.062)
  pole(walnut, [-2.275, 0.13, 7.634], [-2.125, 1.37, 8.71], 0.029, true)
  pole(iron, [-2.125, 1.37, 8.71], [-2.04, 1.729, 9.2], 0.016, true)
  pole(ivory, [-2.04, 1.729, 9.2], [-2.04, -0.59, 9.2], 0.006)
  cylinder('#ed4b28', -2.04, -0.546, 9.2, 0.049, 0.153)
}

function waterfrontSeats(root, mats) {
  const seats = []
  for (const { x, z } of town.filter((p) => p.id === 'bench')) {
    const plain = mats.plain.clone(),
      grain = mats.board.clone()
    const { box, board, pole, cylinder, finish } = yard(root, { ...mats, plain, board: grain })
    for (const s of [-1, 1]) {
      const u = x + s * 0.784
      for (const a of [-1, 1]) {
        pole(iron, [u, 0.025, z + a * 0.259], [u, 0.5, z + a * 0.156], 0.047)
        cylinder(iron, u, 0.028, z + a * 0.259, 0.079, 0.05)
      }
      pole(iron, [u, 0.43, z - 0.17], [u, 0.972, z - 0.303], 0.041)
      box(iron, u, 0.41, z, 0.094, 0.084, 0.581)
    }
    for (let j = 0; j < 4; j++)
      board(j === 1 ? '#c2783f' : '#da9353', x, 0.485, z + (j - 1.5) * 0.126, 2.03, 0.082, 0.115)
    for (let j = 0; j < 3; j++) {
      const y = 0.621 + 0.144 * j,
        t = z - 0.207 - j * 0.03
      board(j === 1 ? '#c77a44' : '#dc9351', x, y, t, 2.031, 0.124, 0.068, -0.21)
      for (const s of [-1, 1]) pole(iron, [x + s * 0.784, y, t - 0.045], [x + s * 0.784, y, t + 0.05], 0.018)
    }

    seats.push({ x, z, fade: cutaway(finish(), 0.26) })
  }
  return (w, showSeats) => {
    for (const { x, z, fade } of seats) {
      const behind = (o) => o && Math.abs(o.x - x) < 1.19 && o.z < z - 0.32 && o.z > z - 1.59
      fade(!showSeats && !!(behind(w) || behind(w.square.ball)))
    }
  }
}

function boat(root, mats, x, z, angle, col) {
  const hull = new T.Group()
  const b = yard(hull, mats)
  const { box, pole, board, cylinder } = b
  for (let j = 0; j < 16; j++) {
    const f = (t) => Math.sin((t * pi) / 16)
    const w = 0.095 + Math.pow(Math.min(f(j), f(j + 1)), 0.67) * 0.639
    const u = (j - 7.5) * 0.262
    board('#c58a54', u, 0.214, 0, 0.264, 0.097, w * 1.57)
    for (const side of [-1, 1]) {
      const point = (t, h, r) => [
        (t - 8) * 0.262,
        h + 0.37 * (1 - f(t)) ** 2,
        side * (0.091 + Math.pow(f(t), 0.67) * 0.64) * r,
      ]
      const ends = [point(j, 0.306, 1), point(j + 1, 0.306, 1)]
      const dx = ends[1][0] - ends[0][0],
        dz = ends[1][2] - ends[0][2]
      const L = Math.hypot(dx, dz)
      for (const [y, h, r, c] of [
        [-0.05, 0.52, 0.78, col],
        [0.261, 0.301, 0.945, col],
        [0.442, 0.112, 0.99, ivory],
      ]) {
        const a = point(j, y, r),
          p = point(j + 1, y, r)
        box(
          c,
          (p[0] + a[0]) / 2,
          (p[1] + a[1]) / 2,
          (p[2] + a[2]) / 2,
          L + 0.036,
          h,
          0.098,
          0.28 * side,
          -Math.atan2(p[2] - a[2], dx),
          Math.atan2(p[1] - a[1], L),
        )
      }
      pole(walnut, point(j, 0.524, 1.028), point(j + 1, 0.524, 1.028), 0.045)
    }
  }
  for (const s of [-1, 1]) {
    box(col, 2.085 * s, 0.444, 0, 0.086, 0.827, 0.289)
    board('#bd834b', s * 1.412, 0.505, 0, 0.239, 0.063, 1.021)
    for (const z of [-0.494, 0.494]) {
      box(ivory, -0.467, 0.78, z, 1.309, 1.048, 0.102)
      for (let j = -1; j <= 1; j++) box('#265166', -0.467 + 0.412 * j, 1.012, z * 1.114, 0.338, 0.417, 0.041)
    }
    box(ivory, -0.476 + s * 0.6, 0.709, 0, 0.094, 1.16, 1.04)
    box('#254a57', -0.476 + s * 0.667, 1.018, 0, 0.051, 0.409, 0.792)
    for (let i = 0; i < 16; i++) {
      const ring = (j) => [
        s * 1.172 + 0.17 * Math.cos((j * pi) / 8),
        0.423 + 0.17 * Math.sin((j * pi) / 8),
        0.691,
      ]
      pole(i % 8 < 4 ? '#e44c21' : ivory, ring(i), ring(i + 1), 0.051)
    }
  }
  box(col, -0.476, 1.365, 0, 1.531, 0.116, 1.215)
  box(ivory, -0.476, 1.436, 0, 1.44, 0.044, 1.141)
  cylinder(walnut, 0.631, 1.13, 0, 0.036, 1.882)
  pole(rope, [0.631, 2.04, 0], [1.993, 0.874, 0], 0.013)
  pole(rope, [0.631, 2.04, 0], [-1.242, 1.393, 0], 0.013)
  box('#df4e34', 0.828, 1.891, 0, 0.418, 0.235, 0.04)
  b.finish()
  root.add(hull)
  hull.position.set(x, -0.6, z)
  hull.rotation.y = angle
  return hull
}

// Both the hull and the sea surface sample these two long waves. The fine
// glints move independently and never lift a boat.
const surface = (x, z, t) => -0.6 + 0.046 * Math.sin(1.25 * x + 1.4 * t) + 0.036 * Math.cos(z * 1.85 - t)
export function bay(root, mats) {
  const b = yard(root, mats)
  quay(b)
  const seats = waterfrontSeats(root, mats)
  b.finish()
  const boats = [
    boat(root, mats, -7.3, 7.31, 0.16, '#267380'),
    boat(root, mats, 1.79, 8.79, 2.93, '#ad4733'),
    boat(root, mats, -27, 7.6, 0.07, '#317563'),
    boat(root, mats, -32, 8.6, 2.85, '#91372e'),
    boat(root, mats, 41, 8, 0.33, '#215887'),
  ]
  const { rnd, range } = brush(729)
  const water = texture(3584, 768, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h)
    for (const [t, col] of [
      [0, '#256967'],
      [0.055, '#48bab1'],
      [0.13, '#2badb0'],
      [0.32, '#167f96'],
      [0.63, '#156181'],
      [1, '#144769'],
    ])
      grad.addColorStop(t, col)
    c.fillStyle = grad
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 16700; j++) {
      const x = rnd() * w,
        y = rnd() * h,
        size = range(3, 29)
      c.strokeStyle = j % 2 ? '#09547132' : '#d2ffff28'
      c.lineWidth = range(0.25, 2.5)
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x + 0.5 * size, y - 3, x + size, y + range(-2, 2))
      c.stroke()
    }
    c.save()
    c.scale(w / 136, h / 22)
    c.translate(68, -4.21)
    for (const o of boats) {
      c.save()
      c.translate(o.position.x, o.position.z)
      c.rotate(-o.rotation.y)
      c.scale(2.78, 1.257)
      const shadow = c.createRadialGradient(0, 0, 0.32, 0, 0, 1)
      shadow.addColorStop(0, '#073044ce')
      shadow.addColorStop(1, '#07304400')
      c.fillStyle = shadow
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    c.fillStyle = '#08425a90'
    c.fillRect(-4.244, 4.639, 2.673, 4.109)
    c.restore()
  })
  const geometry = new T.PlaneGeometry(136, 22, 306, 55).rotateX(-pi / 2).translate(0, 0, 15.21)
  const m = new T.Mesh(geometry, new T.MeshStandardMaterial({ map: water, roughness: 0.55 }))
  root.add(m)
  m.receiveShadow = true
  const pos = geometry.attributes.position
  const glitter = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-pi / 2),
    new T.MeshBasicMaterial({ color: '#d7ffed', transparent: true, opacity: 0.75 }),
    760,
  )
  const points = Array.from({ length: glitter.count }, () => [
    range(-53, 53),
    range(4.81, 14.78),
    range(0.085, 0.369),
  ])
  const mat = new T.Matrix4()
  glitter.frustumCulled = false
  root.add(glitter)
  return (t, w, showSeats) => {
    seats(w, showSeats)
    for (let i = 0; i < pos.count; i++) pos.setY(i, surface(pos.getX(i), pos.getZ(i), t))
    pos.needsUpdate = true
    geometry.computeVertexNormals()
    points.forEach(([x, z, size], i) => {
      const width = size * Math.max(0, Math.sin(t * 2 + i * 2.416))
      mat.makeScale(width, 1, 0.032).setPosition(x, surface(x, z, t) + 0.012, z)
      glitter.setMatrixAt(i, mat)
    })
    glitter.instanceMatrix.needsUpdate = true
    for (const ship of boats) {
      const { x, z } = ship.position
      const c = Math.cos(ship.rotation.y),
        s = Math.sin(ship.rotation.y)
      const h = (u, v) => surface(x + c * u + s * v, z - s * u + c * v, t)
      ship.position.y = 0.45 * h(0, 0) + 0.275 * (h(-1.18, 0) + h(1.18, 0))
      ship.rotation.set(
        (h(0, -0.6) - h(0, 0.6)) / 1.2,
        ship.rotation.y,
        (h(1.18, 0) - h(-1.18, 0)) / 2.36,
        'YXZ',
      )
    }
  }
}
