import { ground } from './route.js'
import * as T from 'three'
import { texture } from '../src/coast.js'
import { pi, rand, show, sample } from './art.js'

// A painted back wall sits behind the real display pieces. Each pair of
// windows has its own palette and the counters remain clear of the pavement.
const rooms = {
  tailor: ['#57333a', '#bd7251'],
  boots: ['#143c43', '#457276'],
  grocer: ['#34443a', '#b28248'],
  bikes: ['#193342', '#508187'],
  hut: ['#123441', '#4c7e81'],
  wood: ['#553521', '#b58049'],
  bakery: ['#632b21', '#d18344'],
  radio: ['#452c26', '#96623a'],
  diner: ['#463028', '#bb7952'],
  sell: ['#103345', '#416877'],
}
const cream = '#ffe8b9',
  brass = '#efaf4e',
  walnut = '#532f22',
  ink = '#19292d'
const dyes = ['#23797a', '#d85734', '#e0ac41', '#f5d294', '#598055', '#974043']

function backdrop(kind, side) {
  const rng = rand(161 + kind.charCodeAt(1) * 33 + side)
  return texture(512, 384, (c, w, h) => {
    const rect = (col, x, y, a, b) => {
      c.fillStyle = col
      c.fillRect(x, y, a, b)
    }
    function ellipse(col, x, y, a, b = a, rot = 0) {
      c.beginPath()
      c.ellipse(x, y, a, b, rot, 0, 2 * pi)
      c.fillStyle = col
      c.fill()
    }
    function path(col, points, line = 0) {
      c.beginPath()
      for (const [x, y] of points) c.lineTo(x, y)
      if (line) {
        c.lineWidth = line
        c.strokeStyle = col
        c.stroke()
      } else {
        c.closePath()
        c.fillStyle = col
        c.fill()
      }
    }
    function glow(x, y, size, bright, dim) {
      const g = c.createRadialGradient(x, y, 1, x, y, size)
      g.addColorStop(0, bright)
      g.addColorStop(1, dim)
      return g
    }
    function shelf(y) {
      rect('#1e101868', 0, y, w, 21)
      rect(walnut, 0, y, w, 12)
      rect('#ca8450', 0, y, w, 4)
    }
    function type(text, x, y, size, color = cream) {
      c.fillStyle = color
      c.font = 'bold ' + size + 'px Georgia,serif'
      c.textAlign = 'center'
      c.fillText(text, x, y, 387)
    }
    const [dark, warm] = rooms[kind]
    rect(glow(255, 179, 290, warm, dark), 0, 0, w, h)
    for (let j = 0; j < 14; j++) {
      rect('#2f1c182b', j * 40, 0, 3, h)
      rect('#ffe49215', j * 40 + 3, 0, 2, h)
    }
    path('#21131755', [
      [0, 0],
      [80, 61],
      [80, 310],
      [0, 384],
    ])
    path('#311f1a57', [
      [512, 0],
      [439, 61],
      [439, 310],
      [512, 384],
    ])
    path('#2619177d', [
      [0, 0],
      [512, 0],
      [439, 61],
      [80, 61],
    ])
    for (const y of [319, 362]) shelf(y)
    const left = side < 0
    if (kind === 'grocer' || kind === 'diner' || (kind === 'radio' && !left)) {
      for (let j = 0; j < 3; j++) {
        const y = 132 + j * 90
        shelf(y)
        for (let i = 0; i < 12; i++) {
          if (rng() < 0.084) continue
          const x = 26 + i * 40,
            bottle = j === 0 || i % 4 === 1,
            height = bottle ? rng(36, 49) : rng(26, 49)
          const col = sample(rng, ['#96572d', '#8d321e', '#de9133', '#29574b', '#b6a052', '#e8bb72'])
          if (bottle) {
            rect(col, x - 7, y - height - 17, 14, 26)
            rect(brass, x - 9, y - height - 19, 18, 7)
          } else rect(cream, x - 14, y - height - 4, 28, 6)
          rect(col, x - 13, y - height, 26, height)
          rect(cream, x - 13, y - 26, 26, 17)
          rect(col, x - 9, y - 18, 18, 3)
          rect('#fffaca57', x - 9, y - height + 3, 3, height - 6)
        }
      }
      if (kind === 'diner') {
        rect('#bc7c49', 86, 68, 340, 233)
        rect('#273836', 95, 77, 322, 215)
        type(left ? 'Günün menüsü' : 'Ev yemekleri', 256, 131, 36)
        rect('#d9bb81', 141, 149, 230, 3)
        type(left ? 'Mercimek' : 'Sarma', 256, 203, 38)
        type(left ? 'Köfte  ·  Pilav' : 'Sütlaç', 256, 251, 34)
      }
    } else if (kind === 'bakery') {
      if (left) {
        for (let j = 0; j < 17; j++) {
          c.save()
          c.translate(254, 266)
          c.rotate((pi * j) / 17)
          rect(j % 2 ? '#a54324' : '#b9592d', -191, -30, 41, 33)
          c.restore()
        }
        ellipse('#331817', 256, 270, 150)
        rect(glow(245, 237, 119, '#ffbf38', '#f2540e00'), 104, 124, 305, 170)
        for (let j = 0; j < 14; j++) {
          const x = rng(142, 368)
          path(j % 2 ? '#ff7714' : '#ffe488', [
            [x - 29, 260],
            [x + 10, rng(156, 239)],
            [x + 19, 260],
          ])
        }
        rect('#633322', 0, 272, w, 112)
        shelf(265)
      } else {
        for (let j = 0; j < 3; j++) {
          const y = 117 + j * 89
          for (let k = 0; k < 7; k++) {
            const x = 50 + 68 * k
            ellipse('#8b421d', x, y - 9, 33, 23)
            ellipse('#eca456', x, y - 17, 29, 18)
            for (const d of [-1, 0, 1]) ellipse('#f9db93', x + 10 * d, y - 23, 2.9, 10, 0.32)
          }
          shelf(y)
        }
      }
    } else if (kind === 'radio') {
      rect('#3f1d18', 108, 59, 298, 236)
      ellipse('#201a20', 257, 175, 112)
      for (let j = 0; j < 12; j++) {
        c.beginPath()
        c.arc(257, 175, 46 + j * 5, 0, pi * 2)
        c.strokeStyle = '#fff8cc20'
        c.lineWidth = 1.5
        c.stroke()
      }
      ellipse('#e3a335', 257, 175, 36)
      ellipse(ink, 257, 175, 6)
      path(
        cream,
        [
          [391, 82],
          [386, 151],
          [342, 208],
        ],
        6,
      )
    } else if (kind === 'sell') {
      for (let j = 0; j < 8; j++) {
        const x = 34 + j * 64,
          y = left ? 145 + 33 * Math.sin(j) : 139 + 16 * (j % 3)
        path(
          '#e8cca8',
          [
            [x, 0],
            [x + 11, y],
          ],
          2,
        )
        ellipse(j % 2 ? '#b4c2ad' : '#dbd99e', x, y, 18, 48, 0.16)
        path('#a4babb', [
          [x + 6, y - 37],
          [x - 13, y - 63],
          [x + 26, y - 61],
        ])
        ellipse(ink, x - 10, y + 31, 3)
      }
      for (let j = 0; j < 6; j++) {
        c.beginPath()
        c.arc(256, 270, 37 + j * 19, 0, pi * 2)
        c.lineWidth = 7
        c.strokeStyle = j % 2 ? '#e17146' : cream
        c.stroke()
      }
    } else if (kind === 'tailor') {
      for (let i = 0; i < 18; i++) {
        const x = i * 29
        rect(sample(rng, dyes), x, 70, 27, rng(212, 265))
        rect('#1c0e1a56', x, 70, 8, 260)
        rect('#fff0bf38', x + 18, 70, 3, 260)
        for (let k = 0; k < 24; k++) rect('#fff0bf4a', x + 13, 75 + k * 10, 2, 5)
      }
      rect('#25152071', 0, 0, w, h)
      shelf(66)
    } else if (kind === 'boots') {
      for (let i = 0; i < 15; i++) rect(i % 2 ? '#17263835' : '#f5daa818', i * 36, 0, 36, 384)
      if (!left) {
        path('#e9a93c', [
          [167, 19],
          [345, 19],
          [345, 195],
          [257, 263],
          [167, 195],
        ])
        path('#145756', [
          [174, 19],
          [338, 19],
          [338, 192],
          [257, 253],
          [174, 192],
        ])
        type('YELBURNU', 256, 85, 25)
        type('10', 256, 190, 107)
      }
    } else if (kind === 'wood') {
      for (let j = 0; j < 8; j++) {
        const x = j * 68
        rect(j % 2 ? '#784125' : '#71462c', x, 0, 67, h)
        for (let n = 0; n < 19; n++) rect('#30171138', x + rng(1, 65), rng(0, 300), rng(0.8, 3), rng(31, 143))
      }
      if (left) {
        for (const x of [130, 253, 374]) {
          ellipse('#372b21', x, 139, 52)
          for (let i = 0; i < 24; i++) {
            c.save()
            c.translate(x, 139)
            c.rotate((i * pi) / 12)
            path('#dcb777', [
              [0, -47],
              [0, -56],
              [12, -46],
            ])
            c.restore()
          }
          ellipse('#b89e7d', x, 139, 47)
          ellipse('#60452d', x, 139, 15)
        }
      } else {
        rect('#e5b867', 45, 91, 421, 37)
        for (let i = 0; i < 53; i++) rect('#573121', 48 + i * 8, 91, 2, i % 5 === 0 ? 24 : 12)
      }
      rect('#28181258', 0, 143, w, 230)
    } else if (kind === 'bikes') {
      for (let x = 8; x < w; x += 19) for (let y = 7; y < h; y += 19) ellipse('#180e0d56', x, y, 2.9)
      for (let j = 0; j < 11; j++) {
        const x = 48 + j * 41,
          y = 69 + rng(0, 27)
        rect('#1d17155d', x - 3, y + 4, 14, 73)
        rect('#a8b1aa', x - 4, y, 8, 58)
        rect(j % 2 ? '#e5803a' : brass, x - 7, y + 46, 14, 45)
        if (j % 3 === 1) rect('#abb7ad', x - 17, y - 8, 34, 18)
        else {
          ellipse('#b9c9b8', x, y, 12)
          ellipse(dark, x, y, 7)
        }
      }
    } else if (kind === 'hut') {
      for (let i = -9; i < 17; i++) {
        for (const sign of [-1, 1])
          path(
            '#ecdbad6e',
            [
              [i * 38, 0],
              [i * 38 + sign * 260, h],
            ],
            2,
          )
      }
      for (let j = 0; j < 9; j++)
        ellipse(j % 2 ? '#f46128' : cream, j * 61, 82 + 39 * Math.sin(j * 0.391), 13, 19)
    }
    // Pool of amber light beneath a copper pendant. Darken the four reveals.
    const lamp = left ? 121 : 391
    rect(glow(lamp, 80, 123, '#ffb84291', '#f7912600'), 0, 0, w, h)
    rect(ink, lamp - 2, 0, 4, 52)
    ellipse('#fff2af', lamp, 74, 17, 13)
    path('#383533', [
      [lamp - 10, 44],
      [lamp + 10, 44],
      [lamp + 37, 71],
      [lamp - 37, 71],
    ])
    rect(brass, lamp - 37, 70, 74, 4)
    rect(glow(255, 185, 289, '#20151a09', '#100e1fa6'), 0, 0, w, h)
    for (let j = 0; j < 1900; j++)
      rect(j % 2 ? '#efd9ae18' : '#0f142218', rng(0, 512), rng(0, 384), rng(1, 7), rng(1, 3))
    path('#fffbf008', [
      [29, 0],
      [143, 0],
      [328, 384],
      [219, 384],
    ])
  })
}

export function windowScene(scene, point, yaw, kind, side, u, b) {
  const map = backdrop(kind, side)
  const panel = show(
    scene,
    new T.PlaneGeometry(2.346, 1.793),
    new T.MeshStandardMaterial({
      map,
      roughness: 0.66,
      emissiveMap: map,
      emissive: '#fff0d8',
      emissiveIntensity: 0.53,
    }),
    false,
    false,
  )
  panel.position.copy(point(u, 1.349, b))
  panel.rotation.y = yaw
}

export function sewing({ box, piece, pole }, u) {
  const iron = '#253d43'
  box('#ac6535', u, 0.849, 0.506, 2.28, 0.112, 0.468)
  box(walnut, u, 0.937, 0.51, 1.53, 0.08, 0.39)
  box(iron, u, 1.006, 0.516, 1.39, 0.068, 0.327)
  box(iron, u + 0.364, 1.333, 0.502, 0.281, 0.639, 0.269)
  box(iron, u - 0.051, 1.646, 0.502, 1.198, 0.171, 0.26)
  piece('ball', iron, u + 0.277, 1.501, 0.501, 0.523, 0.429, 0.255)
  piece('ball', iron, u - 0.503, 1.61, 0.502, 0.372, 0.332, 0.269)
  piece('ring', brass, u + 0.602, 1.601, 0.513, 0.434, 0.434, 0.434, 0, 0, pi / 2)
  piece('rod', brass, u - 0.531, 1.393, 0.511, 0.131, 0.22, 0.128)
  pole(cream, [u - 0.532, 1.323, 0.51], [u - 0.532, 1.062, 0.51], 0.012)
  piece('rod', '#c34125', u + 0.178, 1.822, 0.505, 0.118, 0.181, 0.118)
  for (const sign of [-1, 1]) piece('rod', cream, u + 0.178, 1.822 + sign * 0.094, 0.505, 0.151, 0.027, 0.151)
  box(brass, u - 0.056, 1.661, 0.636, 1.029, 0.022, 0.016)
  piece('ring', brass, u + 0.357, 1.316, 0.64, 0.128, 0.158, 0.128, pi / 2)
  for (let j = 0; j < 3; j++) box(dyes[j], u + 0.429, 0.55 + j * 0.088, 0.45, 0.926, 0.081, 0.28)
  box('#d4624c', u - 0.45, 1.068, 0.553, 0.541, 0.038, 0.465)
  box('#c74d42', u - 0.45, 0.81, 0.789, 0.541, 0.541, 0.027)
  for (const d of [-1, 1]) box(cream, u - 0.45 + 0.197 * d, 0.81, 0.812, 0.022, 0.54, 0.017)
}

export function produce(f, u, side) {
  const { box, piece, point } = f
  const r = rand(15 + side)
  for (let j = 0; j < 3; j++) {
    const x = u + (j - 1) * 0.735 + side * 0.096
    const v = point(x, 0, 1.02)
    const floor = ground(v.x, -v.z) - v.y,
      y = floor + 0.77 + 0.08 * (j % 2)
    const col = side > 0 ? ['#e34125', '#f58914', '#749637'][j] : ['#e9b521', '#89343c', '#58812e'][j]
    box('#744126', x, floor + 0.284, 1.039, 0.717, 0.81, 0.65)
    for (let k = 0; k < 4; k++)
      box(k % 2 ? '#bf7540' : '#945737', x, floor + 0.1 + k * 0.163, 1.375, 0.697, 0.123, 0.044)
    for (const a of [-1, 1]) box('#e0a86c', x + 0.306 * a, floor + 0.397, 1.412, 0.056, 0.734, 0.049)
    box('#624327', x, y - 0.059, 1.025, 0.73, 0.113, 0.739, 0.236)
    for (const d of [-1, 1]) {
      box('#b97a45', x + d * 0.351, y + 0.012, 1.021, 0.042, 0.194, 0.774, 0.236)
      box('#cf8b54', x, y + 0.021 - d * 0.086, 1.027 + d * 0.368, 0.706, 0.193, 0.036, 0.236)
    }
    for (let a = -1; a <= 1; a++)
      for (let k = 0; k < 4; k++) {
        const z = 0.749 + k * 0.18
        const h = y + 0.115 - (z - 1.02) * 0.241
        const x0 = x + 0.198 * a + r(-0.021, 0.019)
        piece('ball', col, x0, h, z, 0.197, 0.185, 0.189)
        if (r() < 0.58) piece('ball', '#38502d', x0 + 0.033, h + 0.093, z, 0.104, 0.025, 0.054, 0, 0.52)
      }
    box(ink, x, y - 0.073, 1.443, 0.316, 0.145, 0.038)
    for (let a = -1; a <= 1; a++) box(cream, x + 0.07 * a, y - 0.07, 1.467, 0.031, 0.084, 0.01, 0, 0.155)
  }
}
export function trophy({ box, piece }, u) {
  box('#9c5834', u, 0.765, 0.469, 2.29, 0.082, 0.391)
  for (const d of [-1, 1]) {
    const x = u + d * 0.771
    for (let i = 0; i < 3; i++) {
      box(dyes[i + 1], x, 0.924 + i * 0.189, 0.427, 0.57, 0.172, 0.348)
      box(cream, x, 0.965 + i * 0.189, 0.61, 0.58, 0.031, 0.021)
    }
    piece('ring', '#ffba37', u + d * 0.284, 1.458, 0.484, 0.289, 0.423, 0.259, pi / 2)
  }
  box(ink, u, 0.893, 0.467, 0.546, 0.17, 0.33)
  box('#ffce6b', u, 0.892, 0.637, 0.337, 0.086, 0.017)
  piece('rod', brass, u, 1.104, 0.493, 0.099, 0.321, 0.103)
  piece('pot', '#f9b634', u, 1.402, 0.495, 0.56, 0.438, 0.407)
  piece('ring', '#ffe789', u, 1.632, 0.493, 0.599, 0.66, 0.435)
}
export function sail({ box, piece, pole }, u) {
  box('#82361e', u, 0.734, 0.462, 1.68, 0.219, 0.325)
  box(cream, u, 0.83, 0.462, 1.71, 0.049, 0.341)
  for (const a of [-1, 1]) box(walnut, u + 0.846 * a, 0.774, 0.455, 0.293, 0.217, 0.326, 0, 0.447 * a)
  pole(cream, [u, 0.8, 0.47], [u, 2.051, 0.47], 0.019)
  for (let i = 0; i < 18; i++) {
    const length = (18 - i) * 0.036
    box(cream, u - 0.041 - length / 2, 0.924 + i * 0.059, 0.49, length, 0.06, 0.046)
    box(
      i % 4 === 1 ? '#c65037' : '#f6ce81',
      u + 0.038 + length / 2,
      0.921 + i * 0.048,
      0.502,
      length,
      0.05,
      0.043,
    )
  }
  box('#cb4c2c', u + 0.124, 1.973, 0.47, 0.245, 0.108, 0.035)
  for (let j = -2; j <= 2; j++) piece('ball', '#29647c', u + j * 0.34, 0.594, 0.497, 0.434, 0.152, 0.173)
}

export function saw({ box, piece, pole }, u) {
  box('#6b3425', u, 0.839, 0.473, 2.28, 0.102, 0.41)
  box('#c59f72', u, 0.912, 0.473, 2.28, 0.043, 0.41)
  for (const d of [-1, 1]) {
    const x = u + 0.7 * d
    box('#e9ad54', x, 1.329, 0.488, 0.073, 0.86, 0.072, 0, -0.14 * d)
    pole(cream, [x, 1.709, 0.491], [u, 1.54, 0.491], 0.016)
    for (let j = 0; j < 4; j++)
      box(j % 2 ? '#c38b55' : '#dea364', x - d * 0.148, 0.514 + j * 0.081, 0.473, 0.602, 0.074, 0.32)
  }
  box('#ffc678', u, 1.316, 0.492, 1.459, 0.094, 0.086)
  box('#bbc6b9', u, 1.019, 0.489, 1.281, 0.078, 0.036)
  for (let j = 0; j < 20; j++)
    box('#adc4c8', u - 0.587 + j * 0.061, 0.968, 0.488, 0.045, 0.045, 0.034, 0, pi / 4)
}
