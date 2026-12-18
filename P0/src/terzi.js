import * as T from 'three'
import { texture, artwork } from './coast.js'
import { starter, looks } from './career.ts'
import { stands, shirts, standColor } from './tailor.ts'
import { shirtShape, decorateShirt } from './kit.js'

const wood = '#623324',
  oak = '#a56038',
  gold = '#efac44',
  pearl = '#ffedc9',
  wine = '#8e3842',
  velvet = '#a14148',
  green = '#235655',
  ink = '#193642',
  brass = '#a46233'
const colors = [green, wine, '#db8040', '#814c68', '#e4aa55', '#416581', pearl, '#599f96']
export const selma = {
  ...starter,
  street: true,
  casual: true,
  role: 'tailor',
  cut: 2,
  skin: 1,
  hair: 1,
  localColor: wine,
  localPants: '#263b4e',
  eyes: 1,
  band: 1,
}
function plaque(title, subtitle) {
  return texture(896, subtitle ? 292 : 155, (c, w, h) => {
    c.fillStyle = '#183e43'
    c.fillRect(0, 0, w, h)
    c.lineWidth = 6
    c.strokeStyle = '#e7ae61'
    c.strokeRect(6, 6, w - 12, h - 12)
    c.setLineDash([12, 10])
    c.lineWidth = 2.8
    c.strokeRect(17, 17, w - 34, h - 34)
    c.textAlign = 'center'
    c.fillStyle = '#ffe9bb'
    c.font = 'italic bold ' + (subtitle ? 126 : 91) + 'px Georgia, serif'
    c.fillText(title, w / 2, subtitle ? 143 : 107, w - 90)
    if (subtitle) {
      c.font = '900 50px nunito-sans, sans-serif'
      c.fillStyle = '#ffca78'
      c.fillText(subtitle, w / 2, 229, w - 80)
    }
  })
}

function sketch() {
  return texture(400, 468, (c, w, h) => {
    c.fillStyle = '#ffdca0'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#a2794566'
    c.lineWidth = 1
    for (let i = 0; i < 29; i++) {
      c.beginPath()
      c.moveTo(i * 17, 0)
      c.lineTo(i * 17, h)
      c.moveTo(0, i * 17)
      c.lineTo(w, i * 17)
      c.stroke()
    }
    c.lineWidth = 6
    c.strokeStyle = '#573126'
    c.beginPath()
    for (const [x, y] of [
      [135, 83],
      [69, 111],
      [21, 216],
      [88, 239],
      [111, 198],
      [103, 379],
      [298, 379],
      [289, 198],
      [312, 239],
      [379, 216],
      [331, 111],
      [265, 83],
      [241, 117],
      [159, 117],
    ])
      c.lineTo(x, y)
    c.closePath()
    c.stroke()
    c.lineWidth = 42
    c.strokeStyle = '#ce7d26'
    c.beginPath()
    c.moveTo(111, 330)
    c.lineTo(293, 144)
    c.stroke()
    c.font = 'italic bold 33px Georgia, serif'
    c.fillStyle = '#683927'
    c.fillText('S.  &  U.', 238, 435)
  })
}

function spool(a, x, y, z, color, size = 1) {
  const { pot } = a
  pot(wood, x, y + size * 0.15, z, 0.063 * size, size * 0.32)
  pot(color, x, y + size * 0.14, z, 0.116 * size, size * 0.212)
  for (const h of [0.016, 0.261]) pot('#f4cd8d', x, y + size * h, z, 0.137 * size, size * 0.035)
}

function sewingTable(a) {
  const { block, pot, oval } = a
  // Fabric bolts and an assortment of thread behind the counter.
  block(wood, -3.735, 1.77, -3.287, 3.84, 3.16, 0.26)
  for (let j = 0; j < 4; j++) block(oak, -3.735, 0.467 + j * 0.895, -3.084, 3.87, 0.096, 0.629)
  for (const x of [-5.61, -3.65, -1.85]) block(oak, x, 1.77, -3.025, 0.092, 3.15, 0.601)
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 2; i++) {
      const x = -4.628 + i * 1.87,
        y = 0.521 + j * 0.895
      if (i === j) {
        for (let k = -2; k <= 2; k++) {
          pot(colors[k + 2 + i], x + k * 0.318, y + 0.362, -3.061, 0.148, 0.72)
          pot(pearl, x + k * 0.318, y + 0.742, -3.061, 0.061, 0.059)
        }
      } else if (i === 1 && j === 2) {
        for (let k = 0; k < 2; k++)
          for (let u = -2; u <= 2; u++)
            spool(a, x + u * 0.314, y + 0.36 * k, -3.011, colors[u + 2 + 3 * k], 1.15)
      } else {
        for (let h = 0; h < 4; h++)
          for (let l = 0; l < 2; l++) {
            const xx = x - 0.41 + l * 0.818
            block(colors[(l * 3 + j * 2 + h + i) % 8], xx, y + 0.109 + h * 0.183, -3, 0.766, 0.171, 0.467)
            block(pearl, xx + 0.218, y + 0.11 + h * 0.183, -2.757, 0.066, 0.156, 0.031)
          }
      }
    }
  block(wood, -3.63, 0.448, -1.57, 3.78, 0.883, 0.938)
  for (let j = -2; j <= 2; j++) {
    const x = -3.63 + 0.73 * j
    for (const y of [0.25, 0.643]) {
      block(oak, x, y, -1.094, 0.683, 0.341, 0.08)
      oval(gold, x, y, -1.023, 0.048, 0.045, 0.042)
    }
  }
  block(oak, -3.63, 0.925, -1.571, 3.98, 0.153, 1.052)
  block('#ecc285', -3.63, 1.009, -1.571, 3.99, 0.046, 1.06)
  // Iron sewing machine with brass handwheel and a moving needle.
  const black = '#24212a'
  block(black, -3.75, 1.069, -1.568, 1.313, 0.073, 0.633)
  block(gold, -3.75, 1.109, -1.568, 1.274, 0.02, 0.603)
  block(black, -3.325, 1.345, -1.54, 0.285, 0.47, 0.287)
  oval(black, -3.312, 1.197, -1.54, 0.233, 0.124, 0.193)
  block(black, -3.728, 1.557, -1.54, 0.956, 0.189, 0.251)
  oval(black, -4.152, 1.479, -1.54, 0.138, 0.212, 0.15)
  block(gold, -3.745, 1.521, -1.408, 0.741, 0.023, 0.014)
  pot(brass, -4.152, 1.305, -1.54, 0.044, 0.092)
  spool(a, -3.481, 1.66, -1.54, wine, 0.61)
  for (let j = 0; j < 3; j++) spool(a, -5.282 + 0.306 * j, 1.036, -1.692, colors[3 + j])
  for (let j = 0; j < 5; j++) {
    block(colors[(j + 6) % 8], -2.213, 1.092 + j * 0.119, -1.62, 0.764, 0.111, 0.537, 0, (j % 2) * 0.082)
  }
  // Tailor's rule.
  block(gold, -3.49, 1.039, -1.125, 2.63, 0.017, 0.087)
  for (let n = 0; n < 52; n++)
    block(wood, -4.767 + n * 0.05, 1.051, -1.104, 0.009, 0.01, n % 5 ? 0.028 : 0.065)
}

function windowBay(a) {
  const { block, plane, plant, oval } = a
  block(wood, 3.625, 2.071, -3.324, 3.94, 2.358, 0.161)
  plane(artwork('bay'), 3.625, 2.07, -3.234, 3.71, 2.146, false, false)
  for (let i = -2; i <= 2; i++) block(pearl, 3.625 + i * 0.937, 2.077, -3.213, 0.065, 2.199, 0.086)
  for (const y of [1.009, 2.305, 3.152]) block(pearl, 3.625, y, -3.213, 3.82, 0.064, 0.08)
  block(oak, 3.625, 0.936, -3.071, 4.055, 0.115, 0.541)
  for (let i = 0; i < 21; i++) {
    const x = 1.748 + i * 0.188
    block(i % 2 ? gold : pearl, x, 3.121, -3.042, 0.189, 0.067, 0.56, 0.36)
    oval(i % 2 ? gold : pearl, x, 3.007, -2.78, 0.105, 0.119, 0.05)
  }
  plant(2.203, 1.001, -3.05, 0.89)
  plant(5.17, 0, -2.307, 1.91)
  for (let j = 0; j < 3; j++) spool(a, 4.641 + 0.3 * j, 1.006, -3.024, colors[j])
}

function curtains(a) {
  const { block, oval, pot, ring, plane } = a
  block(wood, 0, 1.803, -3.236, 3.39, 3.607, 0.362)
  block('#1f4e50', 0, 1.568, -3.017, 3.226, 3.02, 0.118)
  for (let k = -6; k <= 6; k++) {
    const x = k * 0.215
    block('#326164', x, 1.554, -2.941, 0.202, 2.928, 0.062)
    block('#416a65', x - 0.089, 1.58, -2.902, 0.009, 2.837, 0.018)
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const x = (1.007 + j * 0.118) * s
      const fabric = j % 2 ? velvet : wine
      oval(fabric, x - s * 0.136, 2.04, -2.758, 0.136, 1.022, 0.15, 0, 0, 0.195 * s)
      oval(fabric, x - s * 0.076, 0.609, -2.743, 0.114, 0.686, 0.166, 0, 0, -0.13 * s)
    }
    block(gold, 1.345 * s, 1.161, -2.756, 0.75, 0.093, 0.357, 0, 0, 0.114 * s)
    pot(gold, 1.04 * s, 1.01, -2.539, 0.038, 0.277)
    pot(gold, 1.04 * s, 0.821, -2.54, 0.046, 0.158, 0.091)
    block(brass, s * 0.745, 1.46, -2.84, 0.052, 2.741, 0.063)
    for (let y = 0.392; y < 2.715; y += 0.318) {
      oval('#ffdda1', s * 0.745, y, -2.782, 0.053, 0.053, 0.061)
    }
  }
  block(wood, 0, 3.046, -2.46, 3.53, 1.227, 0.23)
  plane(plaque('Selma', 'T E R Z İ   A T Ö L Y E S İ'), 0, 3.046, -2.34, 3.395, 1.136, false, false)
  // Raised circular fitting stage.
  pot(wood, 0, 0.075, -2.182, 1.097, 0.144)
  pot(gold, 0, 0.159, -2.182, 1.097, 0.036)
  pot('#ca7452', 0, 0.196, -2.182, 1.097, 0.068)
  for (const r of [0.961, 1.012]) ring('#ffd28d', 0, 0.229, -2.182, r, 0.011)
}

function displayStand(a, stand) {
  const { x, z, id } = stand
  const { block, pot, oval, plane } = a
  if (id === 'classic') {
    pot(wood, x, 0.119, z, 0.682, 0.235)
    pot(gold, x, 0.247, z, 0.677, 0.047)
    pot(brass, x, 0.629, z, 0.043, 0.81)
  } else if (id === 'heritage') {
    pot(brass, x, 0.575, z, 0.056, 0.703)
  } else {
    block(wood, x, 0.178, z, 2.254, 0.316, 0.847)
    block(oak, x, 0.359, z, 2.276, 0.073, 0.881)
    for (const s of [-1, 1]) {
      const u = x + s * 1.017
      pot(brass, u, 1.258, z, 0.041, 1.755)
      oval(gold, u, 2.16, z, 0.072, 0.072, 0.073)
      for (let j = 0; j < 3; j++) {
        const y = 0.474 + j * 0.142
        block(colors[(s + 2 + j) % 8], x + 0.68 * s, y, z, 0.56, 0.131, 0.557, 0, j * 0.079)
        block(pearl, x + 0.663 * s, y, z + 0.293, 0.069, 0.11, 0.032)
      }
    }
    block(brass, x, 2.102, z, 2.091, 0.068, 0.067)
    pot(brass, x, 2.01, z, 0.026, 0.202)
    for (const s of [-1, 1]) block(oak, x + s * 0.234, 1.841, z, 0.551, 0.068, 0.058, 0, 0, -s * 0.443)
  }
  const plaqueZ = z + (id === 'heritage' ? 1.355 : id === 'classic' ? 0.701 : 0.44)
  plane(plaque(shirts[id][0]), x, 0.224, plaqueZ, 1.687, 0.32, false, false)
}

function sample(root, workshop, stand, kit) {
  const fabric = new T.Group()
  root.add(fabric)
  const { x, z, id } = stand
  const shirt = looks.kit[kit]
  fabric.position.set(x, id === 'pine' || id === 'ferry' ? 1.046 : 0.931, z + 0.081)
  fabric.scale.set(1.681, 1.548, 1.321)
  const parts = workshop(fabric)
  function piece(color, geometry) {
    const o = new T.Mesh(geometry, new T.MeshStandardMaterial({ color, roughness: 0.9 }))
    o.castShadow = o.receiveShadow = true
    fabric.add(o)
  }
  piece(shirt, shirtShape())
  decorateShirt(id, piece)
  parts.pot(gold, 0, 0.554, 0, 0.111, 0.049)
  parts.pot(ink, 0, 0.58, 0, 0.087, 0.004)
  for (const s of [-1, 1]) {
    parts.block(shirt, s * 0.241, 0.378, 0, 0.161, 0.231, 0.164, 0, 0, s * 0.412)
    parts.block(gold, s * 0.286, 0.277, 0, 0.161, 0.036, 0.163, 0, 0, s * 0.412)
    parts.block(gold, s * 0.161, 0.513, 0.044, 0.161, 0.011, 0.092, 0, 0, -s * 0.414)
  }
  parts.oval(ink, -0.091, 0.424, 0.136, 0.047, 0.053, 0.011)
  parts.oval(gold, -0.091, 0.424, 0.147, 0.033, 0.041, 0.009)
  parts.finish()
  return fabric
}

export function tailorShop(root, workshop, athlete, boards, kilim) {
  const a = workshop(root)
  a.plane(boards(a.random), 0, 0, 0, 11.68, 7, true)
  a.block(wood, 0, -0.22, 0, 12, 0.429, 7.2)
  a.block('#f3c98c', 0, 1.751, -3.562, 11.92, 3.5, 0.283)
  a.block(wood, 0, 3.546, -3.51, 12.09, 0.164, 0.399)
  for (const s of [-1, 1]) {
    a.block(wood, s * 5.897, 0.47, 0, 0.197, 0.94, 7.087)
    a.block(oak, s * 5.897, 0.974, 0, 0.257, 0.084, 7.092)
    a.block(wood, s * 3.664, 0.167, 3.491, 4.602, 0.331, 0.191)
    a.block('#eabc77', s * 3.664, 0.344, 3.491, 4.602, 0.042, 0.196)
    a.plant(s * 5.364, 0, 2.753, 1.34)
  }
  const rug = a.plane(kilim(), 0, 0.012, 0.681, 3.547, 3.932, true)
  rug.rotation.order = 'YXZ'
  rug.rotation.y = Math.PI / 2
  a.plane(plaque('YELBURNU   ↓'), 0, 0.015, 3.024, 2.312, 0.74, true)
  sewingTable(a)
  windowBay(a)
  curtains(a)
  const pedestal = new T.Group()
  root.add(pedestal)
  const central = workshop(pedestal)
  for (const stand of stands) displayStand(stand.id === 'heritage' ? central : a, stand)
  central.finish()
  const shaft = a.plane(
    texture(704, 568, (c) => {
      c.transform(1, 0, -0.472, 1, 218, 0)
      c.fillStyle = '#ffeaaf92'
      for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) c.fillRect(j * 121, 116 + i * 208, 112, 190)
    }),
    3.266,
    0.017,
    0.054,
    5.1,
    4.279,
    true,
    false,
    0.57,
  )
  shaft.material.blending = T.AdditiveBlending
  a.finish()

  const study = new T.Group()
  root.add(study)
  const frame = workshop(study)
  frame.block(oak, 0, 1.344, -2.32, 1.149, 1.433, 0.077)
  frame.plane(sketch(), 0, 1.344, -2.269, 1.026, 1.302)
  frame.block(gold, 0, 2.006, -2.225, 0.294, 0.141, 0.048)
  frame.finish()
  const samples = stands.map((s) => sample(root, workshop, s, standColor[s.id]))
  const wheel = new T.Group()
  wheel.position.set(-3.133, 1.552, -1.503)
  root.add(wheel)
  const iron = workshop(wheel)
  iron.ring(gold, 0, 0, 0, 0.179, 0.026)
  for (let k = 0; k < 4; k++) iron.block(brass, 0, 0, 0, 0.367, 0.023, 0.018, 0, (k * Math.PI) / 4)
  iron.finish()
  const needle = new T.Group()
  root.add(needle)
  const point = workshop(needle)
  point.pot(pearl, 0, 0, 0, 0.014, 0.178)
  point.finish()
  const scrap = new T.Group()
  root.add(scrap)
  const cloth = workshop(scrap)
  cloth.block(green, 0, 0, 0, 0.688, 0.021, 0.433)
  cloth.block(gold, 0, 0.014, 0, 0.075, 0.01, 0.443)
  cloth.finish()
  const seamstress = new T.Group()
  root.add(seamstress)
  seamstress.position.set(-4.399, 0, -2.448)
  seamstress.scale.setScalar(1.12)
  const worker = athlete(seamstress, 3, selma)
  return (life, time) => {
    const { c, progress, gesture } = life
    const sewing = gesture === 'sew'
    const done = c.restoration === 'stitched' && (!sewing || progress > 0.77)
    pedestal.visible = !life.fitting
    study.visible = !done && !life.fitting
    for (let i = 0; i < samples.length; i++) {
      const shirt = samples[i],
        stand = stands[i]
      shirt.visible = stand.id !== 'heritage' || (done && !life.fitting)
      if (stand.id === 'ferry' || stand.id === 'pine')
        shirt.rotation.z = 0.021 * Math.sin(time * 1.36 + stand.x)
    }
    wheel.rotation.set(1.22, 0.54, sewing ? progress * 31 : 0, 'YXZ')
    needle.position.set(-4.152, 1.218 + (sewing ? Math.sin(progress * 105) * 0.048 : 0), -1.54)
    scrap.position.set(-4.152, 1.132, -1.521 + (sewing ? progress * 0.29 : 0))
    shaft.position.x = 3.266 + Math.sin((c.minute - 700) / 318) * 0.31
    const attention = sewing ? 0 : Math.max(0, 1 - Math.hypot(c.walk.x + 4.4, c.walk.z + 0.6) / 3.25)
    const turn = sewing ? 0 : Math.max(-0.4, Math.min(0.65, 0.37 * (c.walk.x + 4.4)))
    worker(
      {
        x: 0,
        z: 0,
        v: { x: 0, z: 0 },
        face: { x: Math.sin(turn), z: Math.cos(turn) },
        tending: true,
        step: 0,
        guard: 0,
        attention,
      },
      time * 60,
      0,
      null,
    )
  }
}
