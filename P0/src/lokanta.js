import * as T from 'three'
import { artwork, texture } from './coast.js'
import { starter } from './career.ts'
import { diningSeats, hasNote } from './diner.ts'

const cream = '#fff0c8',
  brick = '#ba4932',
  green = '#23625e',
  aqua = '#40968b',
  dark = '#183d40',
  oak = '#a85835',
  walnut = '#6a3724',
  brass = '#e8a858'
const tau = Math.PI * 2
function tiles(random) {
  return texture(1536, 920, (c, w, h) => {
    c.fillStyle = '#ad8662'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 20; i++)
      for (let j = 0; j < 12; j++) {
        const size = w / 20,
          x = (i + 0.5) * size,
          y = (j + 0.5) * size
        c.save()
        c.translate(x, y)
        const border = i === 0 || i === 19 || j === 0 || j === 11
        c.fillStyle = border ? '#456e69' : (i + j) % 2 ? '#e9c596' : '#f3d5a6'
        c.beginPath()
        c.roundRect(-37.4, -37.4, 74.8, 74.8, 3)
        c.fill()
        if (border) {
          for (let k = 0; k < 4; k++) {
            c.rotate(Math.PI / 2)
            c.fillStyle = '#fff0ca'
            c.beginPath()
            c.moveTo(0, 32)
            c.quadraticCurveTo(23, 9, 0, 6)
            c.quadraticCurveTo(-23, 9, 0, 32)
            c.fill()
            c.fillStyle = '#d07a45'
            c.beginPath()
            c.arc(23, 23, 6, 0, tau)
            c.fill()
          }
        } else {
          for (let k = 0; k < 4; k++) {
            c.rotate(Math.PI / 2)
            c.fillStyle = (i + j) % 2 ? '#99503a' : '#ba6345'
            c.beginPath()
            c.moveTo(37, 37)
            c.lineTo(37, 24)
            c.lineTo(24, 37)
            c.fill()
            c.fillStyle = '#ce915f'
            c.beginPath()
            c.arc(24, 24, 1.8, 0, tau)
            c.fill()
          }
        }
        c.restore()
      }
    for (let i = 0; i < 93000; i++) {
      c.fillStyle = i % 2 ? '#7b422019' : '#ffeed921'
      c.fillRect(random() * w, random() * h, 1 + 3 * random(), 1.5)
    }
  })
}

function chalkboard() {
  return texture(896, 420, (c, w, h) => {
    c.fillStyle = '#18403d'
    c.fillRect(0, 0, w, h)
    c.lineWidth = 3
    c.strokeStyle = '#dbaf70'
    c.strokeRect(17, 17, w - 34, h - 34)
    c.strokeStyle = '#dbaf7060'
    c.strokeRect(24, 24, w - 48, h - 48)
    c.textAlign = 'center'
    c.fillStyle = '#ffda88'
    c.font = 'italic bold 108px Georgia, serif'
    c.fillText('Hande’nin', 448, 137)
    c.fillStyle = '#fff4d2'
    c.font = '900 52px nunito-sans, sans-serif'
    c.fillText('L O K A N T A S I', 448, 203)
    c.fillStyle = '#e3b77a'
    c.fillRect(113, 237, 670, 3)
    c.font = 'italic bold 62px Georgia,serif'
    c.fillStyle = '#fff5de'
    c.fillText('Mercimek    ·    15 akçe', 448, 337)
    for (const x of [123, 773]) {
      c.save()
      c.translate(x, 111)
      c.rotate(x > 448 ? 0.62 : -0.62)
      for (let j = 0; j < 4; j++)
        for (const s of [-1, 1]) {
          c.fillStyle = j % 2 ? '#accc87' : '#7eb891'
          c.beginPath()
          c.ellipse(s * 11, j * 23 - 28, 8, 18, s * 0.69, 0, tau)
          c.fill()
        }
      c.restore()
    }
  })
}

function chairs(a, x, z, s) {
  const { block } = a
  for (const d of [-1, 1])
    for (const k of [-1, 1]) block(walnut, x + d * 0.208, 0.244, z + k * 0.22, 0.071, 0.49, 0.077)
  block(oak, x, 0.466, z, 0.554, 0.067, 0.55)
  block(green, x, 0.518, z, 0.52, 0.069, 0.528)
  for (const d of [-1, 1])
    block(walnut, x - 0.248 * s, 0.746, z + 0.234 * d, 0.063, 0.556, 0.064, 0, 0, 0.08 * s)
  for (let k = 0; k < 2; k++) block(oak, x - (0.257 + k * 0.018) * s, 0.83 + k * 0.137, z, 0.055, 0.12, 0.47)
}

function table(a, x, z, s, cloth) {
  const { block, pot, ring, oval, plane } = a
  for (const d of [-1, 1])
    for (const k of [-1, 1]) block(walnut, x + d * 0.752, 0.398, z + k * 0.63, 0.12, 0.8, 0.124)
  block(oak, x, 0.759, z, 1.81, 0.124, 1.61)
  plane(cloth, x, 0.824, z, 1.81, 1.616, true)
  plane(cloth, x, 0.713, z + 0.811, 1.81, 0.225)
  for (const t of [-1, 1]) {
    const u = x + t * 0.512
    pot(cream, u, 0.842, z, 0.26, 0.034, 0.212)
    ring(aqua, u, 0.863, z, 0.223, 0.012)
    block('#6e8380', u, 0.848, z + 0.329, 0.276, 0.022, 0.03)
    oval('#d0e3df', u - t * 0.121, 0.86, z + 0.328, 0.068, 0.017, 0.047)
    pot(cream, u, 0.843, z - 0.46, 0.121, 0.024)
    pot('#a64223', u, 0.927, z - 0.46, 0.079, 0.135, 0.055)
    pot('#571d13', u, 0.995, z - 0.46, 0.069, 0.008)
    ring('#ffda82', u, 0.991, z - 0.46, 0.075, 0.009)
  }
  pot(aqua, x, 0.97, z - 0.41, 0.099, 0.3, 0.147)
  for (let j = 0; j < 8; j++) {
    const t = j * 2.4
    block(
      '#6c7a39',
      x + 0.067 * Math.sin(t),
      1.208,
      z - 0.41 + 0.05 * Math.cos(t),
      0.017,
      0.304,
      0.016,
      0.28,
      t,
    )
    oval(
      j % 2 ? '#d0384f' : '#ffe1be',
      x + 0.135 * Math.sin(t),
      1.327 + 0.031 * (j % 3),
      z - 0.41 + 0.102 * Math.cos(t),
      0.085,
      0.075,
      0.082,
    )
  }
  pot('#bb773c', x, 0.891, z + 0.424, 0.241, 0.135, 0.185)
  for (let i = -1; i <= 1; i++) oval('#f1ac4d', x + 0.104 * i, 0.976, z + 0.413, 0.096, 0.113, 0.14, 0.25, i)
  chairs(a, x + s * 1.33, z, -s)
  chairs(a, x - s * 1.33, z, s)
}

function shelves(a) {
  const { block, pot, oval, ring, random } = a
  for (const s of [-1, 1]) {
    const x = 4.37 * s
    block(walnut, x, 1.99, -3.39, 2.31, 2.16, 0.135)
    const glass = a.plane(artwork('bay'), x, 2.03, -3.306, 2.1, 1.92, false, false)
    glass.material.color.set('#fff6e4')
    for (const i of [-1, 0, 1]) {
      block(cream, x + 1.05 * i, 2.03, -3.25, 0.064, 1.92, 0.066)
      block(cream, x, 2.03 + 0.95 * i, -3.25, 2.11, 0.065, 0.056)
    }
    block(oak, x, 1.026, -3.22, 2.43, 0.126, 0.421)
    for (let i = -5; i <= 5; i++) {
      block(i % 2 ? cream : brick, x + i * 0.209, 2.96, -3.079, 0.213, 0.061, 0.529, 0.29)
      block(i % 2 ? cream : brick, x + i * 0.209, 2.8, -2.83, 0.211, 0.19, 0.056)
    }
    block(oak, x, 0.516, -2.97, 2.62, 1.01, 0.935)
    block('#f7d09f', x, 1.044, -2.97, 2.7, 0.078, 0.95)
    a.plant(x + s * 0.709, 1.09, -2.935, 0.95)
    for (let k = 0; k < 7; k++) pot(cream, x - s * 0.77, 1.121 + k * 0.054, -2.925, 0.236, 0.049, 0.176)
    for (let k = 0; k < 4; k++) {
      const u = x - s * 0.097 + 0.176 * (k % 2)
      const z = -2.892 + Math.floor(k / 2) * 0.223
      pot(k % 2 ? green : '#ad6234', u, 1.305, z, 0.091, 0.43)
      pot(k % 2 ? green : '#ad6234', u, 1.584, z, 0.044, 0.15)
      pot(cream, u, 1.331, z, 0.097, 0.161)
    }
    // Hanging copper lights and wall hooks.
    const u = 2.98 * s
    pot(walnut, u, 3.389, -1.96, 0.021, 1.02)
    pot(brass, u, 2.886, -1.96, 0.075, 0.156)
    pot('#ab592c', u, 2.674, -1.96, 0.096, 0.288, 0.319)
    ring(brass, u, 2.536, -1.96, 0.322, 0.027)
    oval('#ffda78', u, 2.536, -1.96, 0.152, 0.129, 0.151)
  }
  block(walnut, 0, 2.123, -3.32, 3.3, 1.779, 0.14)
  a.plane(chalkboard(), 0, 2.123, -3.233, 3.154, 1.628, false, false)
  block(walnut, -2.386, 2.853, -3.271, 1.343, 0.101, 0.138)
  for (let i = 0; i < 3; i++) {
    const x = -2.819 + i * 0.43
    block('#56352a', x, 2.586, -3.185, 0.05, 0.579, 0.07)
    oval('#843f21', x, 2.192, -3.178, 0.212, 0.237, 0.069)
    oval('#c97b38', x, 2.192, -3.143, 0.189, 0.214, 0.071)
    oval('#9e5026', x, 2.192, -3.099, 0.148, 0.168, 0.044)
  }
  for (const y of [1.58, 2.194]) {
    block(walnut, 2.4, y, -3.186, 1.353, 0.098, 0.391)
    for (let i = 0; i < 4; i++) {
      const x = 1.92 + i * 0.31
      const h = 0.224 + 0.17 * random()
      pot([brick, '#d68436', green, '#a4441c'][i], x, y + h / 2 + 0.052, -3.17, 0.123, h)
      pot('#754326', x, y + h + 0.073, -3.17, 0.136, 0.065)
      block(cream, x, y + 0.047 + h * 0.5, -3.049, 0.156, 0.113, 0.014)
    }
  }
}

function counter(a) {
  const { block, pot, oval, ring } = a
  // Paneled counter, cutting board and recipe stand.
  block(dark, 0, 0.474, -1.546, 11.48, 0.95, 0.968)
  for (let i = -9; i <= 9; i++) {
    const x = i * 0.597
    block(green, x, 0.494, -1.058, 0.564, 0.758, 0.049)
    block('#367d71', x, 0.506, -1.023, 0.467, 0.635, 0.027)
    block(green, x, 0.508, -1.006, 0.388, 0.563, 0.027)
    block(brass, x, 0.608, -0.987, 0.053, 0.053, 0.034, 0, 0, Math.PI / 4)
  }
  block(oak, 0, 0.984, -1.55, 11.64, 0.131, 1.109)
  block('#e1ac68', 0, 1.053, -1.55, 11.66, 0.047, 1.117)
  block(brass, 0, 0.163, -0.982, 11.46, 0.052, 0.076)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const x = side < 0 ? -4.787 : 3.073
      pot(cream, x, 1.112 + 0.063 * j, -1.662, 0.263, 0.073, 0.147)
      ring(green, x, 1.14 + 0.063 * j, -1.662, 0.255, 0.015)
    }
  }
  pot('#8e4223', -3.26, 1.286, -1.582, 0.46, 0.437, 0.352)
  for (const side of [-1, 1]) block(walnut, -3.26 + side * 0.492, 1.414, -1.582, 0.267, 0.075, 0.093)
  ring(brass, -3.26, 1.509, -1.582, 0.454, 0.04)
  pot('#f49731', -3.26, 1.508, -1.582, 0.418, 0.034)
  for (let i = 0; i < 26; i++) {
    const t = i * 2.4
    oval(
      i % 2 ? '#64762a' : cream,
      -3.26 + Math.cos(t) * i * 0.013,
      1.531,
      -1.582 + Math.sin(t) * i * 0.013,
      0.032,
      0.012,
      0.028,
    )
  }
  block('#ae6137', 1.48, 1.132, -1.493, 1.52, 0.114, 0.757)
  for (let k = -3; k <= 3; k++)
    block(k % 2 ? '#ce8b49' : '#c88243', 1.48, 1.187, -1.493 + k * 0.1, 1.505, 0.01, 0.099)
  pot('#6a4832', 0.089, 1.178, -1.477, 0.364, 0.19, 0.249)
  for (let j = 0; j < 8; j++) {
    const u = 0.089 + 0.211 * Math.sin(j * 2.4),
      v = -1.477 + 0.23 * Math.cos(j * 2.4)
    oval(brick, u, 1.306 + (j % 2) * 0.154, v, 0.154, 0.147, 0.143)
    oval('#758437', u, 1.444 + (j % 2) * 0.154, v, 0.065, 0.033, 0.065)
  }
  for (const s of [-1, 1]) {
    block(walnut, 4.38 + s * 0.3, 1.178, -1.51, 0.615, 0.061, 0.718, 0.24, 0, s * 0.19)
    block(cream, 4.38 + s * 0.3, 1.224, -1.51, 0.559, 0.065, 0.666, 0.24, 0, s * 0.19)
    for (let j = -2; j < 3; j++)
      block(
        '#b78351',
        4.38 + s * 0.3,
        1.264 - j * 0.022,
        -1.51 + j * 0.089,
        0.388,
        0.004,
        0.017,
        0.24,
        0,
        s * 0.19,
      )
  }
  block(brick, 4.431, 1.15, -1.073, 0.056, 0.026, 0.331, 0.34)
}

function diningRoom(a) {
  const { block, plane, plant, random } = a
  plane(tiles(random), 0, 0, 0, 11.68, 7, true)
  block(walnut, 0, -0.228, 0, 12, 0.44, 7.18)
  block('#efc48b', 0, 1.774, -3.547, 11.92, 3.54, 0.262)
  block(walnut, 0, 3.548, -3.516, 12.07, 0.173, 0.4)
  for (const s of [-1, 1]) {
    block('#d8a370', s * 5.906, 0.534, 0, 0.211, 1.068, 7.11)
    block(walnut, s * 5.906, 1.095, 0, 0.278, 0.099, 7.11)
    block(walnut, s * 5.79, 1.78, -3.315, 0.161, 3.54, 0.196)
    for (let i = 0; i < 6; i++) {
      block(green, s * 5.784, 0.489, -2.697 + i * 1.12, 0.141, 0.774, 0.994)
    }
    plant(s * 5.282, 0, 2.94, 1.45)
    block(walnut, s * 3.584, 0.128, 3.494, 4.74, 0.29, 0.155)
    block(cream, s * 3.584, 0.288, 3.494, 4.74, 0.057, 0.174)
  }
  const mat = texture(640, 208, (c, w, h) => {
    c.fillStyle = '#8f3825'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#ffe5a5'
    c.lineWidth = 5
    c.strokeRect(9, 8, w - 18, h - 16)
    c.fillStyle = '#fff1c7'
    c.textAlign = 'center'
    c.font = '900 67px nunito-sans, sans-serif'
    c.fillText('YELBURNU', 320, 99)
    c.beginPath()
    c.moveTo(261, 125)
    c.lineTo(320, 167)
    c.lineTo(379, 125)
    c.stroke()
  })
  plane(mat, 0, 0.01, 2.971, 2.32, 0.887, true)
  const cloth = texture(640, 560, (c, w, h) => {
    c.fillStyle = '#ffeacd'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#b62c2059'
    for (let j = 0; j < w; j += 80) {
      c.fillRect(j, 0, 40, h)
      c.fillRect(0, j, w, 40)
    }
    for (let j = 0; j < w; j += 4) {
      c.fillStyle = '#7d2a140b'
      c.fillRect(j, 0, 1, h)
      c.fillRect(0, j, w, 1)
    }
    c.strokeStyle = cream
    c.lineWidth = 8
    c.strokeRect(10, 10, 620, 540)
  })
  for (const seat of diningSeats) {
    const s = Math.sign(seat.x)
    table(a, seat.x + 1.33 * s, seat.z, s, cloth)
  }
  const pools = texture(1024, 640, (c) => {
    c.transform(1, 0, -0.38, 1, 123, 0)
    c.fillStyle = '#ffde9299'
    for (const x of [86, 802]) {
      for (const dx of [0, 84]) {
        c.fillRect(x + dx, 261, 76, 92)
        c.fillRect(x + dx, 363, 76, 104)
      }
    }
  })
  const light = plane(pools, 0, 0.008, 0, 11.65, 7, true, false, 0.63)
  light.material.blending = T.AdditiveBlending
  return light
}

export function makeSandwich(root, workshop) {
  const g = new T.Group()
  root.add(g)
  const { oval, finish } = workshop(g)
  oval('#d88736', 0, 0, 0, 0.208, 0.056, 0.106)
  oval('#6d8f39', 0, 0.039, 0, 0.216, 0.024, 0.117)
  oval('#e65629', 0, 0.065, 0, 0.205, 0.028, 0.116)
  oval('#efa647', 0, 0.107, 0, 0.211, 0.066, 0.112)
  for (let j = -1; j <= 1; j++) oval('#ffdd8e', j * 0.088, 0.163, 0, 0.017, 0.014, 0.064, 0, 0.37)
  finish()
  g.visible = false
  return g
}

export function lokanta(root, workshop, athlete) {
  const a = workshop(root)
  const light = diningRoom(a)
  shelves(a)
  counter(a)
  a.finish()
  const chef = athlete(root, 3, {
    ...starter,
    gender: 0,
    street: true,
    casual: true,
    cut: 1,
    role: 'cook',
    localColor: '#ad432e',
    hair: 1,
    skin: 1,
    localPants: '#40372c',
  })
  const steam = new T.InstancedMesh(
    new T.SphereGeometry(1, 8, 5),
    new T.MeshBasicMaterial({ color: '#fff9e4', transparent: true, depthWrite: false, opacity: 0.135 }),
    22,
  )
  steam.frustumCulled = false
  root.add(steam)
  const m = new T.Matrix4()
  const halves = [makeSandwich(root, workshop), makeSandwich(root, workshop)]
  const parcel = new T.Group()
  root.add(parcel)
  const p = workshop(parcel)
  p.block('#f6dfad', 0, 0.095, 0, 0.78, 0.2, 0.39)
  for (const s of [-1, 1]) p.block(brick, s * 0.183, 0.107, 0, 0.026, 0.21, 0.401)
  p.block(brick, 0, 0.202, 0, 0.79, 0.024, 0.024)
  p.finish()
  const note = new T.Group()
  root.add(note)
  const memo = workshop(note)
  memo.block('#ffca3e', 4.65, 1.337, -1.51, 0.406, 0.016, 0.356, 0.24, 0.12, 0.19)
  memo.finish()

  let x = -1.1,
    phase = 0,
    lastTime = 0
  return (life, time) => {
    const { c, gesture, progress } = life,
      w = c.walk
    const wrapping = gesture === 'pack'
    const dt = Math.max(0, Math.min(time - lastTime, 0.08))
    lastTime = time
    const destination = wrapping || (w.x > 0.45 && w.z < 0.75) ? 1.48 : -1.1
    const dx = T.MathUtils.clamp(destination - x, -dt * 2.51, dt * 2.51)
    x += dx
    phase += Math.abs(dx) * 4.52
    const walking = Math.abs(dx) > 0.0001
    const yaw = walking
      ? Math.sign(dx) * 1.21
      : T.MathUtils.clamp(Math.atan2(w.x - x, w.z + 2.39), -0.72, 0.72)
    chef(
      {
        x,
        z: -2.385,
        face: { x: Math.sin(yaw), z: Math.cos(yaw) },
        step: phase,
        v: { x: walking ? 2.5 : 0, z: 0 },
        guard: 0,
        walking,
        tending: !walking,
        attention: wrapping ? 0 : Math.max(0, 1 - Math.abs(w.z + 0.5) / 2.4),
      },
      time * 60,
      0,
      null,
    )
    light.position.x = Math.sin((c.minute - 700) / 318) * 0.35
    note.visible = hasNote(c)
    const packed = wrapping && progress > 0.56
    for (let i = 0; i < 2; i++) {
      const g = halves[i]
      g.visible = !packed
      g.scale.setScalar(1.53)
      g.position.set(1.48 + (i - 0.5) * (wrapping ? 0.71 - 0.21 * progress : 0.71), 1.276, -1.54)
    }
    parcel.visible = packed
    parcel.position.set(
      1.48,
      1.21 + Math.max(0, progress - 0.7) * 0.43,
      -1.52 + Math.max(0, progress - 0.56) * 1.63,
    )
    for (let i = 0; i < steam.count; i++) {
      const t = (time * 0.56 + i * 0.393) % 1
      const r = Math.sin(t * Math.PI) * 0.077
      m.makeScale(r, 1.49 * r, r).setPosition(
        -3.26 + Math.sin(i * 4 + t * 5) * 0.245,
        1.53 + t * 0.795,
        -1.582 + Math.cos(i * 2.4 + t) * 0.238,
      )
      steam.setMatrixAt(i, m)
    }
    steam.instanceMatrix.needsUpdate = true
  }
}
