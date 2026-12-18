import { windowScene, sewing, produce, trophy, sail, saw } from './windows.js'
import * as T from 'three'
import { homes } from '../src/town.ts'
import { identity, frontageGarden, joinery } from './trim.js'
import { lots } from './plan.js'
import { ground } from './route.js'
import { strip } from './terrain.js'
import { texture } from '../src/coast.js'
import { vec, show, pi, paint, rand } from './art.js'

const ivory = '#fff0ce',
  ochre = '#cf934e',
  timber = '#80452f',
  dark = '#273439',
  navy = '#1d5263'
const themes = {
  school: ['#ebbb80', '#2a5f57', '1926'],
  clinic: ['#fff9ed', '#a73232', 'ACİL'],
  gym: ['#e6c79b', '#1d5a72', 'SPOR'],
  club: ['#fbefcd', '#166455', '1967'],
  lab: ['#e8efdb', '#226884', 'BİLİM'],
  tailor: ['#ffdfc7', '#923856', 'S'],
  boots: ['#efc98f', '#254232', '10'],
  bikes: ['#fff4d9', '#166387', 'İ'],
  grocer: ['#fae3a5', '#31613a', 'B'],
  wood: ['#e4be83', '#79472f', 'M'],
  hut: ['#f3f0d3', '#225a79', 'D'],
}
export function plate(label, ink, emblem = '✦', wide = false) {
  return texture(1024, 192, (c, w, h) => {
    const r = rand(660)
    c.fillStyle = ink
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 2200; j++) {
      c.fillStyle = j % 2 ? '#ffefc70c' : '#1d100c15'
      c.fillRect(r(-20, w), r(0, h), r(1, 160), r(0.37, 2.1))
    }
    c.strokeStyle = '#ffd489'
    c.lineWidth = 4
    c.strokeRect(10, 11, 1004, 170)
    c.strokeStyle = '#ffdeae83'
    c.lineWidth = 2
    c.strokeRect(18, 19, 988, 153)
    c.textAlign = 'center'
    c.fillStyle = '#fff2ce'
    c.font = wide ? '900 96px Arial' : 'bold 88px Georgia, serif'
    c.fillText(label, 512, 126, 801)
    for (const x of [57, 967]) {
      c.fillStyle = '#ffcf7a'
      c.font = 'bold 47px Georgia,serif'
      c.fillText(emblem, x, 111, 54)
      for (const y of [39, 153]) {
        c.beginPath()
        c.arc(x, y, 5, 0, pi * 2)
        c.fill()
      }
    }
  })
}

// Rotate an entire storefront together, including its slats, stock and signs.
export function frontage(scene, art, lot, y) {
  const { x, s, dir } = lot
  const yaw = lot.yaw ?? (dir > 0 ? pi : 0)
  const c = Math.cos(yaw),
    t = Math.sin(yaw)
  const point = (u, h, b) => vec(x + c * u + t * b, y + h, -s + c * b - t * u)
  function piece(type, col, u, h, b, w, a, d, tilt = 0, roll = 0) {
    art.add(type, col, ...point(u, h, b).toArray(), w, a, d, tilt, yaw, roll)
  }
  const box = (...args) => piece('block', ...args)
  const pole = (col, a, b, r) => art.pole(col, point(...a), point(...b), r)
  function panel(map, u, h, b, w, d, repeat) {
    if (repeat) {
      map = map.clone()
      map.repeat.set(...repeat)
      map.needsUpdate = true
    }
    const board = show(
      scene,
      new T.PlaneGeometry(w, d),
      new T.MeshStandardMaterial({
        map,
        alphaTest: 0.5,
        roughness: 0.84,
        bumpMap: repeat ? map : null,
        bumpScale: 0.32,
      }),
    )
    board.position.copy(point(u, h, b))
    board.rotation.y = yaw + (b < 0 ? pi : 0)
  }
  return { piece, box, pole, point, panel, yaw }
}

function cycle({ piece, pole, box }, u, h, b, col) {
  const wheel = (x) => {
    piece('ring', dark, x, h, b, 0.69, 0.69, 0.69, pi / 2)
    piece('ring', ivory, x, h, b, 0.604, 0.604, 0.604, pi / 2)
    for (let j = 0; j < 8; j++)
      pole(
        '#a7afaf',
        [x, h, b],
        [x + 0.294 * Math.cos((j * pi) / 4), h + 0.294 * Math.sin((j * pi) / 4), b],
        0.006,
      )
  }
  wheel(u - 0.542)
  wheel(u + 0.542)
  const v = [
    [u - 0.542, h, b],
    [u - 0.09, h - 0.063, b],
    [u - 0.169, h + 0.37, b],
    [u + 0.346, h + 0.36, b],
    [u + 0.542, h, b],
    [u + 0.297, h + 0.561, b],
  ]
  for (const [i, j] of [
    [0, 1],
    [0, 2],
    [1, 2],
    [1, 3],
    [2, 3],
    [3, 4],
    [3, 5],
  ])
    pole(col, v[i], v[j], 0.027)
  pole(dark, [u - 0.169, h + 0.37, b], [u - 0.194, h + 0.518, b], 0.024)
  pole(dark, [u + 0.3, h + 0.56, b - 0.22], [u + 0.3, h + 0.56, b + 0.22], 0.024)
  piece('ring', dark, u - 0.09, h - 0.063, b + 0.04, 0.191, 0.191, 0.191, pi / 2)
  box(dark, u - 0.174, h + 0.515, b, 0.267, 0.068, 0.145)
}
function jersey({ box, piece }, x, y, z, col) {
  box(col, x, y, z, 0.489, 0.615, 0.094)
  for (const d of [-1, 1]) {
    box(col, x + d * 0.32, y + 0.172, z, 0.238, 0.246, 0.096, 0, -0.49 * d)
    box(ivory, x + d * 0.388, y + 0.133, z, 0.042, 0.244, 0.107, 0, -0.49 * d)
  }
  box(ivory, x, y + 0.082, z + 0.054, 0.49, 0.091, 0.021)
  piece('ball', dark, x, y + 0.3, z + 0.021, 0.177, 0.132, 0.112)
}
function boot({ piece, box }, x, y, b, color) {
  piece('ball', color, x, y, b, 0.442, 0.124, 0.157)
  piece('ball', color, x - 0.124, y + 0.055, b, 0.191, 0.142, 0.153)
  box(ivory, x, y - 0.052, b, 0.373, 0.031, 0.147)
  for (const a of [-0.05, 0, 0.05]) box(ivory, x + a, y + 0.019, b + 0.072, 0.02, 0.059, 0.023, 0, -0.43)
  for (const a of [-0.139, -0.064, 0.091, 0.145]) box(dark, x + a, y - 0.079, b, 0.034, 0.03, 0.099)
}
function display(scene, f, kind, trim) {
  const { box, piece, pole } = f
  for (const d of [-1, 1]) {
    const u = d * 2.194
    windowScene(scene, f.point, f.yaw, kind, d, u, 0.288)
    box('#293c3e', u, 1.327, 0.234, 2.38, 1.933, 0.086)
    box('#f9b452', u, 2.201, 0.319, 2.23, 0.061, 0.114)
    box(timber, u, 0.451, 0.315, 2.476, 0.183, 0.46)
    for (const offset of [-1, 1]) box(trim, u + offset * 1.226, 1.339, 0.295, 0.103, 2.084, 0.287)
    if (kind === 'bikes') {
      if (d > 0) cycle(f, u, 0.934, 0.448, '#64c8ac')
      else {
        for (const side of [-1, 1]) {
          const x = u + side * 0.514
          pole(ochre, [x, 2.125, 0.447], [x, 1.579, 0.447], 0.018)
          piece('ring', dark, x, 1.185, 0.439, 0.926, 0.926, 0.926, pi / 2)
          piece('ring', side === 1 ? ivory : ochre, x, 1.185, 0.439, 0.803, 0.803, 0.803, pi / 2)
        }
      }
    } else if (kind === 'boots') {
      if (d > 0) {
        trophy(f, u)
        continue
      }
      for (let j = 0; j < 3; j++) {
        box('#c48b55', u, 0.658 + j * 0.48, 0.411, 2.32, 0.06, 0.308)
        for (let i = 0; i < 3; i++)
          boot(
            f,
            u + (i - 1) * 0.703,
            0.782 + j * 0.48,
            0.446,
            ['#f89936', '#fff5d8', '#c83929', '#1c8a8c', '#1a2731'][(i + 2 * j) % 5],
          )
      }
    } else if (kind === 'tailor') {
      if (d < 0) {
        sewing(f, u)
        continue
      }
      pole(ochre, [u - 1.07, 2.013, 0.387], [u + 1.07, 2.013, 0.387], 0.021)
      for (const a of [-1, 1]) {
        jersey(f, u + a * 0.525, 1.561, 0.435, a < 0 ? '#2b8088' : '#c63d42')
        pole(ochre, [u + a * 0.525, 1.86, 0.386], [u + a * 0.525, 2.013, 0.386], 0.014)
      }
      for (let j = 0; j < 7; j++)
        piece(
          'rod',
          ['#c98543', '#2f918c', '#ede5b3', '#dd6483'][j % 4],
          u - 0.904 + j * 0.3,
          0.761,
          0.43,
          0.23,
          0.47,
          0.23,
        )
    } else if (kind === 'wood') {
      if (d < 0) {
        saw(f, u)
        continue
      }
      for (let i = 0; i < 3; i++) {
        const v = u + (i - 1) * 0.634
        box(ochre, v, 1.351, 0.349, 0.075, 0.717, 0.073, 0, 0.21)
        box('#475152', v - 0.084, 1.689, 0.396, 0.303, 0.152, 0.11, 0, 0.21)
      }
      for (let j = 0; j < 4; j++) box(j % 2 ? ochre : ivory, u, 0.598 + 0.098 * j, 0.47, 2.17, 0.087, 0.301)
    } else if (kind === 'hut') {
      if (d > 0) {
        sail(f, u)
        continue
      }
      piece('ring', '#ee522d', u, 1.43, 0.419, 0.966, 0.966, 0.966, pi / 2)
      for (const a of [-1, 1]) {
        box(ivory, u + a * 0.447, 1.43, 0.453, 0.097, 0.16, 0.086)
        box(ivory, u, 1.43 + a * 0.447, 0.453, 0.16, 0.095, 0.086)
      }
    } else {
      produce(f, u, d)
    }
  }
  if (kind === 'bikes') {
    const p = f.point(-2.22, 0, 1.139)
    cycle(f, -2.22, ground(p.x, -p.z) - p.y + 0.344, 1.139, '#ef7b29')
  }
  if (kind === 'wood')
    for (let i = 0; i < 5; i++)
      pole(timber, [-3.27, 0.135 + 0.166 * i, 1.042], [-1.13, 0.135 + 0.166 * i, 1.042], 0.097)
}
export function recolor(mesh, wall, trim) {
  // Share positions and indices. Each house has its own limewash and painted wood.
  const g = new T.BufferGeometry()
  for (const [key, attr] of Object.entries(mesh.attributes)) g.setAttribute(key, attr)
  g.setIndex(mesh.index)
  const colors = mesh.attributes.color.clone()
  const walls = ['#fff3da', '#f7ead0', '#f0c190', '#f6e6c6'].map((p) => paint(p))
  const trims = ['#216673', '#316693', '#ba4931', '#35705a'].map((p) => paint(p))
  const c = new T.Color(),
    a = paint(wall),
    b = paint(trim)
  const close = (col) => Math.abs(c.r - col.r) + Math.abs(c.g - col.g) + Math.abs(c.b - col.b) < 0.009
  for (let i = 0; i < colors.count; i++) {
    c.fromBufferAttribute(colors, i)
    if (walls.some(close)) colors.setXYZ(i, a.r, a.g, a.b)
    if (trims.some(close)) colors.setXYZ(i, b.r, b.g, b.b)
  }
  g.setAttribute('color', colors)
  return g
}

function civic(f, kind, label, wall, trim, tiles) {
  const { box, piece, panel, pole } = f
  const school = kind === 'school',
    lab = kind === 'lab',
    clinic = kind === 'clinic',
    gym = kind === 'gym'
  const h = gym ? 5.5 : 6.78,
    w = school ? 18.6 : 14.9
  box(wall, 0, h / 2 - 0.93, -2.507, w, h + 1.86, 5.01)
  box(ochre, 0, 0.466, 0.037, w + 0.12, 0.861, 0.248)
  panel(tiles.lime, 0, 0.496, 0.174, w, 0.894, [w / 3, 1])
  for (let i = 0; i < 2; i++) {
    const a = i === 0 ? 3.205 : h - 0.062
    box(ivory, 0, a, 0.112, w + 0.42, 0.217, 0.342)
    box(trim, 0, a - 0.147, 0.107, w + 0.361, 0.073, 0.325)
  }
  for (let d of [-1, 1]) {
    const bays = school ? 4 : 3
    for (let j = 0; j < bays; j++)
      for (let k = 0; k < 2; k++) {
        const u = d * (2.94 + j * 1.744),
          y = k === 1 ? h - 1.853 : 1.982
        const length = gym && k ? 1.18 : 1.77
        box(trim, u, y, 0.086, 1.389, length + 0.203, 0.111)
        box('#345c6b', u, y, 0.167, 1.224, length, 0.08)
        box('#76a1ab', u, y + 0.25 * length, 0.216, 1.173, 0.42 * length, 0.031)
        for (let v of [-1, 1]) box(ivory, u + v * 0.608, y, 0.228, 0.067, length, 0.114)
        box(ivory, u, y, 0.25, 0.052, length, 0.102)
        box(ivory, u, y, 0.253, 1.248, 0.059, 0.091)
        box(ivory, u, y - length / 2 - 0.068, 0.182, 1.539, 0.139, 0.366)
        if (school || kind === 'club') box(ochre, u, y + length / 2 + 0.074, 0.169, 1.538, 0.124, 0.319)
      }
    for (const v of [1.627, w * 0.5 - 0.151]) {
      box(ivory, d * v, h / 2, 0.18, 0.384, h, 0.451)
      for (const y of [0.22, h - 0.236]) box(wall, d * v, y, 0.18, 0.566, 0.44, 0.55)
    }
    box(trim, d * 0.677, 1.37, 0.15, 1.334, 2.69, 0.221)
    box('#30505b', d * 0.677, 1.618, 0.281, 1.077, 1.928, 0.069)
    box(ochre, d * 0.181, 1.202, 0.39, 0.055, 0.538, 0.084)
    for (const v of [-1.2, -3.67])
      for (let y of [1.69, h - 1.55]) {
        box(trim, d * w * 0.501, y, v, 0.092, 1.67, 1.47)
        box('#4f7581', d * (w * 0.5 + 0.074), y, v, 0.091, 1.479, 1.294)
        box(ivory, d * (w * 0.5 + 0.135), y, v, 0.069, 1.49, 0.075)
      }
  }
  box(trim, 0, 2.889, 0.637, 4.362, 0.223, 1.645)
  box(ivory, 0, 3.002, 0.649, 4.486, 0.089, 1.699)
  panel(plate(label, trim, '✦', true), 0, 3.644, 0.543, 4.886, 0.916)
  box('#533c32', 0, 3.637, 0.468, 4.945, 1.003, 0.119)
  if (school || kind === 'club') {
    for (const d of [-1, 1]) {
      box('#b95837', 0, h + 0.413, -2.5 + d * 1.472, w + 0.86, 0.217, 3.094, 0.289 * d)
      for (let i = -w / 2; i < w / 2; i += 0.24)
        box('#df764b', i, h + 0.555, -2.5 + d * 1.47, 0.087, 0.073, 3.081, 0.289 * d)
    }
    box(wall, 0, h - 0.465, 0.22, 3.23, 2.693, 0.512)
    box(trim, 0, h + 0.887, 0.259, 3.59, 0.257, 0.739)
    const mark = texture(512, 512, (c) => {
      c.translate(256, 256)
      c.fillStyle = ivory
      c.beginPath()
      c.arc(0, 0, 247, 0, 7)
      c.fill()
      c.strokeStyle = trim
      c.lineWidth = 22
      c.stroke()
      c.fillStyle = trim
      for (let i = 0; i < 12; i++) {
        c.rotate(pi / 6)
        c.fillRect(-8, -216, 16, 41)
      }
      if (school) {
        c.fillRect(-9, -116, 18, 118)
        c.rotate(-1.065)
        c.fillRect(-6, -185, 12, 193)
      } else {
        c.font = 'bold 112px Georgia'
        c.textAlign = 'center'
        c.fillText('1967', 0, 33)
      }
    })
    panel(mark, 0, h - 0.491, 0.503, 1.983, 1.983)
  } else {
    box(trim, 0, h + 0.056, -2.476, w + 0.73, 0.24, 5.73)
    box(ivory, 0, h + 0.274, -2.476, w + 0.51, 0.213, 5.5)
    if (clinic) {
      piece('rod', ivory, 0, 5.292, 0.19, 2.05, 0.208, 2.05, pi / 2)
      piece('rod', trim, 0, 5.292, 0.359, 1.671, 0.174, 1.671, pi / 2)
      piece('rod', ivory, 0.241, 5.387, 0.476, 1.386, 0.143, 1.386, pi / 2)
    }
    if (lab) {
      piece('ball', '#9ebac4', -3, h + 0.161, -2.25, 4.489, 4.3, 4.493)
      box(navy, -3, h + 0.283, -2.22, 4.902, 0.29, 4.774)
      piece('rod', '#e7e5d5', -3, h + 1.82, -1.267, 0.659, 2.013, 0.659, 0.952)
      for (let i = 0; i < 3; i++) box('#497491', 3, h + 0.76, -3 + i * 1.189, 4.46, 0.127, 1.096, 0.234)
    }
    if (gym) for (let i = -3; i <= 3; i++) box('#7d9698', i * 2.04, h + 0.661, -2.507, 1.85, 0.44, 4.13)
  }
  identity(f, kind, w, trim, h)
  for (let i = 0; i < 3; i++)
    box('#d8c4a7', 0, 0.081 - i * 0.077, 0.412 + 0.29 * i, 3.721 + i * 0.45, 0.144, 0.352)
}
export function architecture(scene, art, models, material, plants, tiles, blockers) {
  const roofs = material.clone()
  roofs.onBeforeCompile = material.onBeforeCompile
  roofs.side = T.DoubleSide
  const locals = [
    ['#fff7de', '#38587a'],
    ['#f6d1b2', '#7d3c31'],
    ['#f1e2b9', '#456a4d'],
    ['#e6f0ec', '#246375'],
    ['#f0c19c', '#a04a35'],
    ['#ffedd5', '#28453f'],
    ['#fff1da', '#356e94'],
  ]
  for (const [i, lot] of lots.entries()) {
    const { x, s, dir, name, id, kind } = lot
    const y = ground(x, s)
    const f = frontage(scene, art, lot, y)
    const resident = homes.find((h) => h.id === id)
    const [wall, trim, mark] = themes[kind] ?? locals[i % locals.length]
    const publicHall = ['school', 'clinic', 'lab', 'club', 'gym'].includes(kind)
    blockers.push({
      base: f.point(0, 0, 0),
      yaw: f.yaw,
      w: publicHall ? (kind === 'school' ? 9.6 : 7.61) : 3.96,
      d: publicHall ? 0.64 : 1.16,
      top: 8,
    })
    const depth = publicHall ? 3.38 : 3.08
    strip(
      scene,
      tiles.paving,
      x - depth,
      x + depth,
      Math.min(s, s + dir * 4),
      Math.max(s, s + dir * 4),
      6,
      0.005,
    )
    if (publicHall) civic(f, kind, name, wall, trim, tiles)
    else {
      frontageGarden(f, plants, kind, wall, trim)
      const style = resident
        ? kind === 'villa'
          ? 'konak'
          : 'ev'
        : ['boots', 'tailor', 'grocer'].includes(kind)
          ? 'lokanta'
          : 'kahve'
      const top = ['lokanta', 'konak'].includes(style) ? 6.1 : 3.05
      joinery(f, plants, kind, top, trim)
      // From the lower streets the stepped houses expose a stone foundation.
      f.box('#b4a186', 0, -1.655, -2.66, 7.46, 3.361, 5.33)
      f.panel(tiles.lime, 0, -1.431, -5.346, 7.431, 2.86, [2.5, 2.12])
      for (const side of [-1, 1]) {
        for (let j = 0; j < top - 1; j += 3.05) {
          const u = side * 1.926
          f.box(trim, u, 1.584 + j, -5.317, 1.553, 1.731, 0.108)
          f.box('#365c62', u, 1.584 + j, -5.393, 1.337, 1.532, 0.093)
          f.box(ivory, u, 1.584 + j, -5.464, 1.446, 0.065, 0.067)
          f.box(ivory, u, 1.584 + j, -5.464, 0.057, 1.593, 0.063)
          f.box(ochre, u, 0.754 + j, -5.425, 1.818, 0.163, 0.339)
        }
      }
      const house = show(scene, recolor(models[style], wall, trim), material, true)
      house.position.copy(f.point(0, 0.021, 0))
      house.rotation.y = f.yaw
      const roof = show(scene, models.tiles, roofs, true)
      roof.position.copy(f.point(0, top + 0.021, 0))
      roof.rotation.y = f.yaw
      if (resident) {
        f.panel(plate(resident.names, trim), 0, 2.583, 0.434, 1.716, 0.314)
        for (let j = 0; j < 13; j++) {
          const p = f.point(1.53 + j * 0.151, top - 0.278 + 0.17 * Math.sin(j), 0.31)
          plants.tuft(p.x, p.y, p.z, 0.405, plants.greens, false, 7)
          plants.tuft(p.x, p.y + 0.124, p.z + dir * -0.132, 0.298, plants.pinks, true, 6)
        }
      } else {
        display(scene, f, kind, trim)
        const h = top > 5 ? 3.393 : 2.526,
          b = top > 5 ? 0.32 : 1.623
        f.box(timber, 0, h, b, 3.911, 0.768, 0.112)
        f.panel(plate(name, trim, mark), 0, h, b + 0.064, 3.841, 0.721)
      }
    }
    for (const side of [-1, 1]) {
      const p = f.point(side * (publicHall ? 2.61 : kind === 'grocer' ? 3.812 : 3.26), 0, 1.085)
      plants.planter(p.x, ground(p.x, -p.z), p.z, publicHall ? 1.56 : 1.061)
      const q = f.point(side * (publicHall ? 4.5 : 1.833), 0, 0.71)
      if (publicHall || resident) {
        plants.tuft(q.x, y + 0.442, q.z, 0.586, plants.greens, false, 12)
        plants.tuft(q.x, y + 0.706, q.z, 0.328, plants.pinks, true, 7)
      }
    }
  }
}
