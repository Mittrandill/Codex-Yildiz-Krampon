import * as T from 'three'
import { texture } from '../src/coast.js'
import { center, level, fountain, terraces, cargo } from './route.js'
import { pi, rand, paint, geo, show, vec } from './art.js'

const cream = '#fff0c9',
  navy = '#1a4e5c',
  timber = '#965332',
  dark = '#653820'

function mosaic(scene) {
  const r = rand(496)
  const tile = texture(1024, 1024, (c) => {
    c.translate(512, 512)
    const ring = (r, w, color) => {
      c.beginPath()
      c.arc(0, 0, r, 0, 2 * pi)
      c.strokeStyle = color
      c.lineWidth = w
      c.stroke()
    }
    ring(379, 252, '#e4ca9f')
    for (const [rad, n] of [
      [285, 66],
      [330, 70],
      [453, 86],
      [488, 92],
    ]) {
      for (let j = 0; j < n; j++) {
        c.rotate((2 * pi) / n)
        c.fillStyle = j % 2 ? '#c57349' : '#cf8965'
        c.fillRect((-0.92 * pi * rad) / n, rad - 13, (1.84 * pi * rad) / n, 26)
      }
    }
    ring(393, 78, '#207370')
    for (let j = 0; j < 46; j++) {
      c.rotate(pi / 23)
      c.beginPath()
      c.moveTo(-24, 392)
      c.lineTo(0, 358)
      c.lineTo(24, 392)
      c.lineTo(0, 427)
      c.fillStyle = cream
      c.fill()
      c.beginPath()
      c.arc(0, 392, 8, 0, pi * 2)
      c.fillStyle = '#da7945'
      c.fill()
    }
    for (let j = 0; j < 22000; j++) {
      const x = r() * 1024 - 512,
        y = r() * 1024 - 512
      if (Math.hypot(x, y) > 505) continue
      c.fillStyle = j % 2 ? '#422b1e26' : '#fff8e639'
      c.fillRect(x, y, 2, 3)
    }
  })
  const disk = show(
    scene,
    new T.PlaneGeometry(6, 6).rotateX(-pi / 2),
    new T.MeshStandardMaterial({ map: tile, alphaTest: 0.5, roughness: 0.94 }),
  )
  disk.position.set(fountain.x, level(fountain.s) + 0.012, -fountain.s)
}
export function parasol(scene, art, x, y, z, accent) {
  const pos = [],
    colors = []
  const n = 16
  const point = (a, d, h) => [x + d * Math.cos(a), y + h, z + d * Math.sin(a)]
  const tri = (a, b, c, tone) => {
    pos.push(...a, ...b, ...c)
    for (let i = 0; i < 3; i++) colors.push(...paint(tone).toArray())
  }
  art.add('rod', dark, x, y + 1.55, z, 0.062, 3.07, 0.062)
  art.add('ball', '#c98438', x, y + 3.045, z, 0.154, 0.191, 0.154)
  for (let j = 0; j < n; j++) {
    const a = (2 * pi * j) / n,
      b = (2 * pi * (j + 1)) / n,
      c = (a + b) / 2
    const color = j % 2 ? cream : accent
    const top = point(a, 0, 3),
      e = point(a, 1.62, 2.37),
      f = point(b, 1.62, 2.37),
      m = point(c, 1.626, 2.327)
    tri(top, e, m, color)
    tri(top, m, f, color)
    const u = point(a, 1.62, 2.26),
      v = point(b, 1.62, 2.26),
      w = point(c, 1.626, 2.16)
    tri(e, u, w, color)
    tri(e, w, m, color)
    tri(m, w, f, color)
    tri(f, w, v, color)
    art.pole(cream, vec(...top), vec(...e), 0.013)
  }
  show(
    scene,
    geo(pos, null, colors),
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }),
    true,
  )
}
function cafe(scene, art, spot, i) {
  const { x, s } = spot,
    y = level(s),
    z = -s
  const { add } = art
  const accent = ['#bc4529', '#287d78', '#284e75'][i]
  parasol(scene, art, x, y, z, accent)
  add('rod', navy, x, y + 0.066, z, 0.53, 0.09, 0.53)
  add('rod', navy, x, y + 0.779, z, 1.26, 0.079, 1.26)
  add('rod', cream, x, y + 0.821, z, 1.224, 0.04, 1.224)
  for (const sign of [-1, 1]) {
    const j = z + sign * 0.99
    for (const dx of [-0.21, 0.21])
      for (const dz of [-0.19, 0.19]) {
        const h = sign * dz > 0 ? 0.944 : 0.481
        add('block', timber, x + dx, y + h / 2, j + dz, 0.052, h, 0.052)
      }
    for (const h of [0.718, 0.868]) add('block', accent, x, y + h, j + sign * 0.198, 0.452, 0.097, 0.053)
    add('block', '#e1a966', x, y + 0.46, j, 0.517, 0.064, 0.479)
    add('rod', cream, x + 0.075, y + 0.852, z + sign * 0.38, 0.236, 0.021, 0.236)
    add('pot', '#b33821', x + 0.075, y + 0.925, z + sign * 0.38, 0.104, 0.137, 0.104)
  }
}
function quay(art) {
  const { add, pole } = art
  const x = center(100)
  for (let i = 0; i < 6; i++) {
    const left = x - 7.5 + 2.5 * i
    let prev = vec(left, 1.662, -100.4)
    for (let k = 1; k <= 12; k++) {
      const t = k / 12,
        end = vec(left + t * 2.5, 1.662 - 0.267 * Math.sin(t * pi), -100.4)
      pole('#a88152', prev, end, 0.021)
      prev = end
    }
  }
  const r = rand(2)
  for (const { x, s } of cargo) {
    for (const [a, b, c] of [
      [-0.41, 0, 0],
      [0.41, 0, 0.09],
      [0, 0.59, 0.05],
    ]) {
      const y = level(s) + b
      add('block', dark, x + a, y + 0.279, -s + c, 0.743, 0.547, 0.685)
      for (let j = 0; j < 4; j++) {
        add('block', j % 2 ? '#cb8d4c' : '#b47c48', x + a, y + 0.084 + 0.145 * j, -s + c, 0.751, 0.119, 0.704)
      }
      for (const side of [-1, 1]) {
        add('block', timber, x + a + side * 0.311, y + 0.289, -s + c, 0.081, 0.58, 0.729)
      }
    }
    for (let j = 0; j < 5; j++)
      add('ring', '#b89764', x + r(-0.041, 0.041), 1.18 + j * 0.064, -s + 0.78, 0.759, 0.69, 0.759)
    const buoy = vec(x + 0.46, 1.798, -s + 0.31)
    for (let i = 0; i < 28; i++) {
      const a = (i * pi) / 14,
        b = ((i + 1) * pi) / 14
      pole(
        (i + 1) % 7 < 3 ? cream : '#e2572b',
        buoy.clone().add(vec(0.367 * Math.cos(a), 0.367 * Math.sin(a), 0)),
        buoy.clone().add(vec(0.367 * Math.cos(b), 0.367 * Math.sin(b), 0)),
        0.081,
      )
    }
  }
}
export function details(scene, art) {
  mosaic(scene)
  terraces.forEach((spot, i) => cafe(scene, art, spot, i))
  quay(art)
}
