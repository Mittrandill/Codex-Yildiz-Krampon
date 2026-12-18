import * as T from 'three'
import { texture } from '../src/coast.js'
import { vec, show, rand, pi } from './art.js'
import { ground } from './route.js'
import { signposts } from './plan.js'

function oak(label, arrow, accent) {
  return texture(768, 192, (c, w, h) => {
    const r = rand(label.charCodeAt(0) * 3)
    const glaze = c.createLinearGradient(0, 0, 0, h)
    for (const [t, color] of [
      [0, '#ebb075'],
      [0.08, '#ac602e'],
      [0.48, '#8a441f'],
      [0.95, '#75361d'],
      [1, '#592912'],
    ])
      glaze.addColorStop(t, color)
    c.fillStyle = glaze
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 540; i++) {
      const x = r(-380, w),
        y = r(0, h),
        length = r(22, 510)
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(
        x + length * 0.45,
        y + r(-15, 12),
        x + length * 0.83,
        y + r(-11, 14),
        x + length,
        y + r(-4, 4),
      )
      c.lineWidth = r(0.65, 3)
      c.strokeStyle = i % 3 ? '#4a200e2a' : '#ffde9036'
      c.stroke()
    }
    for (const [x, y] of [
      [166, 153],
      [583, 31],
    ]) {
      for (let j = 1; j <= 6; j++) {
        c.beginPath()
        c.ellipse(x, y, j * 10, j * 2, 0.04, 0, 2 * pi)
        c.strokeStyle = '#381c0b52'
        c.stroke()
      }
    }
    c.save()
    if (arrow < 0) {
      c.translate(w, 0)
      c.scale(-1, 1)
    }
    c.fillStyle = accent
    c.beginPath()
    if (arrow) {
      c.moveTo(w - 143, 0)
      c.lineTo(w - 43, 96)
      c.lineTo(w - 143, h)
      c.lineTo(w, h)
      c.lineTo(w, 0)
    } else {
      c.rect(17, 0, 13, h)
      c.rect(w - 30, 0, 13, h)
    }
    c.fill()
    c.strokeStyle = '#ffc96f'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(32, 14)
    c.lineTo(arrow ? w - 103 : w - 34, 14)
    if (arrow) c.lineTo(w - 18, 96)
    c.lineTo(arrow ? w - 103 : w - 34, h - 14)
    c.lineTo(32, h - 14)
    c.stroke()
    for (const x of arrow ? [44] : [55, w - 55]) {
      c.fillStyle = '#4e2816'
      c.beginPath()
      c.arc(x, 99, 12, 0, 2 * pi)
      c.fill()
      c.fillStyle = '#f8c878'
      c.beginPath()
      c.arc(x, 95, 8, 0, 2 * pi)
      c.fill()
    }
    c.restore()
    c.font = 'bold ' + (arrow ? 123 : 109) + 'px Georgia, serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineJoin = 'round'
    c.strokeStyle = '#4e2516'
    c.lineWidth = 9
    c.strokeText(label, w / 2 - 36 * arrow, 107, arrow ? 550 : 597)
    c.fillStyle = '#fff2c9'
    c.fillText(label, w / 2 - 36 * arrow, 103, arrow ? 550 : 597)
  })
}

// Both sides of the carved plank share the same tip in world space.
export function plaque(scene, label, at, yaw, w, h, arrow = 0, accent = '#237571', roll = 0) {
  const a = w / 2,
    b = h / 2
  const shape = new T.Shape()
  const trim = 0.037
  shape.moveTo(-a + trim, b)
  shape.lineTo(a - (arrow ? b : trim), b)
  if (arrow) shape.lineTo(a, 0)
  else {
    shape.lineTo(a, b - trim)
    shape.lineTo(a, -b + trim)
  }
  shape.lineTo(a - (arrow ? b : trim), -b)
  shape.lineTo(-a + trim, -b)
  shape.lineTo(-a, -b + trim)
  shape.lineTo(-a, b - trim)
  shape.closePath()
  const geometry = new T.ExtrudeGeometry(shape, {
    depth: 0.066,
    bevelThickness: 0.011,
    bevelSize: 0.012,
    bevelSegments: 1,
  })
  geometry.translate(0, 0, -0.033)
  if (arrow < 0) geometry.rotateY(pi)
  const plank = show(scene, geometry, new T.MeshStandardMaterial({ color: '#994d24' }), true)
  plank.rotation.set(0, yaw, roll, 'YXZ')
  plank.position.copy(at)
  const map = oak(label, arrow, accent)
  for (const side of [1, -1]) {
    const face = new T.ShapeGeometry(shape)
    if (arrow * side < 0) face.rotateZ(pi)
    const { position, uv } = face.attributes
    for (let i = 0; i < position.count; i++)
      uv.setXY(i, 0.5 + position.getX(i) / w, 0.5 + position.getY(i) / h)
    const ink = side === 1 || !arrow ? map : oak(label, -arrow, accent)
    const panel = show(plank, face, new T.MeshStandardMaterial({ map: ink, roughness: 0.87 }))
    if (side === -1) panel.rotation.y = pi
    panel.position.z = side * 0.045
  }
}

export function wayfinding(scene, { add }, plants) {
  const r = rand(117)
  for (const { x, s, labels, yaw = 0, arrow = 0 } of signposts) {
    const y = ground(x, s),
      z = -s,
      top = labels.length > 1 ? 2.05 : 1.8
    const under = top - 0.359 - (labels.length - 1) * 0.464
    add('block', '#834521', x, y + under / 2 - 0.04, z, 0.118, under + 0.08, 0.09)
    if (labels.length > 1) add('block', '#844621', x, y + top - 0.428, z, 0.116, 0.13, 0.076)
    add('block', '#834521', x, y + top + 0.03, z, 0.112, 0.125, 0.081)
    add('block', '#c57b3e', x, y + top + 0.115, z, 0.182, 0.083, 0.182)
    add('tip', '#ac6232', x, y + top + 0.2, z, 0.199, 0.111, 0.199)
    for (const side of [-1, 1]) {
      add('block', '#744225', x, y + 0.34, z + side * 0.063, 0.128, 0.6, 0.024)
    }
    for (let j = 0; j < 3; j++) add('ring', '#e2ab69', x, y + 0.64 + j * 0.027, z, 0.191, 0.276, 0.191)
    for (const [i, label] of labels.entries()) {
      const w = arrow ? (label.length > 5 ? 1.53 : 1.37) : Math.min(2.09, 1.48 + label.length * 0.036)
      const h = arrow ? 0.382 : 0.408
      const middle = y + top - 0.196 - i * 0.464
      const roll = (i ? -0.043 : 0.032) * (arrow || 1)
      // The post joins the underside of the upper blades, leaving the lettering clear.
      const at = vec(x, middle, z)
      plaque(scene, label, at, yaw, w, h, arrow, i ? '#ce6b2d' : '#26706c', roll)
    }
    if (x > 15) continue
    for (let j = 0; j < 6; j++) {
      const u = x + 0.194 * Math.cos(j * 1.047),
        v = s + 0.194 * Math.sin(j * 1.047),
        a = ground(u, v)
      add(
        'stone',
        j % 2 ? '#bb9267' : '#dfbc87',
        u,
        a + 0.044,
        -v,
        0.212,
        r(0.158, 0.253),
        0.211,
        r(),
        r(),
        r(),
      )
    }
    plants.tuft(x, y + 0.206, z, 0.291, plants.greens, false, 12)
    plants.tuft(x, y + 0.31, z, 0.171, ['#ffc638', '#ffe085', '#fff2b3'], true, 7)
  }
}
