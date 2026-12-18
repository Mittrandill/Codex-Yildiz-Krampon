import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { looks } from './career.ts'

const tau = Math.PI * 2
const fabric = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 })
const round = new T.SphereGeometry(1, 14, 10)

// Each row describes a horizontal section from the bottom up, in bone space.
// The last two offsets let a lock of hair, a jaw or a shin curve in depth.
function sections(rows, n = 16) {
  const vertices = [],
    index = []
  for (const [y, w, d, z = 0, x = 0] of rows) {
    const base = vertices.length / 3
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n
      vertices.push(x + w * Math.sin(a), y, z + d * Math.cos(a))
      if (!base) continue
      const p = base + i,
        q = base + ((i + 1) % n)
      if (rows[base / n - 1][1]) index.push(p - n, q - n, p)
      if (w) index.push(p, q - n, q)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

const torso = [
  [-0.026, 0.219, 0.151],
  [-0.018, 0.232, 0.16],
  [0.014, 0.226, 0.165],
  [0.055, 0.217, 0.157],
  [0.085, 0.206, 0.15],
  [0.104, 0.212, 0.151],
  [0.132, 0.2, 0.145],
  [0.25, 0.189, 0.139],
  [0.37, 0.208, 0.148],
  [0.459, 0.229, 0.141],
  [0.497, 0.224, 0.128],
  [0.533, 0.175, 0.103],
  [0.56, 0.1, 0.085],
  [0.56, 0, 0],
]
export const shirtShape = () => sections(torso, 48)

// Trace each ribbon over the same cross sections as the fabric. The back
// stays plain so the career name and number are readable from the pitch.
export function decorateShirt(pattern, apply) {
  const ivory = '#fff0ce',
    gold = '#ffbf39',
    navy = '#173951'
  function panel(color, point) {
    const positions = [],
      index = []
    const cols = pattern === 'pine' ? 3 : 32,
      rows = pattern === 'pine' ? 32 : 6
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const [t, y] = point(i / cols, j / rows)
        const k = torso.findIndex((row) => row[0] >= y)
        const a = torso[k - 1],
          b = torso[k],
          f = (y - a[0]) / (b[0] - a[0])
        const w = a[1] + (b[1] - a[1]) * f,
          depth = a[2] + (b[2] - a[2]) * f
        const n = positions.length / 3
        // Lift the ribbon along both axes so it clears the fold at the waist.
        positions.push(t * (w + 0.004), y, (depth + 0.0045) * Math.sqrt(1 - t * t))
        if (i && j) index.push(n - cols - 2, n - cols - 1, n, n - cols - 2, n, n - 1)
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setIndex(index)
    g.computeVertexNormals()
    apply(color, g)
  }
  function band(color, y, h, angle = 0) {
    panel(color, (u, v) => [(u - 0.5) * 1.84, y + v * h + angle * (u - 0.5)])
  }
  if (pattern === 'ferry') {
    band(ivory, 0.258, 0.075)
    band(gold, 0.228, 0.014)
    band(navy, 0.348, 0.019)
  } else if (pattern === 'pine') {
    for (let k = -2; k <= 2; k++) {
      const x = k * 0.36
      panel(k === 0 ? gold : ivory, (u, v) => [x + 0.087 * (u - 0.5), 0.012 + 0.483 * v])
    }
  } else if (pattern === 'heritage') {
    band(gold, 0.181, 0.098, 0.335)
    band(ivory, 0.291, 0.022, 0.335)
    band(navy, 0.15, 0.019, 0.335)
  }
}

function bone(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group()
  parent.add(o)
  o.position.set(x, y, z)
  return o
}

export function uniform(obj, id, profile) {
  const skin = profile
    ? looks.skin[profile.skin]
    : ['#cc8053', '#e99f68', '#935335', '#cd8056', '#edb181', '#985333'][id]
  const skipper = profile?.role === 'skipper'
  const vendor = profile?.role === 'vendor'
  const streetWear = profile?.streetWear
  const everyday = profile?.casual && !skipper && !vendor && !streetWear
  const hair =
    streetWear?.hairColor ??
    (skipper
      ? '#a39382'
      : profile
        ? looks.hair[profile.hair]
        : ['#261a1a', '#54291e', '#331e1b', '#b75523', '#382021', '#24171d'][id])
  const casual = profile?.casual
  const shirt = skipper
    ? '#eba126'
    : vendor
      ? '#aa4043'
      : casual
        ? (profile.localColor ?? ['#27716c', '#ac4a31', '#3c5981'][profile.casualKit ?? profile.kit])
        : profile
          ? looks.kit[profile.kit]
          : id < 3
            ? '#007580'
            : '#e53321'
  const light = (hex, factor) => new T.Color(hex).multiplyScalar(factor)
  const trim = casual ? '#ffe2a6' : id < 3 ? '#ffc03a' : '#ffebbf',
    shorts = vendor
      ? '#64353b'
      : casual
        ? (profile.localPants ?? '#35475d')
        : id < 3
          ? streetWear
            ? '#1a384e'
            : '#fff1cf'
          : '#611b2b'
  const ink = '#152236',
    soles = '#1c1923',
    ivory = '#fff7da'
  const cut = profile?.cut ?? [0, 1, 2, 0, 0, 1][id]
  const girl = profile ? profile.gender === 0 : id === 1 || id === 5
  const body = bone(obj, 0, 0.77),
    head = bone(body, 0, 0.719, 0.017)
  if (profile?.street) head.scale.set(0.569, 0.59, 0.6)
  else head.scale.set(0.488, 0.547, 0.553)
  const legs = [],
    arms = [],
    batches = new Map()

  // Bake all pieces sharing a bone into one indexed draw, regardless of colour.
  function paint(parent, color, geometry) {
    const rgb = new T.Color(color)
    const data = new Float32Array(geometry.getAttribute('position').count * 3)
    for (let i = 0; i < data.length; i += 3) rgb.toArray(data, i)
    geometry.deleteAttribute('uv')
    geometry.setAttribute('color', new T.BufferAttribute(data, 3))
    if (!batches.has(parent)) batches.set(parent, [])
    batches.get(parent).push(geometry)
  }
  const form = (o, c, rows, n) => paint(o, c, sections(rows, n))
  const oval = (o, c, x, y, z, w, h, d, roll = 0, yaw = 0, pitch = 0) =>
    paint(o, c, round.clone().scale(w, h, d).rotateX(pitch).rotateZ(roll).rotateY(yaw).translate(x, y, z))
  const seam = (o, c, radius, ...points) => {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    paint(o, c, new T.TubeGeometry(curve, points.length * 2, radius, 5))
  }
  for (const s of [-1, 1]) {
    const thigh = bone(body, s * 0.089),
      calf = bone(thigh, 0, -0.334),
      foot = bone(calf, 0, -0.325)
    if (casual) {
      form(thigh, shorts, [
        [-0.39, 0.056, 0.057],
        [-0.351, 0.087, 0.095],
        [-0.317, 0.079, 0.09, 0.006],
        [-0.301, 0.09, 0.1, 0.006],
        [-0.26, 0.092, 0.106],
        [-0.12, 0.11, 0.127],
        [-0.042, 0.12, 0.138],
        [0.04, 0.097, 0.11],
      ])
      form(calf, shorts, [
        [-0.33, 0.057, 0.063],
        [-0.295, 0.075, 0.08],
        [-0.263, 0.068, 0.074],
        [-0.251, 0.078, 0.081],
        [-0.2, 0.07, 0.084, -0.008],
        [-0.1, 0.084, 0.099, -0.015],
        [-0.04, 0.086, 0.096],
        [0.02, 0.081, 0.09],
      ])
      form(calf, '#69758a', [
        [-0.313, 0.078, 0.084],
        [-0.281, 0.078, 0.085],
      ])
      seam(
        thigh,
        '#867059',
        0.003,
        [s * 0.085, -0.332, 0.021],
        [s * 0.099, -0.166, 0.028],
        [s * 0.116, -0.058, 0.022],
      )
    } else {
      form(thigh, skin, [
        [-0.377, 0.006, 0.008],
        [-0.353, 0.061, 0.064],
        [-0.32, 0.066, 0.073],
        [-0.19, 0.084, 0.091],
        [-0.12, 0.086, 0.096],
      ])
      form(thigh, shorts, [
        [-0.211, 0, 0],
        [-0.211, 0.106, 0.117],
        [-0.194, 0.108, 0.118],
        [-0.176, 0.106, 0.123],
        [-0.166, 0.109, 0.118],
        [-0.118, 0.117, 0.127],
        [-0.056, 0.12, 0.132],
        [0.037, 0.087, 0.107],
        [0.056, 0.05, 0.056],
      ])
      form(thigh, shirt, [
        [-0.204, 0.109, 0.119],
        [-0.193, 0.109, 0.12],
      ])
      seam(
        thigh,
        shirt,
        0.011,
        [s * 0.102, -0.196, 0.012],
        [s * 0.101, -0.119, 0.026],
        [s * 0.106, -0.045, 0.031],
        [s * 0.09, 0.022, 0.03],
      )
      form(calf, shirt, [
        [-0.345, 0.05, 0.051],
        [-0.276, 0.048, 0.048, -0.006],
        [-0.22, 0.052, 0.059, -0.01],
        [-0.138, 0.066, 0.076, -0.014],
        [-0.09, 0.07, 0.076, -0.008],
        [-0.049, 0.067, 0.071],
        [-0.032, 0.067, 0.073],
        [-0.019, 0.052, 0.057],
      ])
      for (const y of [-0.078, -0.051])
        form(calf, trim, [
          [y, 0.073, 0.081, -0.006],
          [y + 0.012, 0.073, 0.081, -0.004],
        ])
    }
    // The boot centre is also the endpoint used by reachWithBoot.
    const boot = { position: new T.Vector3(0, -0.037, 0.054) }
    const upper = skipper
      ? '#52322c'
      : casual
        ? '#e8c7a2'
        : id === 0
          ? streetWear
            ? '#172b3e'
            : '#ff741a'
          : id % 2
            ? '#162133'
            : '#ffe6ab'
    if (streetWear) {
      streetWear.shoe({ foot, upper, soles, ivory, trim, form, seam, oval, side: s })
    } else {
      oval(foot, upper, 0, -0.037, 0.054, 0.099, 0.077, 0.162)
      oval(foot, soles, 0, -0.084, 0.055, 0.103, 0.034, 0.157)
      for (const side of [-1, 1]) {
        seam(
          foot,
          ivory,
          0.005,
          [side * 0.081, -0.021, -0.03],
          [side * 0.098, -0.039, 0.038],
          [side * 0.085, -0.047, 0.129],
        )
        for (const z of [-0.029, 0.13]) oval(foot, soles, side * 0.045, -0.101, z, 0.014, 0.014, 0.016)
      }
      for (let i = 0; i < 3; i++) {
        const z = 0.065 + i * 0.028,
          y = 0.041 - i * i * 0.0019
        seam(foot, ivory, 0.004, [-0.032, y - 0.005, z], [0, y, z + 0.005], [0.032, y - 0.005, z])
      }
    }
    legs.push({ thigh, calf, foot, boot })

    const arm = bone(body, s * 0.157, 0.466),
      fore = bone(arm, 0, -0.293)
    form(arm, skin, [
      [-0.34, 0, 0],
      [-0.322, 0.042, 0.045],
      [-0.294, 0.052, 0.054],
      [-0.19, 0.061, 0.065],
      [-0.098, 0.06, 0.068],
    ])
    form(arm, shirt, [
      [-0.163, 0, 0],
      [-0.16, 0.081, 0.083],
      [-0.142, 0.079, 0.084],
      [-0.078, 0.083, 0.092],
      [-0.023, 0.092, 0.106],
      [0.027, 0.086, 0.098],
      [0.055, 0.066, 0.072, 0, -s * 0.014],
      [0.076, 0.015, 0.018, 0, -s * 0.051],
    ])
    if (!streetWear || !casual || skipper)
      form(arm, trim, [
        [-0.157, 0.082, 0.085],
        [-0.136, 0.082, 0.087],
      ])
    form(arm, light(shirt, 0.62), [
      [-0.133, 0.081, 0.086],
      [-0.125, 0.082, 0.087],
    ])
    form(fore, skin, [
      [-0.242, 0.036, 0.033],
      [-0.192, 0.037, 0.04],
      [-0.123, 0.045, 0.045],
      [-0.06, 0.057, 0.057],
      [-0.023, 0.054, 0.056],
      [0.022, 0.041, 0.042],
      [0.039, 0, 0],
    ])
    oval(fore, skin, 0, -0.252, 0.002, 0.043, 0.065, 0.048)
    oval(fore, skin, -s * 0.029, -0.253, 0.039, 0.02, 0.045, 0.021, -s * 0.28)
    for (let i = 0; i < 4; i++)
      oval(fore, skin, 0, -0.298, 0.032 - i * 0.021, 0.026, 0.036 - 0.002 * i, 0.014)
    if (skipper || vendor) {
      form(arm, shirt, [
        [-0.306, 0.067, 0.073],
        [-0.226, 0.071, 0.073],
        [-0.14, 0.079, 0.083],
      ])
      form(arm, trim, [
        [-0.292, 0.073, 0.08],
        [-0.255, 0.076, 0.081],
      ])
    }
    if ((!streetWear && id === 1) || profile?.band === 2)
      form(fore, trim, [
        [-0.217, 0.042, 0.044],
        [-0.164, 0.044, 0.047],
      ])
    arms.push({ arm, fore })
  }

  // A straight fabric hem bridges the two moving shorts legs at the waist.
  form(
    body,
    shorts,
    [
      [-0.101, 0.104, 0.105],
      [-0.08, 0.185, 0.136],
      [-0.024, 0.211, 0.145],
      [0.028, 0.206, 0.142],
      [0.05, 0.182, 0.118],
    ],
    24,
  )
  const jersey = shirtShape()
  if (!casual && profile?.pattern)
    decorateShirt(profile.pattern, (color, geometry) => paint(body, color, geometry))
  paint(body, shirt, jersey)
  // Knitted tonal stripes follow the torso.
  const dye = jersey.getAttribute('color')
  for (let i = 0; i < dye.count; i++) {
    const row = Math.floor(i / 48),
      column = i % 48
    const depth = Math.sin((column * Math.PI) / 2) * 0.13 + 0.04 * Math.cos(row * 3 + column * 0.68)
    const panel = Math.min(column, 48 - column)
    let dyeColor = shirt
    if (skipper && panel < 4) dyeColor = row % 3 === 2 ? '#2d4663' : ivory
    if (vendor && panel < 7 && row < 10) dyeColor = '#397471'
    if (profile?.role === 'cook' && panel < 5 && row < 10) dyeColor = ivory
    const colour = light(dyeColor, 1 + depth)
    dye.setXYZ(i, colour.r, colour.g, colour.b)
  }
  form(
    body,
    light(shirt, 0.76),
    [
      [-0.018, 0.234, 0.161],
      [-0.005, 0.232, 0.164],
    ],
    24,
  )
  if (profile?.role === 'tailor') {
    for (const s of [-1, 1]) {
      const y = s < 0 ? 0.124 : 0.204
      seam(
        body,
        '#ffca54',
        0.017,
        [s * 0.093, 0.582, 0.025],
        [s * 0.113, 0.5, 0.133],
        [s * 0.124, 0.332, 0.139],
        [s * 0.112, y, 0.147],
      )
      for (let k = 0; k < 5; k++) oval(body, '#843723', s * 0.119, y + k * 0.036, 0.16, 0.009, 0.003, 0.006)
    }
  } else if (everyday) {
    // Sew the contrasting bands over the chest so the colour doesn't bleed
    // into the rest of the shirt when the character turns away.
    form(
      body,
      '#fff1cd',
      [
        [0.358, 0.21, 0.151],
        [0.419, 0.224, 0.149],
      ],
      32,
    )
    form(
      body,
      '#edad42',
      [
        [0.317, 0.205, 0.15],
        [0.338, 0.208, 0.151],
      ],
      32,
    )
    for (const s of [-1, 1]) {
      seam(
        body,
        light(shirt, 0.69),
        0.006,
        [s * 0.044, 0.493, 0.143],
        [s * 0.098, 0.517, 0.112],
        [s * 0.127, 0.564, 0.061],
      )
    }
  }
  form(body, skin, [
    [0.513, 0.097, 0.086],
    [0.566, 0.078, 0.077],
    [0.612, 0.073, 0.069],
    [0.715, 0.088, 0.084],
  ])
  if (!streetWear) {
    form(body, trim, [
      [0.534, 0.12, 0.102],
      [0.56, 0.106, 0.093],
      [0.574, 0.089, 0.084],
      [0.57, 0.076, 0.076],
    ])
    for (const s of [-1, 1]) {
      seam(
        body,
        trim,
        0.008,
        [s * 0.089, 0.564, 0.015],
        [s * 0.154, 0.538, 0.022],
        [s * 0.22, 0.51, 0.037],
        [s * 0.249, 0.487, 0.052],
      )
      seam(
        body,
        trim,
        0.006,
        [s * 0.22, -0.014, 0.049],
        [s * 0.188, 0.12, 0.054],
        [s * 0.177, 0.25, 0.052],
        [s * 0.197, 0.388, 0.051],
      )
      seam(body, trim, 0.01, [s * 0.09, 0.55, 0.055], [s * 0.055, 0.535, 0.102], [0, 0.501, 0.131])
    }
  }
  // Star crest and three embroidered stitches.
  if (casual && !streetWear) {
    // A stitched pocket and short placket on the everyday shirt.
    seam(
      body,
      light(shirt, 0.58),
      0.004,
      [-0.134, 0.397, 0.119],
      [-0.129, 0.333, 0.12],
      [-0.09, 0.317, 0.138],
      [-0.046, 0.332, 0.15],
      [-0.043, 0.396, 0.151],
    )
    for (let i = 0; i < 3; i++)
      oval(body, ivory, 0, 0.512 - i * 0.025, 0.137 + i * 0.009, 0.006, 0.006, 0.005)
  } else if (!casual) {
    oval(body, ink, -0.091, 0.416, 0.132, 0.037, 0.043, 0.008, 0, -0.39)
    oval(body, trim, -0.091, 0.416, 0.138, 0.031, 0.036, 0.007, 0, -0.39)
    const star = new T.Shape()
    for (let i = 0; i < 10; i++) {
      const a = (tau * i) / 10,
        r = i % 2 ? 0.011 : 0.026
      star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r)
    }
    const badge = new T.ShapeGeometry(star).rotateY(-0.39).translate(-0.092, 0.417, 0.146)
    paint(body, shirt, badge)
    for (let i = 0; i < 3; i++)
      oval(body, ivory, 0.071 + i * 0.013, 0.419 + i * 0.002, 0.14 - i * 0.004, 0.004, 0.012, 0.005, -0.42)
  }
  const eyes = []
  if (streetWear?.portrait) {
    streetWear.portrait({ head, skin, hair, eyes, light, seam, oval, paint })
  } else {
    const face = profile?.face ? 0.94 : 1
    form(
      head,
      skin,
      [
        [-0.217, 0, 0, 0.096],
        [-0.206, 0.052, 0.067, 0.092],
        [-0.188, 0.08, 0.091, 0.073],
        [-0.165, (girl ? 0.1 : 0.119) * face, 0.115, 0.045],
        [-0.135, 0.13 * face, 0.141, 0.03],
        [-0.104, 0.155 * face, 0.166, 0.009],
        [-0.058, 0.178 * face, 0.185],
        [-0.012, 0.182 * face, 0.194],
        [0.045, 0.183 * face, 0.197],
        [0.099, 0.181 * face, 0.187],
        [0.145, 0.16, 0.156],
        [0.19, 0.115, 0.106],
        [0.211, 0, 0],
      ],
      48,
    )
    // Model the cheek and eye planes continuously on the face mesh.
    const skull = batches.get(head).at(-1)
    const pos = skull.attributes.position,
      tint = skull.attributes.color
    for (let i = 0; i < pos.count; i++) {
      const x = Math.abs(pos.getX(i)),
        y = pos.getY(i),
        z = pos.getZ(i)
      if (z <= 0) continue
      const zone = (cx, cy, w, h) => Math.exp(-(((x - cx) / w) ** 2 + ((y - cy) / h) ** 2))
      const socket = zone(0.071, -0.016, 0.046, 0.03)
      const cheek = zone(0.104, -0.066, 0.068, 0.037)
      const shade = 0.93 + z * 0.39 - socket * 0.24 - 0.13 * zone(0.07, -0.195, 0.12, 0.04)
      pos.setZ(i, z + 0.008 * cheek - 0.008 * socket + 0.014 * zone(0.0, -0.062, 0.029, 0.079))
      tint.setXYZ(
        i,
        tint.getX(i) * shade,
        tint.getY(i) * (shade - 0.17 * cheek),
        tint.getZ(i) * (shade - 0.13 * cheek),
      )
    }
    skull.computeVertexNormals()
    for (const s of [-1, 1]) {
      oval(head, skin, s * 0.176 * face, -0.038, -0.003, 0.036, 0.054, 0.034, s * 0.16)
      oval(head, light(skin, 0.64), s * 0.192 * face, -0.039, 0.019, 0.013, 0.032, 0.013, s * 0.15)
      const eye = new T.Group()
      eye.position.set(s * 0.071 * face, -0.018, 0.174)
      eye.rotation.y = s * 0.37
      eyes.push(eye)
      oval(eye, ivory, 0, 0, 0, 0.042, girl ? 0.026 : 0.022, 0.011, s * 0.08)
      oval(eye, profile ? looks.eyes[profile.eyes] : '#46251b', -s * 0.002, 0.002, 0.01, 0.019, 0.021, 0.006)
      oval(eye, '#161521', -s * 0.002, 0.004, 0.014, 0.012, 0.016, 0.004)
      oval(eye, '#ffffff', -0.008, 0.012, 0.018, 0.005, 0.005, 0.003)
      seam(
        eye,
        '#342127',
        girl ? 0.0048 : 0.004,
        [-s * 0.04, 0.003, 0.003],
        [0, 0.022, 0.011],
        [s * 0.031, 0.017, 0.006],
        [s * 0.045, 0.01, 0],
      )
      const up = profile?.brows ? 0.004 : 0
      seam(
        head,
        hair,
        profile?.brows ? 0.008 : 0.0052,
        [s * 0.033, 0.038, 0.197],
        [s * 0.062, 0.047 + up, 0.188],
        [s * 0.093, 0.045 + up, 0.172],
        [s * 0.115, 0.029, 0.151],
      )
      if (profile?.freckles)
        for (let i = 0; i < 5; i++) {
          const x = 0.073 + i * 0.012
          oval(
            head,
            light(skin, 0.51),
            s * x * face,
            -0.065 - (i % 2) * 0.011,
            0.185 * Math.sqrt(1 - (x / 0.178) ** 2),
            0.004,
            0.004,
            0.004,
          )
        }
    }
    form(head, skin, [
      [-0.091, 0, 0, 0.194],
      [-0.082, profile?.nose ? 0.029 : 0.023, 0.015, 0.193],
      [-0.072, streetWear ? 0.024 : 0.021, 0.02, 0.202],
      [-0.058, streetWear ? 0.019 : 0.014, 0.021, 0.198],
      [0.008, 0.014, 0.014, streetWear ? 0.18 : 0.19],
      [0.036, 0, 0, 0.189],
    ])
    for (const s of [-1, 1]) oval(head, light(skin, 0.36), s * 0.016, -0.082, 0.205, 0.006, 0.003, 0.004)
    oval(head, new T.Color(skin).lerp(new T.Color('#9c3933'), 0.48), 0, -0.127, 0.171, 0.04, 0.011, 0.005)
    seam(
      head,
      light(skin, 0.2),
      0.0029,
      [-0.043, -0.118, 0.166],
      [-0.022, -0.125, 0.176],
      [0.014, -0.125, 0.177],
      [0.044, -0.115, 0.166],
    )
    oval(head, light(skin, 0.77), 0, -0.138, 0.167, 0.021, 0.004, 0.004)
  }
  form(
    head,
    hair,
    [
      [-0.139, 0, 0, -0.118],
      [-0.111, 0.117, 0.088, -0.115],
      [-0.051, 0.181, 0.122, -0.095],
      [0.026, 0.195, 0.149, -0.072],
      [0.076, 0.202, 0.196, -0.026],
      [0.136, 0.195, 0.205, -0.009],
      [0.197, 0.165, 0.163, -0.016],
      [0.239, 0.096, 0.099, -0.027],
      [0.25, 0, 0, -0.03],
    ],
    24,
  )
  for (const s of [-1, 1]) {
    form(head, hair, [
      [-0.048, 0.005, 0.005, 0.057, s * 0.176],
      [0.023, 0.021, 0.061, 0.044, s * 0.172],
      [0.107, 0.038, 0.098, 0.029, s * 0.158],
      [0.172, 0.024, 0.066, 0.048, s * 0.129],
    ])
  }
  if (profile?.role === 'cook') {
    // Folded linen headscarf and a bib apron over the same street rig.
    form(
      head,
      ivory,
      [
        [0.1, 0.227, 0.222],
        [0.15, 0.222, 0.23],
        [0.26, 0.173, 0.162],
        [0.31, 0, 0],
      ],
      24,
    )
    form(
      head,
      '#c34b33',
      [
        [0.124, 0.229, 0.231],
        [0.15, 0.226, 0.234],
      ],
      24,
    )
    form(body, ivory, [
      [-0.11, 0.245, 0.173],
      [0.12, 0.225, 0.18],
      [0.18, 0.215, 0.173],
    ])
    for (const side of [-1, 1])
      seam(
        body,
        ivory,
        0.012,
        [side * 0.1, 0.51, 0.063],
        [side * 0.093, 0.395, 0.16],
        [side * 0.137, 0.12, 0.151],
      )
  }
  if (streetWear && !skipper) {
    streetWear.hair({ head, cut, hair, form, oval, seam, paint, light })
  } else {
    if (cut === 2) {
      for (let i = 0; i < 25; i++) {
        const a = i * 2.4,
          d = Math.sqrt(i / 25)
        oval(
          head,
          light(hair, 0.8 + 0.37 * Math.sin(i) ** 2),
          d * 0.183 * Math.sin(a),
          0.255 - 0.147 * d * d,
          d * 0.179 * Math.cos(a) - 0.011,
          0.068,
          0.071,
          0.068,
        )
      }
    } else {
      // Layered tapered tufts sweep across the forehead and around the part.
      for (let i = 0; i < 10; i++) {
        const s = i < 7 ? -1 : 1,
          t = (i < 7 ? i : i - 7) / 7
        const x = 0.071 + s * (0.014 + t * 0.157)
        const z = 0.208 - x * x * 3.3
        const y = 0.042 + (i % 3) * 0.027 + (cut === 1 ? 0.026 : 0)
        form(
          head,
          light(hair, 0.87 + (i % 4) * 0.126),
          [
            [y, 0.002, 0.002, z - 0.022, x + s * (s < 0 ? 0.082 : 0.046)],
            [y + 0.036, 0.023, 0.024, z - 0.008, x + s * 0.057],
            [0.159, 0.046, 0.042, z - 0.002, x + s * 0.019],
            [0.201, 0.057, 0.052, z - 0.026, x],
            [0.237, 0.049, 0.052, z - 0.071, x - s * 0.026],
            [0.265 + 0.012 * Math.sin(i * 3), 0.002, 0.002, z - 0.138, x - s * 0.041],
          ],
          12,
        )
      }
    }
    if (cut === 0) {
      for (let i = 0; i < 7; i++) {
        const x = (i - 3) * 0.036,
          peak = 0.257 + 0.018 * Math.cos(i * 2)
        form(
          head,
          light(hair, 1.25 + (i % 3) * 0.15),
          [
            [0.148, 0.05, 0.063, 0.063, x],
            [0.196, 0.057, 0.081, 0.07, x - 0.013],
            [0.225, 0.041, 0.056, 0.066, x - 0.049],
            [peak, 0.002, 0.002, 0.042, x - 0.045],
          ],
          10,
        )
      }
    }
    if (cut === 1) {
      oval(head, trim, 0, 0.174, -0.202, 0.064, 0.079, 0.082)
      form(head, hair, [
        [-0.192, 0.003, 0.003, -0.384],
        [-0.132, 0.049, 0.056, -0.339],
        [-0.051, 0.083, 0.076, -0.347],
        [0.035, 0.097, 0.085, -0.359],
        [0.13, 0.109, 0.107, -0.325],
        [0.199, 0.099, 0.095, -0.277],
        [0.244, 0.069, 0.069, -0.268],
        [0.266, 0, 0, -0.276],
      ])
    }
    if (cut !== 2) {
      for (let i = 0; i < 30; i++) {
        const u = i / 29,
          x = 0.078 - u * 0.22
        const z = 0.213 - x * x * 3.45
        const bottom = (cut === 1 ? 0.112 : 0.083) + 0.017 * Math.sin(i * 1.7)
        seam(
          head,
          light(hair, 0.7 + (i % 6) * 0.18),
          0.0028,
          [x - 0.052, bottom, z - 0.028],
          [x - 0.037, 0.158, z + 0.013],
          [x - 0.012, 0.205, z + 0.018],
          [x + 0.032, 0.242, z - 0.019],
          [x + 0.051, 0.251, z - 0.115],
        )
      }
    }
  }
  if (skipper) {
    // A peaked navy cap, brass buttons, a grey beard and a raised oilskin collar.
    oval(head, '#26344e', 0, 0.206, 0, 0.263, 0.15, 0.262, -0.09)
    oval(head, '#182843', 0, 0.108, 0.168, 0.224, 0.03, 0.185, 0, 0, 0.096)
    oval(head, '#edb14c', 0, 0.19, 0.25, 0.039, 0.038, 0.016)
    form(head, '#17243b', [
      [0.092, 0.223, 0.237],
      [0.146, 0.233, 0.247],
    ])
    form(head, '#e6b564', [
      [0.106, 0.227, 0.243],
      [0.12, 0.232, 0.248],
    ])
    form(head, '#b7ab9b', [
      [-0.255, 0, 0, 0.051],
      [-0.231, 0.104, 0.103, 0.063],
      [-0.171, 0.15, 0.147, 0.042],
      [-0.144, 0.153, 0.152, 0.03],
    ])
    for (const s of [-1, 1]) {
      oval(head, '#eee2c8', s * 0.051, -0.103, 0.187, 0.069, 0.021, 0.03, -s * 0.196)
      oval(head, '#b8ab95', s * 0.139, -0.121, 0.089, 0.034, 0.079, 0.041, s * 0.28)
      oval(head, '#d6ccbb', s * 0.189, -0.038, -0.053, 0.038, 0.083, 0.072)
      oval(body, '#f6b23e', s * 0.128, 0.538, 0.042, 0.102, 0.053, 0.104, -s * 0.41)
      seam(
        body,
        '#9a5027',
        0.012,
        [s * 0.087, 0, 0.158],
        [s * 0.081, 0.285, 0.147],
        [s * 0.104, 0.475, 0.127],
      )
    }
  } else if (vendor) {
    oval(head, hair, 0, 0.188, -0.192, 0.136, 0.141, 0.14)
    form(head, '#d76255', [
      [0.052, 0.217, 0.227],
      [0.105, 0.224, 0.234],
      [0.154, 0.212, 0.231],
    ])
    for (const s of [-1, 1]) {
      seam(
        body,
        '#efca9f',
        0.019,
        [s * 0.122, 0.535, 0.04],
        [s * 0.11, 0.474, 0.118],
        [s * 0.11, 0.296, 0.133],
        [s * 0.108, 0.091, 0.146],
      )
      oval(head, '#fff4cf', s * 0.194, -0.101, 0.02, 0.021, 0.024, 0.02)
    }
    form(body, '#2d6765', [
      [-0.16, 0.24, 0.183],
      [-0.021, 0.236, 0.173],
      [0.082, 0.22, 0.156],
    ])
    form(body, '#e8c291', [
      [0.064, 0.233, 0.17],
      [0.105, 0.227, 0.163],
    ])
  } else if ((!streetWear && id === 4) || profile?.band === 1)
    form(
      head,
      trim,
      [
        [0.072, 0.207, 0.22, -0.01],
        [0.108, 0.208, 0.231, -0.01],
      ],
      24,
    )

  streetWear?.finish({
    body,
    legs,
    arms,
    head,
    skin,
    hair,
    trim,
    shorts,
    shirt,
    skipper,
    casual,
    ivory,
    jersey,
    batches,
    form,
    oval,
    seam,
    paint,
    light,
  })
  for (const [joint, pieces] of batches) {
    const mesh = new T.Mesh(mergeGeometries(pieces), streetWear?.material ?? fabric)
    if (joint === body) mesh.scale.set(0.769, 1, 0.735)
    else if (arms.some((a) => joint === a.arm || joint === a.fore)) mesh.scale.set(0.74, 1, 0.74)
    else if (legs.some((l) => l.foot === joint)) mesh.scale.set(0.69, 0.87, 0.91)
    else if (legs.some((l) => joint === l.thigh || joint === l.calf)) mesh.scale.set(0.78, 1, 0.803)
    if (streetWear) streetWear.fit(mesh, joint, { body, arms, legs })
    mesh.castShadow = true
    mesh.receiveShadow = !!profile?.street
    joint.add(mesh)
  }
  // Eyes can blink independently. Keeping them on the skull preserves all head transforms.
  for (const eye of eyes) {
    const mesh = eye.children[0]
    head.add(mesh)
    mesh.position.copy(eye.position)
    mesh.rotation.copy(eye.rotation)
    if (!streetWear?.portrait) mesh.scale.set(0.84, 0.62, 0.89)
  }
  const lids = head.children.slice(1)
  const eyeHeight = streetWear?.portrait ? 1 : 0.62
  const blink = (tick) => {
    const phase = (tick + 97 * id + 70 + (streetWear?.blinkOffset ?? 0)) % 211
    for (const eye of lids) eye.scale.y = eyeHeight * (phase < 7 ? Math.abs(phase - 3.5) / 3.5 : 1)
  }
  return { body, head, arms, legs, blink }
}
