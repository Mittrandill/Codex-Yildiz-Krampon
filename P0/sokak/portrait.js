import * as T from 'three'
import sculpt from './yuz.json' with { type: 'json' }
import { ease } from './plan.js'
import { geo, rand } from './art.js'

// Street actors share the same skeleton. Keep the identity independent of the
// hairstyle and clothing so changing an outfit never changes the face.
// jaw, cheek, nose, chin, head width, shoulder width, waist, posture, details
const cast = [
  [-0.38, 0.12, -0.22, -0.36, 1, 1, 1, 0, 'freckles'], // Deniz
  [0.32, 0.76, -0.23, -0.55, 1.02, 0.94, 1.14, 0.02, 'hoops'],
  [-0.42, -0.29, 0.11, 0.49, 0.94, 0.89, 0.9, -0.02, 'spectacles'],
  [0.91, 0.16, 0.73, 0.82, 1.084, 1.17, 1.15, 0.051, 'whiskers'],
  [0.12, -0.43, 0.84, 0.4, 0.96, 1.03, 0.98, 0.049, 'silver'],
  [0.32, 0.74, -0.41, -0.52, 1.063, 0.92, 1.1, -0.024, 'freckles'],
  [0.76, 0.02, 0.41, 0.73, 1.04, 1.12, 1.02, 0.033, 'beard'],
  [-0.3, 0.55, 0.34, -0.48, 0.98, 0.91, 0.97, 0.006, 'hoops'],
  [0.58, -0.4, 0.69, 0.7, 1, 1.03, 0.96, 0.046, 'beard'],
  [0.62, 0.95, 0.39, -0.33, 1.06, 1.12, 1.32, 0.06, 'spectacles'],
  [-0.56, -0.18, 0.45, 0.84, 0.97, 0.96, 0.9, -0.03, 'hoops'],
  [-0.12, 0.37, -0.27, -0.41, 1, 0.94, 0.93, -0.021, 'freckles'],
  [0.5, 0.4, 0.79, 0.78, 1.02, 1.07, 1.08, 0.026, 'whiskers'],
  [-0.14, 0.67, 0.33, -0.4, 1, 0.99, 1.13, 0.02, 'spectacles'],
  [-0.42, 0.12, -0.2, 0.47, 0.94, 0.89, 0.91, -0.02, 'hoops'],
  [0.38, -0.18, 0.85, 0.91, 1.04, 1.13, 0.96, 0.056, 'beard'],
  [-0.44, 0.62, 0.03, -0.67, 0.98, 0.94, 1, 0.007, 'spectacles'],
  [0.74, 0.5, 0.25, 0.31, 1.08, 1.03, 1.18, 0.027, 'silver'],
  [0.33, -0.53, 0.62, 0.71, 0.98, 1.1, 0.94, 0.03, 'whiskers'],
  [-0.38, 0.58, -0.19, -0.41, 0.98, 0.94, 0.91, 0.018, 'hoops'],
  [0.63, 0.56, 0.42, 0.47, 1.03, 1.04, 1.08, 0.03, 'spectacles'],
  [-0.18, 0.45, 0.39, 0.66, 0.96, 0.92, 0.91, 0.027, 'silver'],
  [0.33, 0.24, 0.36, 0.51, 1.03, 1.04, 1.07, 0.01, 'skipper'],
  [0.13, 0.58, -0.12, -0.03, 0.97, 0.93, 1.06, -0.013, 'hoops'],
  [0.62, 0.55, 0.23, 0.17, 1.02, 1.03, 1.24, 0.043, 'silver'],
  [-0.21, 0.32, 0.07, 0.4, 0.95, 0.99, 0.93, 0.026, 'spectacles'],
  [0.45, -0.13, 0.61, 0.6, 1.03, 1.1, 1.14, 0.043, 'beard'],
  [0.18, 0.73, -0.31, -0.46, 1.03, 0.98, 1.08, 0.01, 'hoops'],
  [0.69, 0.24, 0.44, 0.31, 1.03, 1.05, 1.17, 0.034, 'whiskers'],
  [-0.16, 0.43, 0.07, 0.67, 0.96, 0.97, 0.94, 0.026, 'silver'],
  [0.34, 0.65, -0.28, 0.17, 1.05, 0.93, 0.96, -0.014, 'freckles'],
]
export function character(id) {
  const [jaw, cheek, nose, chin, width, shoulders, waist, lean, detail] = cast[id]
  const r = rand(371 + id * 103)
  const eyeX = r(0.063, 0.076),
    eyeY = r(-0.021, -0.011)
  const arch = id === 0 ? 0.01 : r(0.004, 0.014),
    smile = id === 0 ? 0.011 : r(-0.002, 0.016)
  const iris = ['#63341f', '#346054', '#5b3921', '#613c2b', '#596e77', '#806131'][id % 6]
  return { id, jaw, cheek, nose, chin, width, shoulders, waist, lean, detail, eyeX, eyeY, arch, smile, iris }
}

export function sculptHead(style) {
  const vertices = new Float32Array(sculpt.xyz)
  for (const key of ['jaw', 'cheek', 'nose', 'chin']) {
    const delta = sculpt[key]
    for (let i = 0; i < delta.length; i += 2) vertices[delta[i]] += delta[i + 1] * style[key]
  }
  for (let i = 0; i < vertices.length; i++) vertices[i] *= 0.0001
  return geo(vertices, sculpt.triangles)
}

// Sample the triangles once during construction. Lids, brows and lip contours
// then travel with the sculpt, including a change of chin or cheek volume.
function surface(g) {
  const pos = g.attributes.position.array,
    index = g.index.array
  const rows = Array.from({ length: 50 }, () => [])
  const row = (y) => Math.min(49, Math.max(0, Math.floor((y + 0.25) * 100)))
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i] * 3,
      b = index[i + 1] * 3,
      c = index[i + 2] * 3
    if (Math.max(pos[a + 2], pos[b + 2], pos[c + 2]) < 0.03) continue
    const l = row(Math.min(pos[a + 1], pos[b + 1], pos[c + 1]))
    const h = row(Math.max(pos[a + 1], pos[b + 1], pos[c + 1]))
    for (let j = l; j <= h; j++) rows[j].push(i)
  }
  return (x, y) => {
    for (const i of rows[row(y)]) {
      const a = index[i] * 3,
        b = index[i + 1] * 3,
        c = index[i + 2] * 3
      const u = pos[b] - pos[a],
        v = pos[b + 1] - pos[a + 1],
        s = pos[c] - pos[a],
        t = pos[c + 1] - pos[a + 1]
      const area = u * t - s * v
      if (area <= 0) continue
      const dx = x - pos[a],
        dy = y - pos[a + 1]
      const p = (dx * t - s * dy) / area,
        q = (u * dy - dx * v) / area
      if (p >= -1e-5 && q >= -1e-5 && p + q <= 1.00001)
        return pos[a + 2] + p * (pos[b + 2] - pos[a + 2]) + q * (pos[c + 2] - pos[a + 2])
    }
    return 0
  }
}

export function portrait({ head, skin, hair, light, paint, eyes, seam, oval }, style) {
  const skull = sculptHead(style)
  paint(head, skin, skull)
  const z = surface(skull)
  const { position: p, color: tint } = skull.attributes
  const color = new T.Color(),
    cheek = new T.Color('#c25137'),
    beard = new T.Color(hair)
  const { id, eyeX, eyeY, detail } = style
  const r = rand(938 * id + 323)
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(p.getX(i)),
      y = p.getY(i),
      front = ease(0, 0.104, p.getZ(i))
    const patch = (u, v, w, h) => Math.exp(-(((x - u) / w) ** 2 + ((y - v) / h) ** 2))
    const flush = 0.24 * patch(0.109, -0.061, 0.058, 0.036) + 0.23 * patch(0, -0.082, 0.027, 0.017)
    const socket = 0.31 * patch(eyeX, eyeY + 0.008, 0.055, 0.029) + 0.17 * patch(0, -0.087, 0.038, 0.009)
    const base = 0.72 + 0.39 * ease(-0.215, -0.148, y) - 0.38 * ease(0.026, 0.17, y)
    color
      .set(skin)
      .lerp(cheek, flush * front)
      .multiplyScalar(base * (1 - socket * front))
    if (detail === 'beard' || detail === 'whiskers') {
      const edge = -0.146 + 0.09 * ease(0.066, 0.174, x)
      const shade = ease(edge + 0.014, edge - 0.009, y) * (0.87 + r(-0.1, 0.1))
      color.lerp(beard, shade * (detail === 'beard' ? 0.93 : 0.3))
    }
    tint.setXYZ(i, color.r, color.g, color.b)
  }
  function ribbon(parent, ink, samples, at) {
    const pos = [],
      tri = []
    for (let j = 0; j <= samples; j++) {
      const k = j * 2
      for (const d of [-1, 1]) pos.push(...at(j / samples, d))
      if (j) tri.push(k - 2, k, k - 1, k - 1, k, k + 1)
    }
    paint(parent, ink, geo(pos, tri))
  }
  const half = id === 0 ? 0.036 : r(0.029, 0.036),
    open = id === 0 ? 0.017 : r(0.012, 0.018)
  const slope = id === 0 ? 0.002 : r(-0.002, 0.004)
  const browColor = light(hair, 0.59)
  for (const side of [-1, 1]) {
    const ear = side * 0.178
    oval(head, skin, ear, -0.043, 0.002, 0.033, 0.057, 0.032, side * 0.13)
    oval(head, light(skin, 0.64), ear * 1.067, -0.043, 0.021, 0.013, 0.032, 0.015)
    oval(head, light(skin, 0.9), ear * 1.053, -0.051, 0.029, 0.007, 0.021, 0.011)
    if (detail === 'hoops' || detail === 'silver') {
      const g = new T.TorusGeometry(0.017, 0.0036, 6, 18)
        .rotateY(side * 0.48)
        .translate(ear * 1.04, -0.099, 0.01)
      paint(head, '#f5b44b', g)
      oval(head, '#fff0b5', ear * 1.04, -0.084, 0.019, 0.006, 0.006, 0.006)
    }
    const eye = new T.Group(),
      cx = eyeX * side,
      cy = eyeY
    eye.position.set(cx, cy, z(cx, cy))
    eyes.push(eye)
    // Almond-shaped sclera follows the socket. A curved iris and upper lash
    // share the same local origin for the blink.
    const lid = (u, d) => d * open * (1 - u * u) * (d === 1 ? 1.11 : 0.83) + side * u * slope
    const depth = (u, v) => z(cx + u * half, cy + v) - eye.position.z + 0.003 + 0.005 * (1 - u * u)
    ribbon(eye, '#ffeacd', 24, (t, d) => {
      const u = 2 * t - 1,
        v = lid(u, d)
      return [half * u, v, depth(u, v)]
    })
    for (const [radius, col, bias] of [
      [0.0168, '#35211f', 0.0011],
      [0.0141, style.iris, 0.002],
      [0.0094, '#181822', 0.003],
    ]) {
      ribbon(eye, col, 20, (t, d) => {
        const a = (2 * t - 1) * radius,
          x = a - side * 0.0017,
          u = x / half
        const v = d * Math.sqrt(Math.max(0, radius * radius - a * a)) + 0.003
        const y = T.MathUtils.clamp(v, lid(u, -1), lid(u, 1))
        return [x, y, depth(u, y) + bias]
      })
    }
    const glint = depth(0.17, 0.006) + 0.001
    oval(eye, '#fffefa', 0.006, 0.006, glint + 0.0035, 0.0037, 0.0039, 0.002)
    oval(eye, '#d29351', -0.006, -0.006, depth(-0.17, -0.006) + 0.0026, 0.0024, 0.0016, 0.0015)
    for (const d of [-1, 1]) {
      ribbon(eye, d === 1 ? '#362027' : light(skin, 0.54), 22, (t, b) => {
        const u = 2 * t - 1,
          v = lid(u, d)
        const w = (d === 1 ? 0.0028 : 0.0013) * Math.sin(t * Math.PI) ** 0.46
        return [half * u, v + b * w, depth(u, v) + 0.0034]
      })
    }
    const arch = style.arch + (side === 1 ? 0.0025 : 0)
    const thick = style.jaw > 0.45 ? 0.0088 : 0.0068
    ribbon(head, browColor, 18, (t, d) => {
      const k = side === 1 ? t : 1 - t
      const x = side * (eyeX - 0.041 + k * 0.09)
      const y =
        cy +
        0.04 +
        arch * Math.sin(k * Math.PI) -
        0.003 * k +
        d * thick * (1 - k * 0.56) * Math.sin(k * Math.PI) ** 0.31
      return [x, y, z(x, y) + 0.0019]
    })
    const nose = side * (0.015 + 0.003 * style.nose)
    oval(head, light(skin, 0.32), nose, -0.082, z(nose, -0.082), 0.0052, 0.0027, 0.0027, side * 0.17)
    if (detail === 'freckles') {
      for (let n = 0; n < 14; n++) {
        const x = side * r(0.044, 0.126),
          y = r(-0.075, -0.046),
          d = r(0.0012, 0.0034)
        oval(head, light(skin, r(0.38, 0.72)), x, y, z(x, y) + 0.0005, d, d * 0.84, 0.0018)
      }
    }
    if (detail === 'spectacles' || detail === 'silver') {
      const frame = detail === 'silver' ? '#bf924c' : '#41292a'
      const y = cy - 0.005
      const rim = new T.TorusGeometry(0.048, 0.0047, 6, 30)
        .scale(1, 0.89, 1)
        .rotateY(side * 0.24)
        .translate(cx, y, 0.204)
      paint(head, frame, rim)
      seam(
        head,
        frame,
        0.004,
        [cx + side * 0.045, y + 0.004, 0.193],
        [side * 0.159, y + 0.016, 0.113],
        [side * 0.181, -0.006, 0.017],
      )
      oval(head, '#e7bc6b', cx + side * 0.046, y + 0.005, 0.194, 0.006, 0.006, 0.005)
      if (side === 1)
        seam(head, frame, 0.004, [-cx + 0.045, cy, 0.216], [0, cy + 0.009, 0.22], [cx - 0.045, cy, 0.216])
    }
  }
  const span = r(0.038, 0.051),
    mouth = -0.124 - 0.005 * style.chin
  const lip = new T.Color(skin).lerp(new T.Color('#9c3c36'), 0.52)
  const line = (u) => mouth + style.smile * u * u + 0.002 * u
  for (const [d, col] of [
    [1, lip.clone().multiplyScalar(0.75)],
    [-1, lip],
    [0, light(skin, 0.16)],
  ]) {
    ribbon(head, col, 32, (t, b) => {
      const u = 2 * t - 1,
        x = u * span
      const h = d === 1 ? 0.006 + 0.003 * Math.sin(2 * Math.PI * t) ** 2 : 0.008
      const y = line(u) + (d ? (b + d) * h * 0.5 : b * 0.00185) * (1 - u * u) ** 0.45
      return [x, y, z(x, y) + (d ? 0.0018 + 0.002 * (1 - u * u) : 0.0051)]
    })
  }
  if (detail === 'whiskers' || detail === 'beard') {
    for (const side of [-1, 1]) {
      ribbon(head, light(hair, 0.85), 22, (t, b) => {
        const u = side === 1 ? t : 1 - t,
          x = side * (0.001 + (detail === 'beard' ? 0.059 : 0.069) * u)
        const y =
          mouth +
          0.021 -
          0.025 * u * u +
          b * (detail === 'beard' ? 0.008 : 0.013) * Math.sin(Math.PI * u) ** 0.56
        return [x, y, z(x, y) + 0.0049]
      })
    }
  }
}
