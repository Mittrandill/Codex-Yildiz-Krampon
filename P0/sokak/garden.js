import * as T from 'three'
import { texture } from '../src/coast.js'
import { vec, pi, rand, sample, paint, geo, show } from './art.js'

// Paint individual leaves, petals and stems on a shared cutout atlas. Colour and
// lighting vary across a crown, each cluster keeps its own branch attachment.
function leaves() {
  const r = rand(290)
  const atlas = texture(2048, 512, (c) => {
    for (let type = 0; type < 4; type++) {
      c.save()
      c.translate(512 * type, 0)
      c.beginPath()
      c.rect(0, 0, 512, 512)
      c.clip()
      function leaf(x, y, w, h, a, v) {
        c.save()
        c.translate(x, y)
        c.rotate(a)
        c.beginPath()
        c.moveTo(0, 0)
        c.quadraticCurveTo(w, -h * 0.53, 0, -h)
        c.quadraticCurveTo(-w, -h * 0.43, 0, 0)
        c.fillStyle = 'rgb(' + v + ' ' + v + ' ' + v + ')'
        c.fill()
        c.beginPath()
        c.moveTo(0, 0)
        c.quadraticCurveTo(w, -h * 0.53, 0, -h)
        c.fillStyle = '#fff3'
        c.fill()
        c.restore()
      }
      if (type <= 1) {
        for (let j = 0; j < (type ? 112 : 360); j++) {
          const a = r(0, 2 * pi),
            d = 186 * Math.sqrt(r()),
            x = 256 + d * Math.sin(a),
            y = 256 + d * Math.cos(a)
          const lum = r(128, 245) + 0.14 * (234 - y)
          if (type === 0) leaf(x, y, r(15, 42), r(30, 75), r(-1.95, 1.95), lum)
          else {
            for (let k = 0; k < 3; k++) leaf(x, y, r(29, 53), r(20, 44), a + k * 2.094, lum + r(-22, 16))
            c.fillStyle = '#fff'
            c.fillRect(x - 2, y - 2, 5, 6)
          }
        }
      } else if (type === 2) {
        for (let j = 0; j < 125; j++)
          leaf(r(107, 405), 513, r(5, 19), r(110, 515), r(-0.43, 0.43), r(130, 265))
      } else
        for (let k = 0; k < 14; k++) {
          const x = r(67, 457),
            y = r(59, 382)
          c.lineWidth = 4
          c.strokeStyle = '#736b4d'
          c.beginPath()
          c.moveTo(256, 517)
          c.quadraticCurveTo(x + 17, y + 138, x, y)
          c.stroke()
          for (let j = 0; j < 8; j++) leaf(x, y, 26, r(34, 53), (j * pi) / 4, 255)
          c.fillStyle = '#bd6d24'
          c.beginPath()
          c.arc(x, y, 14, 0, pi * 2)
          c.fill()
        }
      c.restore()
    }
  })
  atlas.anisotropy = 2
  return atlas
}
export function garden(scene, art, clock) {
  const r = rand(147)
  const groups = new Map()
  const { add, pole } = art
  const greens = ['#789b3e', '#94a742', '#537535', '#587b29', '#395e30', '#a4b547']
  const pinks = ['#ed226d', '#ff398c', '#e02057', '#ee4372', '#b51451']
  function cluster(type, col, x, y, z, w, h, angle, tilt, v = 1) {
    const key = Math.floor(-z / 24) + ':' + Math.floor(x / 28)
    if (!groups.has(key)) groups.set(key, { pos: [], idx: [], colors: [], uv: [], normal: [], weight: [] })
    const { pos, idx, colors, uv, normal, weight } = groups.get(key)
    const k = pos.length / 3,
      s = Math.sin(angle),
      c = Math.cos(angle),
      a = Math.sin(tilt),
      b = Math.cos(tilt)
    const light = paint(col, v)
    for (const [u, t] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      const dx = w * (u - 0.5),
        dy = h * (t - 0.5)
      pos.push(x + c * dx + s * dy * a, y + dy * b, z - s * dx + c * dy * a)
      uv.push((type + 0.003 + u * 0.994) / 4, t)
      const f = type >= 2 ? 0.31 + t * 0.85 : 0.8 + 0.32 * t
      colors.push(light.r * f, light.g * f, light.b * f)
      normal.push(0.37 * s, 0.83, 0.37 * c)
      weight.push(t * Math.min(0.096, w * 0.063))
    }
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  function tuft(x, y, z, radius, hue, flowers = false, n = 14) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        t = Math.sqrt(r()) * 0.74,
        h = r(-0.44, 0.55),
        size = r(1.04, 1.68) * radius
      cluster(
        +flowers,
        sample(r, hue),
        x + radius * t * Math.sin(a),
        y + h * radius,
        z + radius * t * Math.cos(a),
        size,
        size * 0.86,
        a + r(-0.67, 0.67),
        r(-1.2, 1.2),
        1.14 + h * 0.55,
      )
    }
  }
  function climber(x, y, z, height, side = 1) {
    let a = vec(x, y, z)
    for (let i = 0; i < height; i += 0.45) {
      const b = vec(x + side * r(0, 0.25), y + i + 0.45, z + Math.sin(i * 2) * 0.18)
      pole('#673e26', a, b, 0.056)
      a = b
      if (i > 0.86) {
        tuft(a.x, a.y, a.z, 0.43, greens, false, 7)
        tuft(a.x + side * 0.24, a.y, a.z + 0.15, 0.33, pinks, true, 7)
      }
    }
    for (let i = -4; i <= 4; i++) {
      const h = height - 0.15 * Math.abs(i) + r(-0.12, 0.29)
      tuft(x, y + h, z + i * 0.38, 0.63, greens, false, 9)
      tuft(x + 0.34 * side, y + h - 0.14, z + i * 0.38, 0.51, pinks, true, 9)
    }
  }
  function grass(x, y, z, scale = 1) {
    const a = r(0, pi),
      h = r(0.22, 0.47) * scale
    const c = sample(r, ['#bdba48', '#b3b946', '#a5b534', '#8f9e34', '#7d942f', '#d8bd5e'])
    for (let i = 0; i < 3; i++) cluster(2, c, x, y + h * 0.47, z, h * 1.63, h, a + i * 1.047, r(-0.17, 0.17))
    if (r() < 0.35)
      cluster(
        3,
        sample(r, ['#fbdc58', '#fffce2', '#ffd21a', '#e45636', '#c5b3ff']),
        x,
        y + h * 0.67,
        z,
        h * 1.35,
        h * 1.58,
        a,
        0,
      )
  }
  function cypress(x, y, z, h, far = false) {
    add('rod', '#65442c', x, y + h * 0.28, z, h * 0.049, h * 0.59, h * 0.049)
    for (let i = 0; i < (far ? 5 : 11); i++) {
      const f = i / (far ? 5 : 11),
        w = h * (0.104 - 0.076 * f)
      const greens = ['#2c573e', '#325a36', '#446c3b', '#294536', '#2f5624']
      tuft(x + 0.2 * f, y + h * (0.24 + 0.74 * f), z, w, greens, false, far ? 5 : 12)
      add(
        'ball',
        sample(r, greens),
        x + 0.2 * f,
        y + h * (0.24 + 0.74 * f),
        z,
        w * 1.35,
        h * 0.25,
        w * 1.33,
        0,
        0,
        0,
        !far,
      )
    }
  }
  function pine(x, y, z, h, fruit = false) {
    const a = vec(x, y - 0.6, z),
      b = vec(x + 0.034 * h, y + 0.42 * h, z - 0.04 * h)
    const bend = a.clone().lerp(b, 0.61)
    bend.x += Math.sin(x * 7) * h * 0.033
    bend.z += Math.cos(z * 4) * h * 0.023
    pole('#735440', a, bend, h * 0.027)
    pole('#715338', bend, b, h * 0.024)
    for (let i = 0; i < 5; i++) {
      const t = 1.256 * i
      pole(
        '#674127',
        a.clone().add(vec(0.061 * h * Math.sin(t), 0.54, 0.061 * h * Math.cos(t))),
        bend,
        h * 0.012,
      )
    }
    for (let i = 0; i < 8; i++) {
      const t = i * 2.4,
        dx = h * 0.254 * Math.cos(t),
        dz = h * 0.254 * Math.sin(t)
      const c = vec(b.x + dx * 0.59, b.y + h * r(0.12, 0.29), b.z + dz * 0.6)
      const e = vec(b.x + dx, y + h * r(0.72, 0.94), b.z + dz)
      const fork = b.clone().lerp(bend, 0.52 + 0.31 * Math.cos(t))
      pole('#684324', fork, c, h * 0.0142)
      pole('#755237', c, e, h * 0.007)
      const colors = fruit ? greens : ['#3d6333', '#718337', '#557432', '#7c923d', '#9fa845', '#375f37']
      tuft(e.x, e.y, e.z, h * 0.193, colors, false, 27)
      tuft(c.x, c.y + 0.081 * h, c.z, h * 0.17, colors, false, 14)
      if (fruit)
        for (let j = 0; j < 11; j++) {
          const f = vec(e.x + r(-0.69, 0.69), e.y - r(0.04, 0.66), e.z + r(-0.78, 0.78))
          add('ball', sample(r, ['#ff9711', '#ffbc1e', '#f3850e']), f.x, f.y, f.z, 0.141, 0.147, 0.141)
        }
    }
    for (let i = 0; i < 5; i++) {
      const t = 1.256 * i + 0.53
      const tip = vec(
        b.x + h * 0.192 * Math.sin(t),
        y + h * (0.557 + 0.1 * Math.cos(2 * t)),
        b.z + h * 0.191 * Math.cos(t),
      )
      pole('#77512c', b.clone().lerp(bend, 0.18), tip, h * 0.0053)
      tuft(tip.x, tip.y, tip.z, h * 0.103, greens, false, 8)
    }
    tuft(b.x, y + 0.98 * h, b.z, h * 0.22, greens, false, 28)
  }
  function planter(x, y, z, k = 1) {
    add('pot', '#b65b36', x, y + 0.207 * k, z, 0.54 * k, 0.444 * k, 0.54 * k)
    add('ring', '#d87a4a', x, y + 0.404 * k, z, 0.58 * k, 0.58 * k, 0.58 * k)
    tuft(x, y + 0.58 * k, z, 0.342 * k, greens, false, 10)
    tuft(
      x,
      y + 0.76 * k,
      z,
      0.226 * k,
      sample(r, [pinks, ['#fff5bf', '#fffeda'], ['#ff4528', '#f7894a']]),
      true,
      8,
    )
  }
  function finish() {
    const map = leaves()
    const mat = new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: 0.44, vertexColors: true })
    mat.onBeforeCompile = (s) => {
      s.uniforms.time = clock
      s.vertexShader =
        'uniform float time;attribute float weight;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        transformed.x+=weight*(sin(time*1.93+position.x*.71+position.z)+.43*sin(time*3.1+position.y*2.));
        transformed.z+=weight*.61*cos(time*1.63+position.z);
      `,
        )
      // Broad translucency: leaves on the far side of a branch pick up skylight too.
      s.fragmentShader = s.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        `
        #include <normal_fragment_begin>
        normal*=faceDirection;
      `,
      )
    }
    for (const { pos, idx, colors, uv, normal, weight } of groups.values()) {
      const g = geo(pos, idx, colors, uv)
      g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
      g.setAttribute('weight', new T.Float32BufferAttribute(weight, 1))
      show(scene, g, mat, true)
    }
    groups.clear()
  }
  return { tuft, climber, grass, cypress, pine, planter, finish, greens, pinks }
}
