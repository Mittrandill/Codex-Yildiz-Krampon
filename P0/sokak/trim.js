import { texture } from '../src/coast.js'
import { pi, rand } from './art.js'
const ochre = '#df903b',
  chalk = '#fff1d5',
  dark = '#163d48',
  brick = '#a74937'
function emblem(kind, trim) {
  return texture(384, 384, (c) => {
    c.fillStyle = trim
    c.beginPath()
    c.arc(192, 192, 187, 0, pi * 2)
    c.fill()
    c.strokeStyle = chalk
    c.lineWidth = 7
    c.beginPath()
    c.arc(192, 192, 171, 0, pi * 2)
    c.stroke()
    c.translate(192, 192)
    if (kind === 'lab') {
      for (let i = 0; i < 3; i++) {
        c.rotate(pi / 3)
        c.beginPath()
        c.ellipse(0, 0, 127, 43, 0, 0, 2 * pi)
        c.stroke()
        c.fillStyle = '#ffd477'
        c.beginPath()
        c.arc(126, 0, 13, 0, 2 * pi)
        c.fill()
      }
    } else {
      c.fillStyle = ochre
      c.beginPath()
      c.arc(0, 0, 122, 0, 2 * pi)
      c.fill()
      c.clip()
      c.strokeStyle = dark
      c.lineWidth = 9
      for (const d of [-1, 1]) {
        c.beginPath()
        c.moveTo(-121, d * 117)
        c.quadraticCurveTo(0, d * 4, 121, d * 117)
        c.stroke()
      }
      c.fillStyle = dark
      c.fillRect(-5, -130, 10, 260)
      c.fillRect(-130, -5, 260, 10)
    }
  })
}
export function identity(f, kind, w, trim, h) {
  const { panel, box, piece, pole } = f
  // The playing field and the connecting footpaths also look onto these walls.
  box(trim, 0, 0.415, -5.03, w + 0.083, 0.839, 0.162)
  box(chalk, 0, h - 0.207, -5.04, w + 0.25, 0.277, 0.23)
  for (const d of [-1, 1]) {
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        const u = d * (w / 2 - 1.589 - i * 1.91),
          a = j ? h - 1.674 : 1.958
        box(trim, u, a, -5.064, 1.425, 1.739, 0.116)
        box('#49727a', u, a, -5.143, 1.228, 1.526, 0.041)
        box('#87b0b6', u, a + 0.392, -5.181, 1.219, 0.718, 0.034)
        box(chalk, u, a, -5.214, 0.062, 1.529, 0.068)
        box(chalk, u, a, -5.212, 1.254, 0.077, 0.068)
        box(chalk, u, a - 0.864, -5.135, 1.516, 0.129, 0.341)
      }
    box(chalk, d * (w / 2 - 0.197), h / 2, -5.018, 0.362, h, 0.222)
  }
  if (kind === 'gym' || kind === 'club') {
    const badge = texture(768, 576, (c) => {
      c.fillStyle = trim
      c.fillRect(0, 0, 768, 576)
      c.strokeStyle = chalk
      c.lineWidth = 11
      c.strokeRect(18, 18, 732, 540)
      c.font = 'bold 88px Georgia'
      c.fillStyle = chalk
      c.textAlign = 'center'
      c.fillText('YELBURNU', 384, 132)
      c.font = 'bold 48px Arial'
      c.fillText(kind === 'club' ? '★   1967   ★' : 'SPOR KULÜBÜ', 384, 509)
      c.beginPath()
      c.arc(384, 293, 123, 0, pi * 2)
      c.stroke()
      for (const d of [-1, 1])
        for (let i = 0; i < 3; i++) c.fillRect(384 + d * 161, 232 + i * 53, d * (156 - i * 31), 24)
      c.font = 'bold 198px Georgia'
      c.fillText('Y', 384, 362)
    })
    panel(badge, 0, h * 0.518, -5.087, 5.71, 4.283)
  }
  if (kind === 'clinic') {
    for (const d of [-1, 1]) {
      box(trim, 4.71 * d, 3.26, 0.199, 5.219, 0.53, 0.212)
      for (let j = 0; j < 3; j++)
        box('#fef9ee', d * (3.86 + j * 0.36), 3.26, 0.317, 0.186, 0.53, 0.036, 0, 0.4)
      box(trim, 1.796 * d, 1.451, 1.307, 0.18, 2.886, 0.161)
      box(chalk, 1.796 * d, 1.61, 1.307, 0.22, 0.444, 0.189)
    }
    const map = texture(512, 100, (c) => {
      c.fillStyle = '#ab2a29'
      c.fillRect(0, 0, 512, 100)
      c.fillStyle = '#fff9ec'
      c.font = 'bold 79px Arial'
      c.textAlign = 'center'
      c.fillText('A C İ L', 256, 80)
    })
    panel(map, 0, 2.795, 1.487, 2.26, 0.442)
  }
  if (kind === 'lab') {
    panel(emblem(kind, trim), 0, 5.29, 0.456, 1.983, 1.983)
    for (const d of [-1, 1]) {
      for (let j = 0; j < 4; j++)
        box('#7dc0c5', d * 4.626, 3.163 + 0.132 * j, 0.27, 5.11, 0.086, 0.23, 0, 0.028 * d)
      for (let j = 0; j < 6; j++) box(trim, d * (2.181 + j * 0.907), 4.902, 0.346, 0.063, 2.471, 0.341)
      box(trim, d * 4.607, 6.22, 0.342, 5.15, 0.138, 0.83)
    }
  }
  if (kind === 'gym') {
    panel(emblem(kind, trim), 0, 4.757, 0.426, 1.291, 1.291)
    for (const d of [-1, 1]) {
      for (let i = 0; i < 6; i++)
        box(i % 2 ? chalk : ochre, d * (2.59 + i * 0.803), 3.291, 0.347, 0.461, 0.472, 0.092, 0, d * 0.391)
      box(trim, d * 4.75, 5.42, 0.468, 5.7, 0.22, 0.856)
    }
    // A wall-mounted hoop facing the pedestrian lane.
    box(dark, 4.621, 2.977, 0.588, 1.918, 1.134, 0.131)
    box(chalk, 4.621, 2.977, 0.674, 1.775, 0.998, 0.042)
    box(brick, 4.621, 2.914, 0.726, 0.813, 0.573, 0.048)
    box(chalk, 4.621, 2.914, 0.765, 0.705, 0.473, 0.04)
    piece('ring', brick, 4.621, 2.694, 1.099, 0.739, 0.739, 0.739)
    for (let i = 0; i < 12; i++) {
      const a = (i * pi) / 6
      pole(
        chalk,
        [4.621 + 0.315 * Math.cos(a), 2.69, 1.099 + 0.315 * Math.sin(a)],
        [4.621 + 0.211 * Math.cos(a + 0.3), 2.32, 1.099 + 0.211 * Math.sin(a + 0.3)],
        0.008,
      )
    }
  }
  if (kind === 'club' || kind === 'school') {
    const pennant = texture(224, 640, (c) => {
      c.fillStyle = kind === 'club' ? '#007481' : '#c63f31'
      c.fillRect(0, 0, 224, 640)
      c.fillStyle = chalk
      if (kind === 'club') {
        c.fillRect(13, 0, 10, 640)
        c.fillRect(201, 0, 10, 640)
        c.beginPath()
        c.moveTo(39, 143)
        c.lineTo(184, 143)
        c.lineTo(184, 302)
        c.lineTo(112, 364)
        c.lineTo(39, 302)
        c.fill()
        c.fillStyle = dark
        c.font = 'bold 84px Georgia'
        c.textAlign = 'center'
        c.fillText('Y', 112, 264)
        c.fillStyle = chalk
        c.font = 'bold 48px Georgia'
        c.fillText('1967', 112, 466)
      } else {
        c.beginPath()
        c.arc(112, 251, 73, 0, 2 * pi)
        c.fill()
        c.fillStyle = '#c63f31'
        c.beginPath()
        c.arc(112, 270, 59, 0, 2 * pi)
        c.fill()
        c.beginPath()
        c.fillStyle = chalk
        for (let i = 0; i < 10; i++) {
          const a = (i * pi) / 5,
            r = i % 2 ? 13 : 33
          c.lineTo(112 + Math.sin(a) * r, 345 + Math.cos(a) * r)
        }
        c.fill()
      }
    })
    for (const d of [-1, 1]) {
      panel(pennant, d * (w / 2 - 0.98), 4.641, 0.503, 1.157, 3.344)
      box(ochre, d * (w / 2 - 0.98), 6.35, 0.483, 1.42, 0.077, 0.116)
    }
    for (const d of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = d * (2.94 + i * 1.744)
        for (let j = 0; j < 5; j++) box(trim, x - 0.55 + 0.278 * j, 1.366, 0.344, 0.049, 0.647, 0.05)
        box(trim, x, 1.702, 0.345, 1.413, 0.067, 0.066)
      }
  }
}
export function frontageGarden(f, plants, kind, wall, trim) {
  const { piece, box, point } = f
  const r = rand(164)
  const home = kind === 'villa' || kind === 'cottage'
  const wood = kind === 'wood' || kind === 'hut'
  for (const d of [-1, 1]) {
    if (home) {
      for (let i = 0; i < 11; i++) {
        box('#e7ca9f', d * (1.227 + 0.278 * i), 0.465, 1.787, 0.187, 0.924, 0.089)
        piece('tip', '#dfbc91', d * (1.227 + 0.278 * i), 0.978, 1.787, 0.208, 0.112, 0.163)
      }
      for (const y of [0.232, 0.723]) box('#fff0ce', d * 2.612, y, 1.688, 3.062, 0.103, 0.117)
    }
    if (wood)
      for (let i = 0; i < 14; i++)
        box(i % 2 ? wall : trim, d * 3.465, 0.13 + 0.174 * i, 0.094, 0.402, 0.164, 0.117)
    if (!home && !wood) {
      const flower = kind === 'tailor' ? plants.pinks : ['#f55323', '#ffb63c', '#fffade']
      for (let k = 0; k < 11; k++) {
        const p = point(d * (3.436 + r(-0.112, 0.189)), 0.457 + 0.258 * k, 0.521)
        plants.tuft(p.x, p.y, p.z, 0.295, plants.greens, false, 6)
        if (k % 2) plants.tuft(p.x, p.y + 0.094, p.z, 0.299, flower, true, 5)
      }
      for (let j = 0; j < 5; j++) {
        const p = point(d * (2.81 - 0.318 * j), 3.128, 0.413)
        plants.tuft(p.x, p.y, p.z, 0.29, plants.greens, false, 7)
        plants.tuft(p.x, p.y, p.z, 0.235, flower, true, 6)
      }
    }
  }
}

// Balcony boxes, painted shop brackets and brass trade symbols face the
// approaching pedestrian, while the full shop name stays over the doorway.
export function joinery(f, plants, kind, top, trim) {
  const { box, piece, point, pole } = f
  const timber = '#6f3b22',
    brass = '#ffca69'
  const high = top > 5
  const house = kind === 'villa' || kind === 'cottage'
  for (const d of [-1, 1]) {
    const x = 2.235 * d,
      y = high ? 3.806 : 0.825
    if (high || house) {
      box(timber, x, y, 0.391, 1.55, 0.207, 0.28)
      box('#b36439', x, y + 0.063, 0.543, 1.584, 0.073, 0.041)
      for (let i = 0; i < 6; i++) {
        const p = point(x - 0.656 + i * 0.263, y + 0.197, 0.457)
        plants.tuft(p.x, p.y, p.z, 0.202, plants.greens, false, 7)
        plants.tuft(
          p.x,
          p.y + 0.118,
          p.z,
          0.153,
          d < 0 ? plants.pinks : ['#ffefc4', '#ff7441', '#df3e1b'],
          true,
          6,
        )
      }
      for (const a of [-1, 1]) box(dark, x + a * 0.58, y - 0.084, 0.381, 0.058, 0.23, 0.298)
    }
    for (const depth of [-1.72, -3.91]) {
      if (house) {
        for (let j = 0; j < top - 1; j += 3.05) {
          const y = j + 1.55
          for (const end of [-1, 1]) {
            const v = depth + end * 0.81
            box(trim, d * 3.762, y, v, 0.085, 1.516, 0.328)
            for (let slat = 0; slat < 6; slat++)
              box(trim, d * 3.821, y - 0.57 + slat * 0.216, v, 0.064, 0.095, 0.289)
          }
          if (j > 0) {
            box(timber, d * 3.918, y - 0.81, depth, 0.384, 0.186, 1.431)
            for (let k = -2; k <= 2; k++) {
              const p = point(d * 3.97, y - 0.64, depth + k * 0.286)
              plants.tuft(p.x, p.y, p.z, 0.223, plants.greens, false, 6)
              plants.tuft(
                p.x,
                p.y + 0.092,
                p.z,
                0.195,
                d < 0 ? plants.pinks : ['#fc6536', '#fff2cd'],
                true,
                5,
              )
            }
          }
        }
      }
      const pos = point(d * 3.92, 0.804, depth)
      box(timber, d * 3.89, 0.742, depth, 0.333, 0.192, 1.338)
      for (let i = -1; i <= 1; i++) {
        plants.tuft(pos.x, pos.y + 0.143, pos.z + i * 0.36, 0.275, plants.greens, false, 8)
        plants.tuft(pos.x + 0.1 * d, pos.y + 0.243, pos.z + i * 0.36, 0.218, plants.pinks, true, 7)
      }
    }
    if (house) continue
    const a = d * 3.23
    pole(dark, [a, 2.18, 1.56], [a, 1.96, 1.56], 0.018)
    box(dark, a, 1.921, 1.56, 0.332, 0.062, 0.302)
    box('#ffbe61', a, 1.741, 1.56, 0.253, 0.342, 0.218)
    box(dark, a, 1.554, 1.56, 0.272, 0.058, 0.248)
    for (const side of [-1, 1]) box(dark, a + side * 0.115, 1.747, 1.655, 0.022, 0.364, 0.03)
  }
  if (house) return
  const x = kind === 'grocer' ? -3.494 : 3.494
  const h = high ? 3.408 : 2.89
  pole(dark, [x, h, 0.17], [x, h, 2.844], 0.033)
  pole(dark, [x, h - 0.568, 0.19], [x, h, 1.255], 0.037)
  piece('ball', brass, x, h, 2.844, 0.13, 0.133, 0.133)
  for (const d of [-1, 1]) pole(dark, [x, h, 2.233 + d * 0.271], [x, h - 0.33, 2.233 + d * 0.271], 0.017)
  const y = h - 0.681
  box(timber, x, y, 2.233, 0.126, 0.844, 1.005)
  box(trim, x, y, 2.233, 0.147, 0.777, 0.942)
  for (const d of [-1, 1]) {
    box(brass, x, y + d * 0.353, 2.233, 0.164, 0.024, 0.865)
    const u = x + 0.086 * d
    const line = (a, b) => pole(brass, [u, y + a[0], 2.233 + a[1]], [u, y + b[0], 2.233 + b[1]], 0.025)
    const circle = (v, z, s) => piece('ring', brass, u, y + v, 2.233 + z, s, s, s, 0, pi / 2)
    if (kind === 'bikes') {
      for (const p of [-1, 1]) {
        circle(-0.102, p * 0.222, 0.259)
        line([-0.102, p * 0.222], [0.118, p * 0.112])
        line([0.118, p * 0.112], [-0.077, 0])
      }
      line([0.118, -0.131], [0.118, 0.131])
      line([-0.102, 0.222], [-0.077, 0])
    } else if (kind === 'tailor') {
      for (const p of [-1, 1]) {
        circle(-0.132, p * 0.126, 0.174)
        line([-0.071, p * 0.086], [0.218, -p * 0.21])
      }
    } else if (kind === 'wood') {
      line([-0.246, 0.129], [0.22, -0.076])
      line([0.213, -0.213], [0.092, 0.109])
    } else if (kind === 'hut') {
      circle(0, 0, 0.46)
      line([-0.24, -0.236], [0.245, 0.231])
      line([-0.24, 0.236], [0.245, -0.231])
    } else if (kind === 'boots') {
      box(brass, u, y - 0.087, 2.21, 0.039, 0.147, 0.562)
      box(brass, u, y + 0.058, 2.395, 0.04, 0.296, 0.186)
      for (let j = 0; j < 4; j++) box(brass, u, y - 0.186, 2.012 + j * 0.141, 0.04, 0.061, 0.057)
    } else {
      for (let j = 0; j < 3; j++) circle(-0.141 + 0.141 * j, 0.128 - j * 0.131, 0.206)
    }
  }
}
