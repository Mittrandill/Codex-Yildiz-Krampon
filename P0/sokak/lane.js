import { windowScene } from './windows.js'
import * as T from 'three'
import { stock } from './stalls.js'
import { eastLane, seaFront } from './plan.js'
import { homes } from '../src/town.ts'
import { texture } from '../src/coast.js'
import { vec, pi, rand, sample, paint, geo, show, workshop } from './art.js'
import { level, center, width, fountain } from './route.js'
import marble from '../assets/coast/fountain.json' with { type: 'json' }

const edge = (side, s) => center(s) + side * width(s)
const slope = (side, s, r = 1) => (edge(side, s + r) - edge(side, s - r)) / (r * 2)
const grade = (s) => Math.atan((level(s + 0.2) - level(s - 0.2)) / 0.4)
const stone = ['#bca388', '#d9bd96', '#d1bfa3', '#dbc9ac', '#e5cda7', '#a49381']
const blue = '#194954',
  bronze = '#49372e',
  cream = '#fff0cf'
export function paving() {
  const r = rand(29)
  const map = texture(1536, 1536, (c, w, h) => {
    c.fillStyle = '#94755d'
    c.fillRect(0, 0, w, h)
    // Both rows share their slightly crooked joints. Wrap them across the tile
    // seam so that the same vertical line never runs through the entire street.
    const rows = 19,
      dy = h / rows
    const edge = (row, x) =>
      row * dy +
      6 * Math.sin((6 * pi * x) / w + (row % rows) * 4.1) +
      3 * Math.sin((19 * 2 * pi * x) / w + (row % rows) * 1.17)
    for (let row = 0; row < rows; row++) {
      const count = Math.floor(r(11, 17)),
        dx = w / count
      let left = r(0, dx),
        first = left
      for (let k = 0; k < count; k++) {
        const right = k === count - 1 ? w + first : first + (k + 1 + r(-0.268, 0.268)) * dx
        const n = right - left
        const path = new Path2D()
        path.moveTo(left + r(6, 12), edge(row, left) + 1)
        for (let j = 1; j < 6; j++) {
          const x = left + (n * j) / 6
          path.lineTo(x, edge(row, x) + r(0.6, 2.5))
        }
        path.lineTo(right - r(4, 12), edge(row, right) + 1)
        path.lineTo(right - 1, edge(row, right) + r(5, 14))
        path.lineTo(right - r(0, 4), edge(row + 1, right) - r(4, 10))
        path.lineTo(right - r(6, 17), edge(row + 1, right) - 1)
        for (let j = 5; j > 0; j--) {
          const x = left + (n * j) / 6
          path.lineTo(x, edge(row + 1, x) - r(0.4, 2.4))
        }
        path.lineTo(left + r(4, 12), edge(row + 1, left) - 1)
        path.lineTo(left + 1, edge(row + 1, left) - r(5, 14))
        path.lineTo(left + r(0.7, 3.5), edge(row, left) + r(5, 10))
        path.closePath()
        const block = sample(r, [
          '#d4b493',
          '#e9ceaa',
          '#dcc19e',
          '#d5b9a1',
          '#d9b789',
          '#d3bca7',
          '#cfad93',
          '#c3a68f',
        ])
        const y = row * dy
        const patches = Array.from({ length: 32 }, () => [
          r(0, n),
          r(0, dy),
          r(1, 31),
          r(1, 14),
          r(-0.32, 0.38),
        ])
        for (const xOff of [0, -w])
          for (const yOff of row === 0 ? [0, h] : row === rows - 1 ? [0, -h] : [0]) {
            if (xOff < 0 && right < w) continue
            c.save()
            c.translate(xOff, yOff)
            c.clip(path)
            c.fillStyle = block
            c.fillRect(left, y - 12, n, dy + 25)
            for (const [i, [x, v, a, b, t]] of patches.entries()) {
              c.fillStyle = i % 3 === 0 ? '#8e594c1c' : '#fff1ca26'
              c.beginPath()
              c.ellipse(left + x, y + v, a, b, t, 0, pi * 2)
              c.fill()
            }
            c.strokeStyle = '#a46b4456'
            c.lineWidth = 10
            c.stroke(path)
            c.translate(1, 3)
            c.strokeStyle = '#fff1ce84'
            c.lineWidth = 3
            c.stroke(path)
            c.restore()
          }
        left = right
      }
    }
    const img = c.getImageData(0, 0, w, h)
    for (let i = 0; i < img.data.length; i += 4) {
      const t = r(-12, 12) + r(-9, 9)
      for (let j = 0; j < 3; j++) img.data[i + j] += t
    }
    c.putImageData(img, 0, 0)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}
function road(scene, art, garden, map) {
  const r = rand(18),
    { add } = art
  const mat = new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 1.15,
    vertexColors: true,
    roughness: 0.87,
  })
  const pos = [],
    idx = [],
    uv = [],
    colors = []
  const n = 64
  for (let s = -12; s <= 100.5; s += 0.5) {
    const cx = center(s),
      b = width(s),
      y = level(s)
    for (let i = 0; i <= n; i++) {
      const x = cx + ((2 * i) / n - 1) * (b + 2.68)
      const d = b - Math.abs(x - cx)
      const f =
        1 -
        0.41 * Math.exp(-Math.abs(d) * 2) -
        0.17 * Math.cos(0.37 * s + x) * Math.cos(0.79 * x) * Math.sin(0.73 * s) -
        0.33 * Math.exp(-((s - 49) ** 2 + (x - fountain.x) ** 2) / 4)
      const color = d < -0.25 ? paint('#c5ab7b', 0.74) : paint('#fffcf8', f)
      const k = pos.length / 3
      pos.push(x, y, -s)
      colors.push(...color.toArray())
      uv.push(x / 7, s / 7)
      if (i && s > -12) idx.push(k - n - 2, k - n - 1, k, k, k - 1, k - n - 2)
    }
  }
  show(scene, geo(pos, idx, colors, uv), mat)
  for (let s = -10; s < 100.5; s += 0.5) {
    const h = level(s)
    // Retaining ground follows the road. On the sea side, roofs step down to the water.
    add('block', '#ad9271', center(s), h * 0.5 - 1, -s, 2 * width(s) + 4, h + 1.72, 0.73, 0, 0, 0, false)

    for (const side of [-1, 1]) {
      const x = edge(side, s),
        dx = slope(side, s),
        a = -Math.atan(dx),
        len = Math.hypot(1, dx) * 0.5
      if (
        (side < 0 && [11, 49.5, 90.5].some((t) => Math.abs(s - t) < 3.4)) ||
        (side > 0 && s > 90 && s < 96.5)
      )
        continue
      const cap = side > 0 && (s < 39 || s > 60)
      add('block', sample(r, stone), x - side * 0.21, h + 0.005, -s, 0.294, 0.095, len * 0.991, grade(s), a)
      add('block', '#8e6852', x - side * 0.396, h + 0.001, -s, 0.057, 0.026, len, grade(s), a)
      if (cap) {
        for (let i = 0; i < 3; i++)
          add(
            'block',
            sample(r, stone),
            x + 0.178 + dx * (i % 2) * 0.21,
            h + 0.095 + i * 0.198,
            -s - (i % 2) * 0.21,
            r(0.365, 0.46),
            0.19,
            len,
            grade(s),
            a,
          )
        add('block', '#f2d8ae', x + 0.165, h + 0.625, -s, 0.525, 0.104, len * 0.996, grade(s), a)
      }
      if (s < 88) {
        for (let j = 0; j < 3; j++)
          garden.grass(x + side * r(-0.12, 0.59), h - 0.074, -s + r(-0.25, 0.25), r(0.64, 1.5))
        if (r() < 0.31) garden.grass(x - side * r(0.28, 0.56), h - 0.035, -s, r(0.22, 0.44))
        for (let j = 0; j < 5; j++) {
          const t = s + r(-0.19, 0.19)
          add(
            'stone',
            sample(r, ['#d9a547', '#e9b437', '#f5dba9', '#a9a34e', '#c5635b']),
            x - side * r(0.18, 1.38),
            level(t) + 0.009,
            -t,
            0.051,
            0.012,
            0.085,
            grade(t),
            r(0, pi),
            0,
            false,
          )
        }
      }
    }
  }
  for (let i = 0; i < 31; i++) {
    const x = center(100) - 7.5 + i * 0.5
    add('block', sample(r, stone), x, 0.427, -100.42, 0.49, 1.5, 0.59)
    add('block', '#e8d3ab', x, 1.12, -100.43, 0.49, 0.14, 0.65)
    if (i % 5 === 0) {
      add('rod', bronze, x, 1.38, -100.4, 0.176, 0.72, 0.176)
      add('rod', blue, x, 1.748, -100.4, 0.212, 0.064, 0.212)
    }
  }
}
export function lamp(art, x, y, z) {
  const { add } = art
  const iron = '#214049'
  for (const [h, w, k] of [
    [0.16, 0.314, 0.42],
    [0.42, 0.21, 0.35],
    [1.67, 0.095, 2.54],
    [2.86, 0.235, 0.061],
    [3.43, 0.389, 0.074],
  ])
    add('rod', iron, x, y + h, z, w, k, w)
  add('pot', '#ffe198', x, y + 3.14, z, 0.329, 0.49, 0.329)
  for (let j = 0; j < 5; j++)
    add(
      'rod',
      iron,
      x + 0.147 * Math.cos(1.256 * j),
      y + 3.15,
      z + 0.147 * Math.sin(1.256 * j),
      0.024,
      0.55,
      0.024,
    )
  add('tip', iron, x, y + 3.55, z, 0.496, 0.243, 0.496)
  add('ball', '#ad793e', x, y + 3.703, z, 0.096, 0.15, 0.096)
}
export function sign(scene, words, at, yaw, w = 3.15) {
  const map = texture(768, 144, (ctx, width, height) => {
    ctx.fillStyle = '#153e46'
    ctx.fillRect(0, 0, width, height)
    ctx.strokeStyle = '#edc27a'
    ctx.lineWidth = 3
    ctx.strokeRect(9, 9, width - 18, height - 18)
    ctx.fillStyle = '#ffebc1'
    ctx.font = 'bold 82px Georgia,serif'
    ctx.textAlign = 'center'
    ctx.fillText(words, width / 2, 100, 692)
  })
  const panel = show(scene, new T.PlaneGeometry(w, w * 0.1875), new T.MeshLambertMaterial({ map }))
  panel.position.copy(at)
  panel.rotation.y = yaw
}
function buildings(scene, art, models, material, garden, blockers, map) {
  const r = rand(114),
    { add, pole } = art
  const roofs = material.clone()
  roofs.onBeforeCompile = material.onBeforeCompile
  roofs.side = T.DoubleSide
  function house(side, s, style, name = null, id = null) {
    const shop = style === 'lokanta' || style === 'kahve'
    const top = style === 'lokanta' || style === 'konak' ? 6.1 : 3.05
    const dx = s < 6 ? 0.34 : slope(side, s, 3.9)
    const yaw = (side < 0 ? pi / 2 : -pi / 2) - Math.atan(dx)
    const fwd = vec(Math.sin(yaw), 0, Math.cos(yaw)),
      axis = vec(Math.cos(yaw), 0, -Math.sin(yaw))
    let x = edge(side, s)
    for (let i = -4; i <= 4; i++) x = side * Math.max(side * x, side * (edge(side, s + i) - dx * i))
    const base = vec(x + side * (shop ? 1.68 : 0.79), level(s) + 0.12, -s)
    const local = (a, b, c) =>
      base
        .clone()
        .addScaledVector(axis, a)
        .addScaledVector(fwd, c)
        .add(vec(0, b, 0))
    const facade = show(scene, models[style], material, true)
    facade.position.copy(base)
    facade.rotation.y = yaw
    const roof = show(scene, models.tiles, roofs, true)
    roof.position.copy(local(0, top, 0))
    roof.rotation.y = yaw
    blockers.push({ base, yaw, w: 3.96, d: shop ? 1.67 : 0.52, top: top + 1 })
    for (let j = 0; j < 2; j++)
      add(
        'block',
        stone[2 + j],
        ...local(0, -0.08 - j * 0.139, 0.424 + j * 0.186).toArray(),
        1.825 + j * 0.35,
        0.174,
        0.381,
        0,
        yaw,
      )
    const p = local(side * 2.99, 0.02, 0.41)
    garden.climber(p.x, p.y, p.z, top * 0.83, -side)
    if (id === 'sell' || side > 0) {
      // Rear shutters and a stone plinth are visible from the beach and breakwater.
      const piece = (col, u, h, v, w, a, d) => add('block', col, ...local(u, h, v).toArray(), w, a, d, 0, yaw)
      piece('#a6967b', 0, -0.73, -2.67, 7.59, 1.74, 5.49)
      for (const u of [-2.15, 0, 2.15]) {
        for (let j = 0; j < top - 1; j += 3.05) {
          const h = j + 1.55
          piece('#f9eac6', u, h, -5.34, 1.28, 1.54, 0.1)
          piece('#284b53', u, h, -5.407, 1.1, 1.35, 0.061)
          piece(cream, u, h, -5.441, 0.052, 1.35, 0.04)
          piece(cream, u, h + 0.23, -5.444, 1.1, 0.052, 0.047)
          for (const d of [-1, 1]) {
            piece(blue, u + d * 0.83, h, -5.352, 0.364, 1.47, 0.089)
            for (let k = 0; k < 8; k++)
              piece('#367074', u + d * 0.83, h - 0.57 + k * 0.157, -5.416, 0.316, 0.056, 0.056)
          }
          piece('#c89162', u, h - 0.815, -5.44, 1.488, 0.123, 0.351)
          const pot = local(u, h - 0.599, -5.58)
          garden.tuft(pot.x, pot.y, pot.z, 0.327, garden.greens, false, 11)
          garden.tuft(pot.x, pot.y + 0.135, pot.z, 0.235, garden.pinks, true, 9)
        }
      }
    }
    if (name) {
      const singleShop = style === 'kahve'
      const at = local(0, singleShop ? 2.558 : shop ? 3.357 : 2.697, singleShop ? 1.624 : 0.31)
      if (singleShop) add('block', bronze, ...local(0, 2.558, 1.556).toArray(), 3.907, 0.781, 0.119, 0, yaw)
      sign(scene, name, at, yaw, shop ? 3.76 : 1.58)
    }
    for (const dir of [-1, 1]) {
      const b = local(1.23 * dir, 0, 0.45)
      garden.planter(b.x, level(-b.z), b.z, r(0.71, 1.12))
      for (let y = 0; y < top - 1; y += 3.05) {
        if (y === 0 && shop) continue
        const t = local(2.24 * dir, 0.941 + y, 0.302)
        for (let i = -1; i <= 1; i++) {
          garden.tuft(t.x, t.y + 0.066, t.z + i * 0.285, 0.197, garden.greens, false, 6)
          garden.tuft(t.x, t.y + 0.21, t.z + i * 0.285, 0.16, garden.pinks, true, 4)
        }
      }
    }
    if (shop) {
      for (const dir of [-1, 1]) {
        windowScene(scene, local, yaw, id, dir, 2.144 * dir, 0.267)
        const p = local(2.32 * dir, 0, 1.14)
        const h = level(-p.z)
        add('block', bronze, p.x, h + 0.47, p.z, 1.77, 0.806, 0.598, 0, yaw)
        for (let l = 0; l < 5; l++)
          add(
            'block',
            l % 2 ? '#ad612d' : '#a15c2e',
            p.x + 0.327 * Math.sin(yaw),
            h + 0.154 + l * 0.153,
            p.z + 0.327 * Math.cos(yaw),
            1.79,
            0.126,
            0.05,
            0,
            yaw,
          )
        for (const side of [-1, 1])
          add(
            'block',
            '#643418',
            p.x + 0.365 * Math.sin(yaw) + side * 0.719 * Math.cos(yaw),
            h + 0.477,
            p.z + 0.365 * Math.cos(yaw) - side * 0.719 * Math.sin(yaw),
            0.085,
            0.846,
            0.06,
            0,
            yaw,
          )
        stock(art, local, yaw, dir, h, id, r)
      }
    }
  }
  for (const [id, s, style, word] of eastLane)
    house(-1, s, style, word ?? homes.find((h) => h.id === id)?.names, id)
  // The last rise opens onto the family courtyard. The gate is the uphill limit.
  const home = new T.Group()
  scene.add(home)
  home.position.set(-2.57, level(0) + 0.035, 7.21)
  home.rotation.y = pi - 0.39
  show(home, models.konak, material, true)
  show(home, models.tiles, roofs, true).position.y = 6.1
  const point = (x, y, z) => home.localToWorld(vec(x, y, z))
  sign(scene, 'No. 10', point(0.001, 2.777, 0.249), home.rotation.y, 1.26)
  const forecourt = new T.Group()
  scene.add(forecourt)
  const gate = workshop(forecourt, map)
  for (const d of [-1, 1]) {
    const b = point(3.14 * d, 0, 0.449)
    for (let j = 0; j < 12; j++) {
      const pos = point(3.13 * d + Math.sin(j * 1.1) * 0.18, j * 0.42 + 0.49, 0.314)
      garden.tuft(pos.x, pos.y, pos.z, 0.482, garden.greens)
      garden.tuft(pos.x + 0.14, pos.y + 0.12, pos.z - 0.32, 0.31, garden.pinks, true, 6)
    }
    for (const h of [1, 4.07]) {
      const box = point(d * 2.24, h, 0.33)
      garden.tuft(box.x, box.y, box.z, 0.32, garden.pinks, true)
    }
    garden.planter(b.x, b.y, b.z, 1.4)
    const pot = point(d * 1.23, 0, 0.73)
    garden.planter(pot.x, pot.y, pot.z)
    const { add } = gate
    const x = d * 1.338,
      y = level(0)
    add('block', '#e4c59d', x, y + 0.591, 0.76, 0.362, 1.182, 0.4)
    add('block', cream, x, y + 1.175, 0.76, 0.476, 0.112, 0.495)
    add('ball', '#fff6d7', x, y + 1.385, 0.76, 0.334, 0.351, 0.332)
    for (let k = 0; k < 6; k++) {
      add(
        'block',
        blue,
        d * (0.103 + k * 0.184),
        y + 0.53,
        0.75,
        0.164,
        0.916 + 0.126 * Math.cos(k * 0.633),
        0.09,
      )
    }
    for (const h of [0.218, 0.711]) add('block', '#216673', d * 0.589, y + h, 0.688, 1.149, 0.102, 0.073)
    add('ball', '#d79534', d * 0.121, y + 0.72, 0.631, 0.094, 0.094, 0.094)
    art.add('block', '#e4c59d', d * 3.261, y + 0.38, 0.76, 3.61, 0.76, 0.42)
    art.add('block', cream, d * 3.261, y + 0.785, 0.76, 3.68, 0.092, 0.56)
    for (let j = 0; j < 6; j++) {
      const a = d * (2.13 + j * 0.53)
      garden.tuft(a, y + 0.986, 0.9, 0.545, garden.greens)
      garden.tuft(a, y + 1.166, 0.74, 0.354, garden.pinks, true, 7)
    }
    for (let j = 0; j < 8; j++)
      garden.cypress(d * (5.96 + j * 0.82) - 2, level(0) - 0.7, 5.18 + j * 0.73, 5.14 + ((j * 3) % 4))
  }
  lamp(gate, -2.24, level(0), 1.33)
  gate.finish()
  for (let i = 0; i < 17; i++) {
    const h = level(0)
    garden.tuft(-5.3 - i * 0.33, h + 0.52, 1.03, 0.814, garden.greens)
    garden.tuft(-5.3 - i * 0.33, h + 0.79, 0.485, 0.43, garden.pinks, true)
    garden.tuft(2.72 + i * 0.31, h + 1.19, 4.93, 0.973, garden.greens)
  }
  garden.pine(2.2, level(0), 5.4, 5.77, true)
  for (const [id, s, style, word] of seaFront) house(1, s, style, word, id)
  for (let s = -9; s < 100; s += r(3, 5)) {
    if (s < 86 && ![11, 49.5, 90.5].some((t) => Math.abs(s - t) < 5))
      garden.cypress(edge(-1, s) - r(6, 9), level(s) - 1, -s, r(7, 13), true)
  }
  for (const [side, s, h] of [
    [1, 9, 5.69],
    [-1, 14.9, 5],
    [1, 20, 5.6],
    [-1, 21, 7.5],
    [1, 33, 6.3],
    [-1, 37.4, 5.44],
    [1, 39, 4.8],

    [1, 61, 6.4],
    [-1, 69, 6.3],
    [1, 78, 4.43],
    [-1, 85, 5.6],
  ]) {
    garden.pine(edge(side, s) + side * 1.21, level(s) - 0.27, -s, h, s === 39 || s === 49.7 || s === 93)
  }
  for (const s of [-1, 14, 24, 28, 36, 65, 68, 81]) {
    garden.cypress(edge(1, s) + 1.32, level(s) - 0.63, -s, r(5.6, 8.3))
  }
  for (let s = -7; s < 95; s += 0.52) {
    if ((s >= 39 && s < 60) || s > 89) continue
    const x = edge(1, s) + 0.68
    const h = level(s)
    garden.tuft(x, h + 0.548, -s, 0.601, garden.greens, false, 9)
    if (Math.sin(s * 1.44) > 0.04) garden.tuft(x - 0.35, h + 0.99, -s, 0.418, garden.pinks, true, 8)
  }
  for (const s of [2.8, 18.5, 31, 40, 58, 72, 89, 98]) {
    lamp(art, edge(1, s) + 0.026, level(s), -s)
  }
  for (const s of [11.7, 29, 41, 51, 59, 75, 90]) {
    const p = vec(edge(-1, s) - 0.41, level(s) + 5.46, -s)
    const q = vec(edge(1, s) + 0.11, level(s) + 4.17, -s - 0.684)
    add('rod', bronze, q.x, level(s) + 2.13, q.z, 0.088, 4.54, 0.088)
    bunting(scene, art, p, q, r)
  }
  return forecourt
}
export function bunting(scene, { pole }, p, q, r) {
  let prev = p
  const flags = ['#e25336', '#f4bb38', '#248a8e', '#fbeec4', '#258e91']
  const v = [],
    idx = [],
    cols = []
  for (let j = 1; j <= 26; j++) {
    const t = j / 26,
      a = p.clone().lerp(q, t)
    a.y -= 0.81 * Math.sin(pi * t)
    pole('#4c3c2e', prev, a, 0.012)
    if (j % 2 === 0) {
      const k = v.length / 3
      v.push(
        ...prev.toArray(),
        ...a.toArray(),
        (prev.x + a.x) / 2,
        a.y - r(0.292, 0.537),
        a.z + r(-0.17, 0.22),
      )
      idx.push(k, k + 1, k + 2)
      for (let u = 0; u < 3; u++) cols.push(...paint(flags[j % 5], u === 2 ? 0.76 : 1).toArray())
    }
    prev = a
  }
  show(scene, geo(v, idx, cols), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), true)
}
function spring(scene) {
  const { x, s } = fountain,
    h = level(s)
  const pos = [],
    cols = []
  const { faces, colors, points } = marble
  for (let i = 0; i < faces.length; i += 4)
    for (let j = 0; j < 3; j++) {
      const k = faces[i + j] * 3
      pos.push(points[k] * 0.00152, points[k + 1] * 0.00152, points[k + 2] * 0.00152)
      cols.push(...paint('#' + colors[faces[i + 3]]).toArray())
    }
  const m = show(
    scene,
    geo(pos, null, cols),
    new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true }),
    true,
  )
  m.position.set(x, h, -s)
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshBasicMaterial({ color: '#d0fcff' }),
    96,
  )
  drops.position.copy(m.position)
  scene.add(drops)
  const mat = new T.Matrix4()
  return (time) => {
    for (let i = 0; i < 96; i++) {
      const a = (Math.floor(i / 12) * pi) / 4,
        t = (i / 12 + time * 1.37) % 1,
        d = 0.628 + 0.469 * t
      mat
        .makeScale(0.024, 0.056, 0.024)
        .setPosition(d * Math.sin(a), 2.028 + 0.14 * t - 1.36 * t * t, d * Math.cos(a))
      drops.setMatrixAt(i, mat)
    }
    drops.instanceMatrix.needsUpdate = true
  }
}
export function lane(scene, art, models, material, garden, blockers, map, pavers) {
  road(scene, art, garden, pavers)
  const gate = buildings(scene, art, models, material, garden, blockers, map)
  const fountainStep = spring(scene)
  return (time, camera) => {
    // Cut away the front fence when the lens is inside the garden.
    gate.visible = camera.position.z < 0.38
    fountainStep(time)
  }
}
