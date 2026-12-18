import * as T from 'three'
import { texture } from '../src/coast.js'
import { vec, show, rand, sample, pi } from './art.js'
import { ground, navigable } from './route.js'
import { roads } from './roads.js'
import { farmBeds, courts, lots, shore, seats, palms, volleyball } from './plan.js'
import { lamp, bunting } from './lane.js'
import { strip } from './terrain.js'
import { wayfinding, plaque } from './wayfinding.js'
import { parasol } from './details.js'

const cream = '#fff2cc',
  timber = '#8f5029',
  blue = '#176375'
function bench({ add }, x, s, side = 1) {
  const y = ground(x, s)
  for (const d of [-1, 1]) {
    add('block', blue, x + d * 0.899, y + 0.24, -s, 0.088, 0.55, 0.395)
    add('block', blue, x + d * 0.899, y + 0.598, -s + 0.23 * side, 0.075, 0.903, 0.075)
  }
  for (let j = 0; j < 4; j++) {
    add('block', timber, x, y + 0.514, -s - 0.209 + 0.14 * j, 2.353, 0.063, 0.126)
    if (j < 3) add('block', timber, x, y + 0.69 + 0.145 * j, -s + 0.223 * side, 2.353, 0.128, 0.053)
  }
}
function pitch(scene, art) {
  const { add } = art
  const x = -85,
    s = 49.5,
    y = ground(x, s)
  const chalk = texture(1536, 960, (c, w, h) => {
    const r = rand(92)
    c.strokeStyle = '#fff1d2e6'
    c.lineWidth = 6
    c.strokeRect(7, 7, w - 14, h - 14)
    c.beginPath()
    c.moveTo(w / 2, 7)
    c.lineTo(w / 2, h - 7)
    c.stroke()
    c.beginPath()
    c.arc(w / 2, h / 2, 156, 0, pi * 2)
    c.stroke()
    for (let i = 0; i < 2; i++) {
      c.strokeRect(i ? w - 247 : 7, 205, 240, h - 410)
      c.beginPath()
      c.arc(i ? w - 164 : 164, h / 2, 8, 0, pi * 2)
      c.stroke()
    }
    c.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 50000; i++) c.fillRect(r(0, w), r(0, h), r(0.27, 3.78), r(0.5, 4.2))
  })
  const lines = show(
    scene,
    new T.PlaneGeometry(34, 20.8).rotateX(-pi / 2),
    new T.MeshStandardMaterial({ map: chalk, alphaTest: 0.31 }),
  )
  lines.position.set(x, y + 0.018, -s)
  for (const d of [-1, 1]) {
    for (const q of [-1, 1]) {
      add(
        'stone',
        '#b49d84',
        x + d * 16.87,
        y + 0.179,
        -s + q * 2.1,
        0.567,
        0.51,
        0.494,
        0.21,
        d * 0.75,
        0.089,
      )
      add('stone', '#eee3cb', x + d * 16.87, y + 0.364, -s + q * 2.1, 0.339, 0.23, 0.403, 0.32, q * 1.5, 0.17)
      for (let n = 0; n < 3; n++) {
        const xx = x + d * (17.16 + n * 0.84)
        add('tip', '#eb6528', xx, y + 0.171, -s + q * 9.536, 0.263, 0.408, 0.263)
        add('rod', cream, xx, y + 0.184, -s + q * 9.536, 0.179, 0.059, 0.179)
      }
    }
  }
  for (let i = 0; i <= 20; i++) {
    const xx = x - 20 + i * 2
    add('rod', blue, xx, y + 1.621, -36.36, 0.103, 3.512, 0.103)
    if (i < 20) {
      for (let j = 0; j < 14; j++)
        add('block', '#607267', xx + 1, y + 0.2 + j * 0.223, -36.36, 2, 0.012, 0.012)
      for (let j = 1; j < 10; j++)
        add('block', '#607267', xx + j * 0.2, y + 1.662, -36.36, 0.012, 2.94, 0.012)
    }
  }
  for (const xx of [-101, -69]) {
    add('rod', blue, xx, y + 4.15, -35.68, 0.212, 8.3, 0.212)
    for (let i = -1; i <= 1; i++) {
      add('block', blue, xx + i * 0.66, y + 8.12, -35.71, 0.63, 0.585, 0.258, -0.43)
      add('block', cream, xx + i * 0.66, y + 8.033, -35.87, 0.53, 0.46, 0.108, -0.43)
    }
  }
  for (let i = 0; i < 5; i++) bench(art, -91 + i * 2.89, 35.33, 1)
}
function farm(scene, art, plants, tiles) {
  const r = rand(522),
    { add, pole } = art
  for (const [j, [x, b, s, t]] of farmBeds.entries()) {
    strip(scene, tiles.dust, x, b, s, t, 4, 0.025)
    for (const u of [x, b])
      for (let a = s; a < t; a += 0.5) {
        const y = ground(u, a + 0.25),
          rot = Math.atan((ground(u, a + 0.5) - ground(u, a)) / 0.5)
        add('block', timber, u, y + 0.105, -a - 0.25, 0.102, 0.206, 0.524, rot)
      }
    for (let k = 0; k < 20; k++) {
      const u = x + 0.74 + 1.48 * (k % 2),
        v = s + 0.517 + Math.floor(k / 2) * 0.982,
        y = ground(u, v)
      const h = j % 2 ? 0.613 : 1.233
      pole('#b48851', vec(u, y, -v), vec(u, y + h, -v), 0.025)
      for (let q = 0; q < 3; q++) {
        plants.tuft(u, y + 0.287 + q * 0.239 * h, -v, 0.34, plants.greens, false, 6)
        for (let n = 0; n < 4; n++) {
          const a = 1.57 * n + r(-0.32, 0.32)
          add(
            'ball',
            sample(r, j % 2 ? ['#ed9b27', '#fca029'] : ['#cc391b', '#eb4321', '#e96829']),
            u + 0.301 * Math.cos(a),
            y + 0.216 + q * 0.268 * h,
            -v + 0.307 * Math.sin(a),
            0.146,
            0.177,
            0.139,
          )
        }
      }
    }
  }
  const x = -69,
    s = 6.56,
    y = ground(x, s)
  for (const d of [-1, 1]) add('rod', blue, x + d * 2.088, y + 1.387, -s, 0.12, 2.77, 0.12)
  add('block', blue, x, y + 2.71, -s, 4.83, 0.175, 2.487, -0.11)
  add('block', timber, x, y + 1.18, -s + 0.757, 4.359, 2.375, 0.113)
  for (let i = 0; i < 24; i++)
    add(
      'block',
      i % 2 ? timber : '#c77639',
      x + (i - 11.5) * 0.175,
      y + 1.234,
      -s + 0.659,
      0.162,
      2.36,
      0.088,
    )
  plaque(scene, 'Yelburnu Durağı', vec(x, y + 2.291, -s - 1.18), pi, 2.08, 0.405)
  bench(art, x, s, 1)
  for (let i = 0; i < 18; i++) {
    const u = -108 + 2.1 * i
    add('block', timber, u, ground(u, 4.91) + 0.547, -4.91, 0.127, 1.148, 0.134)
    if (i < 17)
      for (const h of [0.386, 0.827])
        add('block', '#b37d4e', u + 1.05, ground(u, 4.91) + h, -4.91, 2.111, 0.119, 0.112)
    if (i % 2 === 0 && !navigable(u, 1.72, 1.06))
      plants.pine(u, ground(u, 1.72) - 0.15, -1.72, r(4.2, 5.9), true)
  }
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const u = -105 + i * 6.01,
        v = 30.24 + j * 2.21
      const a = ground(u, v)
      if (j === 0) plants.cypress(u, a - 0.32, -v, r(4, 6.9))
      else plants.tuft(u, a + 0.488, -v, 0.93, plants.greens)
    }
}
function beach(scene, art, plants) {
  const { add } = art,
    r = rand(71)
  for (const [i, [a, b, s]] of courts.entries()) {
    const x = (a + b) / 2
    const tone = ['#cd4a33', '#287983', '#d4962c'][i]
    parasol(scene, art, x, ground(x, s + 2), -s - 2, tone)
    for (const d of [-1, 1]) {
      const xx = x + d * 1.086,
        v = s + 3.396,
        y = ground(xx, v)
      for (let j = -3; j <= 3; j++) {
        add('block', j % 2 ? cream : tone, xx + j * 0.113, y + 0.367, -v, 0.114, 0.066, 1.27, -0.096)
        add('block', j % 2 ? cream : tone, xx + j * 0.113, y + 0.658, -v + 0.921, 0.114, 0.057, 0.921, -0.606)
      }
      for (const k of [-1, 1])
        for (const p of [-1, 1])
          add('block', timber, xx + k * 0.336, y + 0.183, -v + p * 0.54, 0.055, 0.396, 0.08)
    }
  }
  const { west, east, s: line } = volleyball
  for (const x of [west, east]) {
    add('rod', blue, x, ground(x, line) + 1.496, -line, 0.132, 3.147, 0.132)
    for (let i = 0; i < 6; i++) add('rod', cream, x, ground(x, line) + i * 0.426, -line, 0.141, 0.178, 0.141)
  }
  const net = texture(2048, 192, (c, w, h) => {
    c.fillStyle = '#603d2e'
    for (let i = 0; i < 96; i++) c.fillRect((i * w) / 96, 0, 2.7, h)
    for (let j = 0; j < 9; j++) c.fillRect(0, (j * h) / 9, w, 2.7)
    c.fillStyle = cream
    c.fillRect(0, 0, w, 15)
    c.fillRect(0, h - 6, w, 6)
  })
  const mesh = show(
    scene,
    new T.PlaneGeometry(east - west, 0.914),
    new T.MeshLambertMaterial({ map: net, side: T.DoubleSide, transparent: true, depthWrite: false }),
  )
  mesh.position.set((west + east) / 2, ground(-61, line) + 2.478, -line)
  // Let the lens pass through the net without obscuring the player.
  for (const x of [west + 0.91, east - 0.91]) {
    for (let i = 0; i < 21; i++) {
      const a = line - 5.25 + i * 0.5
      art.pole(
        '#307487',
        vec(x, ground(x, a) + 0.022, -a),
        vec(x, ground(x, a + 0.5) + 0.022, -a - 0.5),
        0.028,
      )
    }
  }
  for (const a of [line - 5.25, line + 5.25]) {
    for (let i = 0; i < 16; i++) {
      const x = west + 0.91 + i * 0.51125
      art.pole(
        '#307487',
        vec(x, ground(x, a) + 0.022, -a),
        vec(x + 0.51125, ground(x + 0.51125, a) + 0.022, -a),
        0.028,
      )
    }
  }
  for (let i = 0; i < 500; i++) {
    const x = r(-111, -12),
      s = shore(x) - r(-0.55, 1.45)
    add(
      'stone',
      sample(r, ['#d69668', '#b67b62', '#fcf0d6']),
      x,
      ground(x, s),
      -s,
      r(0.041, 0.145),
      r(0.052, 0.108),
      r(0.06, 0.148),
      0,
      r(),
      0,
      false,
    )
  }
  for (const x of seats) bench(art, x, 94.23)
  for (const x of palms) {
    const s = 95.29
    plants.pine(x, ground(x, s) - 0.22, -s, r(4.61, 6))
  }
  return (camera) => {
    const d = Math.hypot(
      Math.max(west - camera.position.x, 0, camera.position.x - east),
      camera.position.z + line,
    )
    mesh.material.opacity = T.MathUtils.smoothstep(d, 2.3, 4.9)
  }
}
function cave(scene, art, plants) {
  const { add } = art,
    r = rand(293)
  const x = -124,
    s = 90.5,
    y = ground(x, s)
  for (const d of [-1, 1]) {
    for (let j = 0; j < 36; j++) {
      const u = x + r(-11, 3.3),
        v = s + d * r(5.4, 13)
      add(
        'stone',
        sample(r, ['#8d7f64', '#695b4a', '#a09275', '#5a4e4c']),
        u,
        y + r(0.11, 2),
        -v,
        r(3.5, 6.4),
        r(5.4, 9.2),
        r(3.4, 6.1),
        r(),
        r(0, pi),
        r(-0.3, 0.3),
      )
    }
    for (let k = 0; k < 7; k++) {
      add(
        'stone',
        '#4a4344',
        x - k * 1.551,
        y + 1.19,
        -s + d * 3.93,
        2.89,
        5.17,
        3.55,
        0.04,
        r(0, 0.27),
        0.14,
      )
      add(
        'stone',
        '#4c4240',
        x - k * 1.63,
        y + 4.69,
        -s + d * 0.921,
        3.926,
        3.19,
        6.682,
        0.19,
        r(0, 0.2),
        0.021,
      )
    }
    for (let i = 0; i < 16; i++) {
      const a = r(0, pi),
        u = x - 1 + r(-1.7, 1.7),
        v = s + d * (2.9 + 1.771 * Math.sin(a))
      plants.tuft(u, y + 3.487 + r(0, 2), -v, 0.861, plants.greens)
    }
  }
  for (let j = 0; j < 54; j++) {
    const u = x + r(-3.5, 5.9),
      d = j % 2 ? 1 : -1,
      v = s + d * r(3.5, 5.4),
      size = r(0.24, 1.32)
    add(
      'stone',
      sample(r, ['#53525a', '#ada082', '#8e7968']),
      u,
      y + 0.18,
      -v,
      size,
      size * r(0.56, 1.66),
      size,
      r(),
      r(0, pi),
      r(),
    )
    if (j % 3 === 0) plants.tuft(u, y + 0.68, -v, 0.769, plants.greens, false, 10)
  }
  for (let j = 0; j < 16; j++) {
    const xx = x + r(-7, 0.98),
      zz = -s + r(-2.22, 2.22)
    add('stone', '#534c53', xx, y + 3.618, zz, r(1.1, 2.4), r(0.629, 1.333), 1.28, 0.09, r(), 0.1)
    add('tip', '#6c6063', xx, y + 3.122, zz, 0.374, r(0.525, 1.21), 0.397, pi)
  }
  // Continuous inner shell behind the irregular rock faces keeps daylight outside.
  add('block', '#252331', -133, y + 1.36, -s, 1.61, 6, 8)
  add('block', '#302b32', -128.47, y + 3.99, -s, 10.11, 0.723, 7.25)
  for (const d of [-1, 1]) {
    add('block', '#363039', -128.46, y + 1.772, -s + d * 2.997, 10.04, 4.57, 0.856)
    for (let i = 0; i < 7; i++) {
      const u = -132 + i * 1.25
      add('stone', '#423a41', u, y + 2.736, -s + d * 2.522, 2.703, 2.619, 1.488, 0.26 * d, 0.01, 0.023)
    }
  }
  const quartz = new T.ConeGeometry(0.227, 1, 5)
  const hues = ['#65d6e5', '#777dd2', '#4f9dc9'].map(
    (color) =>
      new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.57, flatShading: true }),
  )
  for (let i = 0; i < 20; i++) {
    const h = r(0.373, 1.516)
    const shard = show(scene, quartz, hues[i % 3])
    shard.position.set(r(-131, -124.2), y + 0.38 * h, -s + (i % 2 ? -1 : 1) * r(1.704, 2.19))
    shard.rotation.set(r(-0.41, 0.41), r(0, pi), r(-0.49, 0.49))
    shard.scale.y = h
  }
  const reflected = texture(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128)
    g.addColorStop(0, '#42bfff83')
    g.addColorStop(1, '#3875ff00')
    c.fillStyle = g
    c.fillRect(0, 0, 256, 256)
  })
  const glow = new T.MeshBasicMaterial({
    map: reflected,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  for (const d of [-1, 1]) {
    const patch = show(scene, new T.PlaneGeometry(8.5, 3.741).rotateX(-pi / 2), glow, false, false)
    patch.position.set(-128, y + 0.003, -s + d * 1.715)
  }
  for (let i = 0; i < 23; i++) {
    const xx = r(-131, -126)
    add(
      'tip',
      sample(r, ['#74969a', '#52747d', '#62757d']),
      xx,
      y + r(0.266, 0.764),
      -s + (i % 2 ? 1 : -1) * 1.918,
      0.39,
      r(0.715, 2.03),
      0.281,
      0,
      0,
      r(-0.218, 0.21),
    )
  }
}
function avenues(scene, art, plants) {
  const r = rand(812)
  for (const x of [-19, -36.6, -47.8, -54.6]) {
    const y = ground(x, 49.5)
    const a = vec(x, y + 5.26, -45.7),
      b = vec(x - 1.3, y + 5.11, -53.27)
    for (const p of [a, b]) art.add('rod', '#584534', p.x, y + 2.64, p.z, 0.092, 5.36, 0.092)
    bunting(scene, art, a, b, r)
  }
  for (const [x, s] of [
    [-23, 6.2],
    [-24, 16.5],
    [-34.3, 7],
    [-56.63, 15.71],
    [-55.55, 6.4],
    [-33.98, 45.26],
    [-45.91, 53.79],
    [-56.5, 45.49],
    [-56.95, 54.88],
    [-16.79, 45.35],
    [-33.97, 53.84],
    [-56.61, 86],
    [-64.9, 85.29],
    [-30.1, 95.25],
    [-86, 74.03],
    [-65.92, 68.21],
  ]) {
    if (navigable(x, s, 0.54)) continue
    const y = ground(x, s)
    plants.pine(x, y - 0.21, -s, r(5.44, 7.12), r() < 0.27)
    for (let j = 0; j < 5; j++) {
      const u = x + Math.cos(j * 1.256) * 0.64,
        v = s + Math.sin(j * 1.256) * 0.64
      plants.tuft(u, ground(u, v) + 0.421, -v, 0.562, plants.greens, false, 11)
      if (j % 2) plants.tuft(u, ground(u, v) + 0.64, -v, 0.39, plants.pinks, true, 7)
    }
  }
  // A line of stone terraces and cypresses behind the pitch breaks the cliff silhouette.
  for (let i = 0; i < 32; i++) {
    const x = r(-123, -118.83),
      s = 12 + i * 2.18,
      y = ground(x, s)
    art.add('stone', '#9b8969', x, y - 0.59, -s, r(2.1, 4.19), r(2.57, 4.84), 3.85, 0.13, r(), 0.18)
    if (i % 4 === 0) plants.pine(x, y - 0.02, -s, r(6.6, 9.11))
    else plants.cypress(x, y - 0.27, -s, r(4.72, 10.27), true)
  }
  for (const [x, s] of [
    [-76.8, 6.05],
    [-105.63, 9.93],
    [-64.81, 6.43],
    [-104.16, 16.12],
  ]) {
    if (!navigable(x, s, 0.27)) plants.pine(x, ground(x, s) - 0.21, -s, 5.18, true)
  }
  for (let i = 0; i < 90; i++) {
    const x = r(-111, -56),
      s = r(-2.3, 2.8)
    if (navigable(x, s, 1.22)) continue
    plants.tuft(x, ground(x, s) + r(0.28, 1.17), -s, 0.968, plants.greens, false, 9)
    if (i % 2 === 0) plants.tuft(x, ground(x, s) + 1.211, -s, 0.55, plants.pinks, true, 5)
  }
  for (const x of [-56.49, -32.97, -25.58, -15.4]) {
    for (const s of [45.67, 53.35]) plants.planter(x, ground(x, s), -s, 1.2)
  }
}
function groves(art, plants) {
  const r = rand(225),
    { pole, add } = art
  for (let i = 0; i < 15; i++) {
    const x = r(-107, -101),
      s = r(77.74, 85.38)
    const a = vec(x, ground(x, s) - 0.16, -s),
      b = a.clone().add(vec(0.24, 1.56, -0.087))
    pole('#6f5843', a, b, 0.154)
    for (let j = 0; j < 6; j++) {
      const e = b.clone().add(vec(1.26 * Math.cos(1.047 * j), r(0.72, 1.88), 1.26 * Math.sin(1.047 * j)))
      pole('#765138', b, e, 0.066)
      plants.tuft(e.x, e.y, e.z, 0.967, ['#6c8053', '#829563', '#a5af79', '#587249'], false, 17)
    }
  }
  for (let i = 0; i < 450; i++) {
    const x = r(-124, -11),
      s = r(-4, 94)
    if (
      navigable(x, s, 0.73) ||
      lots.some((l) => Math.abs(l.x - x) < (l.name ? 8 : 5) && Math.abs(l.s - s) < 6.76)
    )
      continue
    if ((x > -17 && s < 74) || s > 85 || navigable(x, s, 3.11)) continue
    const y = ground(x, s)
    if (i % 6 === 0) plants.pine(x, y - 0.29, -s, r(4.77, 7.1), i % 3 === 1)
    else if (i % 3 === 0) plants.cypress(x, y - 0.32, -s, r(4.1, 8.24), true)
    else plants.tuft(x, y + 0.47, -s, 0.844, plants.greens, false, 11)
  }
  // Kerb planting stays out of road junctions and door openings.
  for (const { points, dirt } of roads) {
    for (let i = 1; i < points.length; i++) {
      const p = points[i - 1],
        q = points[i],
        dx = q.x - p.x,
        ds = q.s - p.s
      const length = Math.hypot(dx, ds)
      for (const side of [-1, 1])
        for (let j = 0; j < length; j += 0.62) {
          const t = j / length
          const k = (side * (p.w + (q.w - p.w) * t + r(0.49, 0.86))) / length
          const x = p.x + dx * t - ds * k,
            s = p.s + ds * t + dx * k
          if (
            navigable(x, s, 0.21) ||
            x > -8 ||
            (s > 0 && lots.some((l) => Math.abs(l.x - x) < 3.2 && Math.abs(l.s - s) < 4.4))
          )
            continue
          const y = ground(x, s)
          plants.grass(x, y - 0.047, -s, r(0.58, dirt ? 1.46 : 1.07))
          if (r() < 0.071) plants.tuft(x, y + 0.18, -s, 0.346, plants.greens, false, 7)
          if (r() < 0.036) plants.tuft(x, y + 0.35, -s, 0.219, plants.pinks, true, 5)
        }
    }
  }
}
function lighthouse(scene, art, plants) {
  const { add } = art
  // The masonry plinth projects beyond the tower. Recess the blue door in a stone porch.
  const x = 23,
    z = -146.39,
    y = 2.9
  add('block', '#eee2bd', x, y + 1.328, z - 0.204, 1.924, 2.732, 0.609)
  add('block', '#415561', x, y + 1.142, z + 0.092, 1.413, 2.323, 0.135)
  for (let i = -3; i <= 3; i++)
    add('block', i % 2 ? '#23607b' : '#185776', x + i * 0.187, y + 1.143, z + 0.179, 0.18, 2.171, 0.082)
  for (const d of [-1, 1]) {
    add('block', '#b49d82', x + d * 0.847, y + 1.236, z + 0.173, 0.183, 2.473, 0.187)
    add('block', '#e2b963', x, y + 1.162 + 0.844 * d, z + 0.252, 1.337, 0.082, 0.073)
    for (let j = 0; j < 3; j++)
      add('block', '#f9ebc9', x + d * 0.849, y + 0.419 + j * 0.79, z + 0.194, 0.229, 0.279, 0.229)
  }
  add('block', '#843b2c', x, y + 2.654, z + 0.083, 2.32, 0.135, 0.908)
  add('rod', '#ffdc73', x - 0.431, y + 1.194, z + 0.312, 0.11, 0.146, 0.11, pi / 2)
  add('ring', '#f3c361', x, y + 1.5, z + 0.278, 0.496, 0.496, 0.496, pi / 2)
  add('rod', '#89b7c0', x, y + 1.5, z + 0.254, 0.449, 0.061, 0.449, pi / 2)
  plaque(scene, 'Fener Burnu', vec(x, y + 2.432, z + 0.308), 0, 1.35, 0.27)
  for (const d of [-1, 1]) {
    plants.planter(x + d * 1.711, y, -146.381, 1.246)
    for (let i = 0; i < 4; i++) {
      add('ring', '#b27f4a', x + d * 2.416, y + 0.051 + i * 0.081, -147.461, 0.842, 1.041, 0.865)
    }
  }
}
export function scenery(scene, art, plants, tiles) {
  pitch(scene, art)
  farm(scene, art, plants, tiles)
  const net = beach(scene, art, plants)
  cave(scene, art, plants)
  groves(art, plants)
  avenues(scene, art, plants)
  lighthouse(scene, art, plants)
  for (const x of [-104, -80, -64.76, -30.68, -12.4]) {
    for (const s of [7.6, 45.8, 87.21]) {
      if (navigable(x, s, 0.29)) continue
      lamp(art, x, ground(x, s), -s)
    }
  }
  borders(art, plants)
  wayfinding(scene, art, plants)
  for (const s of [100, 114, 128, 141]) lamp(art, 39.37, ground(39, s), -s)
  const lens = show(
    scene,
    new T.SphereGeometry(0.241, 12, 8),
    new T.MeshBasicMaterial({ color: '#fff1a8' }),
    false,
    false,
  )
  return (t, camera) => {
    net(camera)
    lens.position.set(23 + 1.231 * Math.sin(t), 16.239, -149 + 1.231 * Math.cos(t))
  }
}

// Narrow courses of stone along the promenade. At the three lanes the edging
// stops short of the junction, leaving a continuous surface across each turn.
function borders({ add, pole }, plants) {
  const r = rand(811)
  for (const side of [-1, 1]) {
    const s = 90.5 + side * 2.55
    for (let i = 0; i < 191; i++) {
      const x = -111.25 + 0.5 * i,
        y = ground(x, s)
      if (side < 0 && [-111, -61, -29.4].some((j) => Math.abs(x - j) < 3)) continue
      const slope = Math.atan(ground(x + 0.5, s) - ground(x - 0.5, s))
      add(
        'block',
        sample(r, ['#efdaa9', '#e1c094', '#dec7a7']),
        x,
        y - 0.017,
        -s,
        0.486,
        0.071,
        0.326,
        0,
        0,
        slope,
      )
      add(
        'block',
        i % 4 ? '#a1653d' : '#287376',
        x,
        y - 0.018,
        -s + side * 0.212,
        0.49,
        0.064,
        0.076,
        0,
        0,
        slope,
      )
    }
  }
  for (const x of palms) {
    for (let i = 0; i < 12; i++) {
      const a = (pi * i) / 6,
        u = x + Math.cos(a) * 0.384,
        s = 95.29 + Math.sin(a) * 0.384
      plants.grass(u, ground(u, s) - 0.01, -s, 0.92)
      if (i % 3 === 1) plants.tuft(u, ground(u, s) + 0.238, -s, 0.184, ['#fff2cd', '#ffb531'], true, 6)
    }
  }
  for (const x of seats) {
    const y = ground(x, 93.89)
    for (let i = 0; i < 8; i++) {
      const u = x + (i - 3.5) * 0.29
      plants.tuft(u, y + 0.256, -93.876, 0.196, plants.greens, false, 7)
      if (i % 2 === 1) plants.tuft(u, y + 0.384, -93.877, 0.168, plants.pinks, true, 7)
    }
  }
  // A vine arbor spanning the descent from Çamlıtepe to the market.
  const x = -29.4,
    s = 39.5,
    y = ground(x, s),
    wood = '#835233'
  for (const side of [-1, 1]) {
    const u = x + side * 3.48
    for (const v of [s - 0.94, s + 0.94]) {
      const floor = ground(u, v)
      const height = y + 4.43 - floor
      add('block', wood, u, floor + height / 2, -v, 0.164, height, 0.174)
      add('block', '#c59363', u, floor + 0.339, -v, 0.289, 0.723, 0.288)
      pole(wood, vec(u, y + 3.23, -v), vec(u - side * 0.832, y + 4.11, -v), 0.071)
      plants.climber(u - side * 0.14, y, -v, 4.38, side)
    }
    add('block', wood, u, y + 4.37, -s, 0.193, 0.183, 2.97)
  }
  for (let i = -2; i <= 2; i++) {
    const v = s + i * 0.487
    add('block', wood, x, y + 4.224, -v, 7.94, 0.151, 0.129)
    for (let j = -7; j <= 7; j++) {
      const u = x + j * 0.51
      if (Math.abs(j) < 4 && r() < 0.61) continue
      plants.tuft(u, y + 4.54, -v, 0.547, plants.greens, false, 10)
      if (r() < 0.59) plants.tuft(u, y + r(4.01, 4.56), -v, 0.368, plants.pinks, true, 9)
    }
  }
  for (const [u, v] of [
    [-101.4, 76.39],
    [-87.23, 76.54],
    [-84.48, 67.68],
    [-67.22, 76.38],
    [-54.5, 76.43],
    [-45.56, 67.79],
  ]) {
    if (!navigable(u, v, 0.38)) {
      const h = ground(u, v)
      plants.pine(u, h - 0.13, -v, r(5.54, 6.71))
      for (let j = -2; j <= 2; j++) {
        plants.tuft(u + j * 0.454, h + 0.32, -v, 0.47, plants.greens, false, 10)
        plants.tuft(u + j * 0.454, h + 0.58, -v, 0.26, plants.pinks, true, 8)
      }
    }
  }
}
