import * as T from 'three'
import { pi, rand, vec } from './art.js'

// Sweep flattened locks along their growth direction. A painted highlight
// runs from the part to the turn of each lock, then falls off at the tip.
export function hairStyle({ head, hair, paint, seam, oval, light }, hero, variant) {
  const r = rand(399 + variant)
  const pigment = new T.Color(hair)
  const lightBrown = pigment.clone().lerp(new T.Color('#b96437'), hero ? 0.027 : 0.019)
  const style = hero ? 'waves' : ['crop', 'tied', 'curly', 'bob', 'waves', 'braid'][variant % 6]
  const tied = style === 'braid' || style === 'tied'
  const short = style === 'crop'
  const curl = style === 'curly'
  function lock(points, radius, aspect, shade) {
    const curve = new T.CatmullRomCurve3(points.map((p) => vec(...p)))
    const steps = hero ? 10 : 7,
      sides = hero ? 8 : 6
    const pos = [],
      indices = [],
      tints = []
    let side
    const tone = lightBrown.clone().multiplyScalar(shade)
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        p = curve.getPoint(t),
        tangent = curve.getTangent(t)
      const out = p
        .clone()
        .sub(vec(0, 0.034, -0.023))
        .normalize()
      const across = vec().crossVectors(tangent, out)
      if (across.lengthSq() < 0.02) across.copy(side ?? vec(1, 0, 0))
      across.normalize()
      if (side && side.dot(across) < 0) across.negate()
      side = across
      const normal = vec().crossVectors(across, tangent).normalize()
      const w = radius * (0.025 + Math.pow(Math.sin(0.36 + 2.78 * t), 0.78) * (1 - 0.31 * t))
      for (let j = 0; j < sides; j++) {
        const a = (j * 2 * pi) / sides
        const v = p
          .clone()
          .addScaledVector(across, w * Math.sin(a))
          .addScaledVector(normal, w * aspect * Math.cos(a))
        pos.push(...v.toArray())
        const lum =
          (0.7 + 0.66 * Math.cos(a) + 0.29 * Math.cos(3 * a + 0.3)) * (0.5 + 0.86 * Math.sin(2.83 * t))
        tints.push(...tone.clone().multiplyScalar(Math.max(0.42, lum)).toArray())
        if (i) {
          const u = i * sides + j,
            b = i * sides + ((j + 1) % sides)
          indices.push(u - sides, b - sides, u, u, b - sides, b)
        }
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    paint(head, hair, g)
    g.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
  }
  const count = hero ? 24 : 16
  for (let j = 0; j < count; j++) {
    const a = 1.07 + (j * 4.16) / (count - 1)
    const len =
      style === 'bob'
        ? 0.22
        : short || curl
          ? 0.045
          : tied
            ? 0.094
            : 0.047 + Math.max(0, -Math.cos(a)) * 0.107 + r(-0.035, 0.025)
    const point = (a, y, f) => [f * 0.207 * Math.sin(a), y, -0.02 + f * 0.211 * Math.cos(a)]
    const spin = tied ? (pi - a) * 0.56 : r(-0.25, 0.017)
    lock(
      [
        point(a - 0.31, 0.188, 0.57),
        point(a - 0.19, 0.142, 0.89),
        point(a, 0.073, 1),
        point(a + spin, 0.024 - len * 0.48, 0.933),
        point(a + spin + 0.1, -len, 0.808),
      ],
      r(0.057, 0.074),
      0.56,
      r(0.72, 1.26),
    )
    if (hero || style === 'bob')
      lock(
        [
          point(a - 0.55, 0.197, 0.62),
          point(a - 0.22, 0.209, 0.79),
          point(a, 0.133, 1.01),
          point(a + 0.17, 0.039, 1.046),
          point(a + 0.07 + r(-0.14, 0.14), -0.023 + r(-0.037, 0.028), 0.977),
        ],
        r(0.038, 0.062),
        0.61,
        r(0.88, 1.42),
      )
  }
  if (curl) {
    for (let j = 0; j < 32; j++) {
      const a = j * 2.4,
        f = Math.sqrt(j / 32)
      oval(
        head,
        light(hair, r(0.72, 1.43)),
        Math.sin(a) * 0.17 * f,
        0.241 - 0.106 * f * f,
        0.183 * f * Math.cos(a),
        0.066,
        0.077,
        0.069,
        0.4 * a,
      )
    }
  } else {
    const n = hero ? 19 : 12
    for (let j = 0; j < n; j++) {
      const d = j < n * 0.68 ? -1 : 1,
        f = d < 0 ? j / (n * 0.68) : (j - n * 0.68) / (n * 0.32)
      const x = 0.052 + d * (0.015 + 0.138 * f),
        z = 0.205 - 2.49 * x * x,
        tip = (short || tied ? 0.112 : 0.081) + r(-0.025, 0.048)
      const crown = short ? 0.237 : r(0.221, 0.268)
      lock(
        [
          [0.052 + d * 0.058 * f, 0.175, -0.112],
          [0.056 + d * 0.113 * f, crown - 0.049 * f, 0.013],
          [x - d * 0.039, crown - 0.022 - 0.075 * f, z - 0.048],
          [x, 0.148 - 0.037 * f, z + 0.023],
          [x + d * 0.047, tip - 0.019 * f, z - 0.017 - 0.066 * f],
        ],
        r(0.038, 0.066),
        0.74,
        r(0.72, 1.47),
      )
    }
    if (!short)
      for (let j = 0; j < 5; j++) {
        const x = -0.012 * j
        lock(
          [
            [x, 0.193, -0.11],
            [x + 0.048, 0.273, 0.037],
            [x - 0.018, 0.241, 0.148],
            [x - 0.122, 0.137, 0.147],
            [x - 0.118, 0.072 + r(-0.037, 0.038), 0.114],
          ],
          0.023,
          0.7,
          r(0.8, 1.41),
        )
      }
  }
  if (tied) {
    const band = '#d67b35'
    oval(head, band, 0, 0.186, -0.21, 0.08, 0.069, 0.071)
    for (let j = 0; j < 7; j++) {
      const a = (j * pi * 2) / 7
      lock(
        [
          [0, 0.171, -0.19],
          [0.073 * Math.sin(a), 0.22 + 0.058 * Math.cos(a), -0.291],
          [0.071 * Math.sin(a), 0.133, -0.347 + 0.066 * Math.cos(a)],
          [0.045 * Math.sin(a) + 0.037, -0.048, -0.361 + 0.049 * Math.cos(a)],
          [0.041 * Math.sin(a) + 0.016, -0.184, -0.406 + 0.031 * Math.cos(a)],
        ],
        0.071,
        0.84,
        r(0.74, 1.29),
      )
    }
    if (style === 'braid') oval(head, band, 0.036, -0.12, -0.372, 0.052, 0.018, 0.068)
  }
  if (hero) {
    for (let j = 0; j < 12; j++) {
      const x = 0.047 - 0.014 * j
      seam(
        head,
        light(lightBrown, 1.64 + 0.5 * Math.sin(j)),
        0.0018,
        [x, 0.22, -0.087],
        [x + 0.019, 0.253 + 0.016 * Math.sin(0.43 * j), 0.046],
        [x - 0.043, 0.218, 0.164],
        [x - 0.082, 0.134, 0.191 - 1.1 * (x - 0.082) ** 2],
      )
    }
  }
}
