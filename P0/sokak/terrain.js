import * as T from 'three'
import { texture } from '../src/coast.js'
import { geo, rand, paint, show, sample, vec } from './art.js'
import { center, width, ground } from './route.js'
import { roadDistance } from './roads.js'
import { entranceDistance } from './quarter.js'
import { shore, inside, ease, lots } from './plan.js'
import { paving } from './lane.js'

// Individual mortar joints, sand grains and grass tufts are generated once at build-up.
export function finishMap(key, seed) {
  const r = rand(seed)
  const styles = {
    turf: ['#91a74f', '#677e32', '#d4cd65', '#5c842e'],
    sand: ['#eed3a1', '#dfb97c', '#fff0ca', '#b48b5b'],
    dust: ['#c89660', '#995633', '#ddb177', '#f5c285'],
    cedar: ['#b57646', '#72452c', '#f0ae73', '#683a25'],
    lime: ['#e7d5b7', '#c4a887', '#fce7c2', '#aa9782'],
  }
  const [base, lo, hi, ink] = styles[key]
  const tex = texture(768, 768, (c, w, h) => {
    c.fillStyle = base
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 1600; i++) {
      const x = r(0, w),
        y = r(0, h),
        radius = r(6, 84)
      const g = c.createRadialGradient(x, y, 0, x, y, radius)
      g.addColorStop(0, sample(r, [lo, hi, ink]) + '2c')
      g.addColorStop(1, base + '00')
      c.fillStyle = g
      c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    }
    if (key === 'cedar' || key === 'lime') {
      const wood = key === 'cedar',
        dy = wood ? 64 : 96
      for (let y = 0; y < h; y += dy) {
        c.fillStyle = ink
        c.fillRect(0, y, w, wood ? 3 : 7)
        if (!wood)
          for (let j = 0; j < 4; j++) {
            const x = ((j + 0.14 + r(0, 0.62)) * w) / 4
            c.fillRect(x, y, 5, dy)
            c.fillStyle = sample(r, [base, hi, lo]) + '66'
            c.fillRect(x + 6, y + 8, 88, dy - 9)
            c.fillStyle = ink
          }
        for (let i = 0; i < 160; i++) {
          c.fillStyle = sample(r, [lo, hi, ink]) + '56'
          c.fillRect(r(0, w), y + r(5, dy), wood ? r(12, 161) : r(1, 21), r(1, 2))
        }
        if (wood)
          for (const x of [15, 745]) {
            c.fillStyle = '#75432c'
            c.beginPath()
            c.arc(x, y + 34, 4, 0, 7)
            c.fill()
          }
      }
    }
    for (let i = 0; i < 45000; i++) {
      const x = r(0, w),
        y = r(0, h)
      c.fillStyle = sample(r, [ink, hi, lo]) + (key === 'turf' ? '95' : '64')
      if (key === 'turf') {
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x + r(-7, 7), y - r(5, 15))
        c.lineTo(x + 2, y + 2)
        c.fill()
      } else c.fillRect(x, y, r(1, key === 'sand' ? 3 : 6), r(0.5, 2))
    }
  })
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  return tex
}
function soil(scene, tiles) {
  const p = [],
    uv = [],
    idx = [],
    colors = [],
    weights = []
  const road = {}
  const n = 270
  for (let row = 0; row <= 386; row++) {
    const s = row * 0.5 - 79
    const boundary = s < -12 ? 1.3 * Math.sin(s * 0.31) : s <= 100 ? center(s) - width(s) - 0.23 : -7
    for (let j = 0; j <= n; j++) {
      const x = -137 + (j * (137 + boundary)) / n
      const verge = -Math.min(roadDistance(x, s, road), entranceDistance(x, s))
      const lane = verge > -0.46
      const stoop = lots.some((o) => Math.abs(o.x - x) < 3.15 && Math.abs(o.s - s) < 5)
      const edge = 0.091 * Math.sin(x * 2.16 + s * 0.846) + 0.073 * Math.sin(s * 3.54 + x * 1.03)
      const shoulder = ease(0.46, -0.42, verge + edge + 0.32)
      const pitch = inside(x, s, [-105, -65, 36, 61])
      const sand = ease(92, 96, s) * ease(-118, -110, x)
      const join = lane && x > boundary - 3 && s < 100 && s >= 0
      const base = ground(x, s)
      const y =
        base +
        (join ? 0.026 : -0.009) -
        ease(-15, -5, x) * ease(0, -18, s) * (base + 1.6) -
        ease(-59, -79, s) * (base + 2.4) -
        ease(101, 106, s) * ease(-12, -7, x) * 3 -
        ease(101, 108, s) * ease(-113, -122, x) * 3
      const k = p.length / 3
      p.push(x, y, -s)
      uv.push(x / 7, s / 7)
      const light =
        0.95 +
        0.085 * Math.cos(x * 1.79 + s * 0.4) * Math.sin(s * 0.93) +
        0.053 * Math.sin(x * 0.39 + s * 0.85)
      const cave = ease(-119, -127, x) * ease(6, 2, Math.abs(s - 90.5))
      const shade = stoop ? 0 : 0.32 * Math.exp(-Math.abs(verge) * 2.65)
      colors.push(...paint('#fffdf6', light * (1 - 0.866 * cave) * (1 - shade)).toArray())
      const dust = road.dirt && s < 0 ? (1 - shoulder) * (0.83 + 0.14 * Math.cos(x * 0.9 - s * 0.53)) : 0
      weights.push(shoulder, sand, pitch ? 1 : Math.max(cave, dust))
      if (j && row) idx.push(k - n - 2, k - n - 1, k, k, k - 1, k - n - 2)
    }
  }
  const mesh = geo(p, idx, colors, uv)
  mesh.setAttribute('weights', new T.Float32BufferAttribute(weights, 3))
  const mat = new T.MeshStandardMaterial({ map: tiles.paving, roughness: 0.93, vertexColors: true })
  mat.onBeforeCompile = (shader) => {
    for (const k of ['sand', 'turf', 'dust']) shader.uniforms[k] = { value: tiles[k] }
    shader.vertexShader =
      'attribute vec3 weights;varying vec3 splat;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsplat=weights;')
    shader.fragmentShader =
      'uniform sampler2D sand,turf,dust;varying vec3 splat;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      vec3 stone = texture2D(map,vMapUv).rgb;
      vec3 garden = texture2D(turf,vMapUv*1.53).rgb;
      vec3 surface = mix(stone,garden,smoothstep(.09,.87,splat.x));
      surface = mix(surface,texture2D(sand,vMapUv*1.41).rgb,splat.y);
      surface = mix(surface,texture2D(dust,vMapUv*.93).rgb,splat.z);
      diffuseColor.rgb*=surface;
    `,
      )
  }
  show(scene, mesh, mat)
}
export function strip(scene, tex, x1, x2, s1, s2, scale = 3, raise = 0.023, tone = '#ffffff') {
  const pos = [],
    uv = [],
    idx = []
  const n = Math.ceil((x2 - x1) * 2)
  for (let i = 0; i <= Math.ceil((s2 - s1) * 2); i++) {
    const s = Math.min(s2, s1 + i * 0.5)
    for (let j = 0; j <= n; j++) {
      const x = x1 + ((x2 - x1) * j) / n
      const k = pos.length / 3
      if (i && j) idx.push(k - n - 2, k - n - 1, k, k, k - 1, k - n - 2)
      pos.push(x, ground(x, s) + raise, -s)
      uv.push(x / scale, s / scale)
    }
  }
  return show(
    scene,
    geo(pos, idx, null, uv),
    new T.MeshStandardMaterial({ map: tex, color: tone, bumpMap: tex, bumpScale: 0.45, roughness: 0.88 }),
  )
}
function causeway(scene, { add, pole }, tiles) {
  const spans = [
    [11.6, 39.65, 90, 96.5],
    [33.38, 39.65, 96.5, 140.5],
    [16.35, 39.65, 140.5, 145.52],
    [16.35, 30.54, 145.52, 155.6],
  ]
  for (const [l, r, a, b] of spans) {
    strip(scene, tiles.paving, l, r, a, b, 6, 0.02)
    for (let s = a; s < b; s += 0.5) {
      const y = ground(26, s)
      add('block', '#afa087', (l + r) / 2, y / 2 - 0.285, -s - 0.24, r - l, y + 0.438, 0.56, 0, 0, 0, false)
    }
  }
  function rail(x1, s1, x2, s2) {
    const steps = Math.ceil(Math.hypot(x2 - x1, s2 - s1) / 2.22)
    let prev
    for (let i = 0; i <= steps; i++) {
      const x = x1 + ((x2 - x1) * i) / steps,
        s = s1 + ((s2 - s1) * i) / steps,
        y = ground(x, s)
      add('rod', '#295160', x, y + 0.452, -s, 0.119, 0.951, 0.119)
      add('ball', '#d4a45d', x, y + 0.956, -s, 0.142, 0.14, 0.142)
      const p = vec(x, y + 0.889, -s)
      if (prev) {
        pole('#345365', prev, p, 0.044)
        pole('#345365', prev.clone().add(vec(0, -0.422, 0)), p.clone().add(vec(0, -0.422, 0)), 0.023)
      }
      prev = p
    }
  }
  for (const line of [
    [14, 90.21, 39.38, 90.21],
    [14, 96.25, 33.6, 96.25],
    [39.38, 90.21, 39.38, 145.25],
    [33.65, 96.25, 33.65, 140.7],
    [16.6, 140.7, 33.65, 140.7],
    [30.36, 145.27, 39.38, 145.27],
    [16.62, 140.7, 16.62, 155.35],
    [16.62, 155.35, 30.34, 155.35],
    [30.34, 155.35, 30.34, 145.27],
  ])
    rail(...line)
}
export function terrain(scene, art) {
  const tiles = { paving: paving() }
  for (const [i, k] of ['turf', 'sand', 'dust', 'cedar', 'lime'].entries()) tiles[k] = finishMap(k, 558 + i)
  soil(scene, tiles)
  causeway(scene, art, tiles)
  return tiles
}
