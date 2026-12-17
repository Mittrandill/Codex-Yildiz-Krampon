import * as T from 'three'
import { GOAL as GOAL_WIDTH } from './match.ts'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

let seed = 25
const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
const r = (lo, hi) => lo + (hi - lo) * random()
const pick = (a) => a[Math.floor(random() * a.length)]
const pi = Math.PI
export function texture(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}
function chalk(c) {
  c.save()
  c.translate(1400, 1000)
  c.scale(100, 100)
  c.strokeStyle = '#fff8db'
  c.lineWidth = 0.072
  c.strokeRect(-12, -8, 24, 16)
  c.beginPath()
  c.moveTo(0, -8)
  c.lineTo(0, 8)
  c.stroke()
  c.beginPath()
  c.arc(0, 0, 2.48, 0, 2 * pi)
  c.stroke()
  c.fillStyle = '#fffbe0'
  c.beginPath()
  c.arc(0, 0, 0.14, 0, 7)
  c.fill()
  for (const s of [-1, 1]) {
    c.strokeRect(s * 12, -3.85, -s * 3.65, 7.7)
    c.strokeRect(s * 12, -2.4, -s * 1.25, 4.8)
    c.beginPath()
    c.arc(s * 9.55, 0, 2.05, s === 1 ? pi - 0.94 : -0.94, s === 1 ? pi + 0.94 : 0.94)
    c.stroke()
    c.beginPath()
    c.arc(s * 9.55, 0, 0.095, 0, 7)
    c.fill()
    for (const t of [-1, 1]) {
      c.save()
      c.scale(-s, -t)
      c.beginPath()
      c.arc(-12, -8, 0.45, 0, pi / 2)
      c.stroke()
      c.restore()
    }
  }
  c.restore()
}
// The embedded file also runs off disk. Decode once before uploading each texture.
export function artwork(id, draw) {
  const img = document.getElementById('art-' + id)
  const result = new T.Texture()
  result.colorSpace = T.SRGBColorSpace
  result.anisotropy = 8
  const upload = () => {
    result.image = draw ? draw(img) : img
    result.needsUpdate = true
  }
  if (img.complete && img.naturalWidth) upload()
  else img.addEventListener('load', upload, { once: true })
  return result
}
function dust() {
  return artwork('earth', (img) => {
    const canvas = document.createElement('canvas')
    canvas.width = 2800
    canvas.height = 2000
    const c = canvas.getContext('2d')
    c.drawImage(img, 0, 0, 2800, 2000)
    // Sunlight through the trees falls just inside the boundary stones.
    for (const [x, y, radius] of [
      [160, 80, 640],
      [2650, 160, 510],
      [40, 1780, 630],
      [2780, 1950, 490],
    ]) {
      const shade = c.createRadialGradient(x, y, 0, x, y, radius)
      shade.addColorStop(0, '#2c294595')
      shade.addColorStop(0.6, '#38223538')
      shade.addColorStop(1, '#67343400')
      c.fillStyle = shade
      c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
    }
    chalk(c)
    // Local seed keeps the chalk wear independent of image decode timing.
    let wear = 81
    const noise = () => (wear = (Math.imul(wear, 1664525) + 1013904223) >>> 0) / 4294967296
    for (let j = 0; j < 38000; j++) {
      c.fillStyle = j % 2 ? '#96572a44' : '#ffeabe59'
      c.fillRect(noise() * 2800, noise() * 2000, 1 + noise() * 4, 1 + noise() * 2)
    }
    return canvas
  })
}
export function coast(scene) {
  seed = 25
  const ground = new T.Mesh(
    new T.PlaneGeometry(28, 20),
    new T.MeshStandardMaterial({ map: dust(), roughness: 1 }),
  )
  ground.rotation.x = -pi / 2
  ground.receiveShadow = true
  scene.add(ground)
  const shapes = []
  const cube = new T.BoxGeometry(),
    rock = new T.DodecahedronGeometry(1, 0),
    bush = new T.IcosahedronGeometry(1, 0)
  function put(g, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const geo = g.index ? g.toNonIndexed() : g.clone()
    geo.deleteAttribute('uv')
    geo.scale(w, h, d)
    geo.rotateX(rx)
    geo.rotateY(ry)
    geo.rotateZ(rz)
    geo.translate(x, y, z)
    const rgb = new T.Color(color),
      a = new Float32Array(geo.attributes.position.count * 3)
    for (let j = 0; j < a.length; j += 3) rgb.toArray(a, j)
    geo.setAttribute('color', new T.BufferAttribute(a, 3))
    shapes.push(geo)
  }
  const box = (...args) => put(cube, ...args)
  const lump = (...args) => put(rock, ...args)
  const cyl = (c, x, y, z, top, bottom, h, n = 10) =>
    put(new T.CylinderGeometry(top, bottom, h, n), c, x, y, z, 1, 1, 1)
  function pole(c, a, b, rad = 0.03) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b),
      mid = start.clone().lerp(end, 0.5),
      vec = end.sub(start)
    const geo = new T.CylinderGeometry(rad, rad, vec.length(), 6)
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), vec.normalize()))
    put(geo, c, mid.x, mid.y, mid.z, 1, 1, 1)
  }
  const plaster = ['#fff1cb', '#fff7e3', '#f8d8ad', '#ffeddb'],
    blue = ['#126f9a', '#1b90a9', '#318888', '#315587']
  const woods = ['#8a4e2d', '#af6837', '#955832']
  const green = ['#27564b', '#748737', '#305541', '#96a637']
  const tiles = ['#c85831', '#df7642', '#c45130', '#b1442e']
  const leaf = (x, y, z, s) => put(bush, pick(green), x, y, z, s, s * r(0.62, 1.05), s * 0.82, 0, r(0, 4))
  function tree(x, z, s = 1) {
    cyl('#845438', x, 1.05 * s, z, 0.11 * s, 0.21 * s, 2.1 * s)
    for (let j = 0; j < 12; j++) {
      const xx = x + r(-1.13, 1.13) * s,
        yy = r(2, 3.4) * s,
        zz = z + r(-0.76, 0.76) * s
      const size = r(0.54, 1.06) * s
      leaf(xx, yy, zz, size)
      if (j % 3 === 0) pole('#66422b', [x, 1.4 * s, z], [xx, yy, zz], 0.09 * s)
      for (let k = 0; k < 5; k++) {
        const phase = k * 2.4
        const d = size * r(0.2, 0.44)
        put(
          bush,
          pick(['#a1a741', '#7e9a39', '#527835', '#c0b946']),
          xx + 0.54 * size * Math.cos(phase),
          yy + 0.63 * size,
          zz + 0.49 * size * Math.sin(phase),
          d,
          d * 0.57,
          d * 0.79,
          0,
          phase,
        )
      }
    }
  }
  function cypress(x, z, h) {
    cyl('#794928', x, h * 0.2, z, 0.08, 0.15, h * 0.4)
    lump('#24594a', x, h * 0.62, z, 0.48, h * 0.54, 0.47)
    lump('#43713c', x - 0.08, h * 0.79, z, 0.39, h * 0.47, 0.4)
  }
  function flowers(x, y, z, n = 28) {
    for (let j = 0; j < n; j++) {
      const t = r(-1, 1),
        s = r(0.06, 0.21)
      put(
        bush,
        pick(['#c92464', '#fe6593', '#bd265b', '#e43177', '#586b27']),
        x + t,
        y + t * t * 0.5 + r(-0.3, 0.36),
        z + r(-0.25, 0.25),
        s,
        s,
        s,
      )
    }
  }
  function house(x, z, w, h, d) {
    const trim = pick(blue),
      terra = pick(tiles)
    box(pick(plaster), x, h / 2 - 0.3, z, w, h + 0.6, d)
    const f = z + d / 2
    box('#e6c9a1', x, 0.24, f, w, 0.46, 0.11)
    for (const yy of h > 4 ? [1.3, h - 1.25] : [1.3]) {
      for (let j = -1; j <= 1; j++) {
        const xx = x + j * w * 0.31,
          door = !j && yy === 1.3
        box('#23475b', xx, yy - (door ? 0.23 : 0), f + 0.02, 0.84, door ? 2.1 : 1.08, 0.05)
        box(trim, xx, yy + 0.58, f + 0.1, 1.02, 0.1, 0.18)
        box('#f9ebc6', xx, yy - 0.58, f + 0.1, 1, 0.12, 0.26)
        if (!door) {
          box('#fcedd5', xx, yy, f + 0.06, 0.05, 1.08, 0.04)
          box('#fcedd5', xx, yy, f + 0.07, 0.86, 0.045, 0.04)
          for (const s of [-1, 1]) box(trim, xx + s * 0.61, yy, f + 0.09, 0.35, 1.1, 0.09)
        } else box(trim, xx, 1, f + 0.06, 0.78, 2, 0.09)
      }
    }
    for (let j = -1; j <= 1; j++)
      for (const s of [-1, 1]) {
        box(trim, x + s * w * 0.5, h - 1.28, z + j * 1.28, 0.07, 1.22, 0.91)
        box('#163e4c', x + s * (w * 0.5 + 0.05), h - 1.28, z + j * 1.28, 0.05, 1, 0.7)
      }
    for (const s of [-1, 1]) {
      box(terra, x, h + 0.32, z + s * d * 0.25, w + 0.45, 0.22, d * 0.56, s * 0.32)
      for (let j = 0; j < w * 4; j++)
        box(pick(tiles), x - w / 2 + j * 0.25, h + 0.44, z + s * d * 0.25, 0.08, 0.08, d * 0.56, s * 0.32)
    }
    box('#a34326', x, h + 0.8, z, w + 0.52, 0.19, 0.25)
    box('#ffedcc', x + w * 0.26, h + 0.86, z - 0.5, 0.54, 1.35, 0.54)
    box(terra, x + w * 0.26, h + 1.55, z - 0.5, 0.68, 0.18, 0.68)
    flowers(x - w * 0.3, h - 1.92, f + 0.28)
  }
  box('#92883c', 0, -0.46, 6, 56, 0.84, 34)
  for (let i = -16; i <= 16; i++) {
    box(pick(['#dbc59d', '#edcca6', '#efdeb6']), i, 0.11, 11, 0.99, 0.57, 0.59)
    box('#ffefcf', i, 0.45, 11, 1.01, 0.12, 0.65)
    if (i % 5 === 0) flowers(i, 0.53, 11.35, 20)
    for (let j = 0; j < 5; j++) leaf(i + r(-0.6, 0.6), 0.05, r(11.6, 14), r(0.4, 0.95))
  }
  for (let i = 0; i < 350; i++) {
    let x = r(-16, 16),
      z = r(-12, 12)
    if (Math.abs(x) < 13.15 && Math.abs(z) < 9.64) continue
    for (let j = 0; j < 4; j++)
      put(
        bush,
        pick(green),
        x + r(-0.12, 0.12),
        0.052,
        z + r(-0.12, 0.12),
        0.042,
        r(0.09, 0.23),
        0.044,
        0,
        0,
        r(-0.61, 0.61),
      )
  }
  for (let i = 0; i < 300; i++) {
    const x = r(-18, 18),
      z = r(-11.5, 10)
    if (Math.abs(x) < 13 && Math.abs(z) < 8.75) continue
    lump(
      pick(['#8e9a43', '#b4ac4c', '#b4a15b', '#7c943f']),
      x,
      -0.07,
      z,
      r(0.07, 0.39),
      r(0.06, 0.13),
      r(0.08, 0.31),
    )
  }
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      lump('#79736b', s * 12, 0.125, t * GOAL_WIDTH, 0.28, 0.29, 0.235, 0, r(0, 2))
      lump('#eee2c3', s * 12 - 0.04, 0.24, t * GOAL_WIDTH, 0.27, 0.21, 0.23, 0, r(0, 2))
      cyl('#f3e3c2', s * 12, 0.43, t * 8, 0.025, 0.025, 0.86)
      box(t > 0 ? '#cf5530' : '#e3ae33', s * 12 + 0.14, 0.78, t * 8, 0.32, 0.19, 0.04)
    }
    for (let i = -10; i <= 10; i++) {
      const y = r(0.42, 0.66)
      box(pick(['#adc3bf', '#f0dcaf', '#e3cda1']), s * 14.4, y - 0.26, i, 1, 1, 0.98, 0, r(-0.07, 0.07))
    }
    for (let j = 0; j < 6; j++) tree(s * r(15.6, 17.4), r(-10, 9), r(0.65, 1.4))
  }
  for (let x = -17; x < 18; x += 0.86) {
    box(pick(['#ebd9b5', '#f5dfba', '#d8b893']), x, 0.22, -10, 0.86, 0.66, 0.54, 0, r(-0.04, 0.04))
    box('#fff0cb', x, 0.6, -10, 0.89, 0.13, 0.64)
  }
  for (let j = 0; j < 12; j++) {
    let x = pick([-1, 1]) * r(7, 16)
    leaf(x, 0.55, -10.58, r(0.65, 1.25))
  }
  function bench(x, z) {
    for (let j = 0; j < 3; j++) box(pick(woods), x, 0.47, z + 0.18 * j, 2.45, 0.09, 0.16)
    for (let j = 0; j < 2; j++) box(pick(woods), x, 0.83 + j * 0.22, z - 0.12, 2.45, 0.17, 0.06)
    for (const s of [-1, 1]) {
      box('#29484a', x + s * 0.92, 0.55, z - 0.08, 0.095, 1.15, 0.1)
      box('#29484a', x + s * 0.92, 0.23, z + 0.31, 0.1, 0.46, 0.1)
    }
  }
  bench(-5.5, -9.42)
  bench(6, -9.42)
  for (let i = 0; i < 3; i++)
    cyl(i === 2 ? '#e06830' : '#2796ac', -4.4 + i * 0.22, 0.18, -8.87, 0.068, 0.085, 0.32)
  box('#29525b', 5.2, 0.22, -8.9, 0.79, 0.38, 0.44)
  box('#fff2d2', 5.2, 0.43, -8.9, 0.82, 0.08, 0.48)
  for (const s of [-1, 1]) {
    house(18 * s, -11.8, 5.2, 4.7, 4)
    tree(14.4 * s, -10.7, 1.07)
    cypress(12 * s, -11.5, 3.85)
    cypress(12.9 * s, -11.7, 3)
    for (const x of [8.9, 10.1, 11.6, 13.8]) flowers(x * s, 0.66, -10.13, 31)
  }
  const cords = [],
    pennants = [],
    colours = []
  function flags(x1, x2, y1, y2, z) {
    const at = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t - Math.sin(t * pi) * 0.66, z]
    for (let i = 0; i < 17; i++) {
      const a = at(i / 17),
        b = at((i + 1) / 17),
        mid = at((i + 0.5) / 17)
      pole('#644d38', a, b, 0.018)
      cords.push(mid)
      pennants.push(...a, ...b, mid[0], mid[1] - 0.46, mid[2])
      const colour = new T.Color(pick(['#fbbe3b', '#ef6744', '#f8f0d6', '#2895ad'])).toArray()
      colours.push(...colour, ...colour, ...colour)
    }
  }
  for (const s of [-1, 1]) {
    cyl('#745942', 3.8 * s, 1.68, -10.3, 0.046, 0.072, 3.36)
    flags(15 * s, 3.8 * s, 5.4, 3.34, -10.3)
  }
  const cloth = new T.BufferGeometry()
  const tips = new T.Float32BufferAttribute(pennants, 3).setUsage(T.DynamicDrawUsage)
  cloth.setAttribute('position', tips)
  cloth.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  scene.add(new T.Mesh(cloth, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })))
  // The bay stands behind the field wall in world space. Nearer geometry
  // (flowers, bunting and the benches) moves past it as the camera follows play.
  const sky = artwork('bay', (img) => {
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)
    const haze = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.175)
    haze.addColorStop(0, '#5fa6de')
    haze.addColorStop(1, '#5fa6de00')
    ctx.fillStyle = haze
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    return canvas
  })
  sky.wrapS = T.MirroredRepeatWrapping
  sky.repeat.x = 5
  const bay = new T.Mesh(new T.PlaneGeometry(210, 14.4), new T.MeshBasicMaterial({ map: sky, fog: false }))
  bay.position.set(0, 1.5, -13.4)
  scene.add(bay)
  const mesh = new T.Mesh(
    mergeGeometries(shapes),
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, flatShading: true }),
  )
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
  for (const g of shapes) g.dispose()
  let last
  return (tick) => {
    if (last === tick) return
    last = tick
    const time = tick / 60
    cords.forEach(([x, y, z], i) => {
      const sway = 0.34 + 0.24 * Math.sin(3 * time - 0.64 * x) + 0.09 * Math.sin(7 * time - 2 * x)
      tips.setXYZ(
        i * 3 + 2,
        x + 0.46 * Math.sin(sway),
        y - 0.46 * Math.cos(sway),
        z + 0.06 * Math.cos(i - 4 * time),
      )
    })
    tips.needsUpdate = true
  }
}

// The stride phase comes from the current frame, including during a replay.
// At each planted foot small clouds rise, spread and settle on the packed dirt.
export function runningDust(scene) {
  const map = texture(48, 48, (c) => {
    const g = c.createRadialGradient(24, 24, 2, 24, 24, 24)
    g.addColorStop(0, '#ffeda8a3')
    g.addColorStop(0.55, '#ffdb933e')
    g.addColorStop(1, '#ffdb9300')
    c.fillStyle = g
    c.fillRect(0, 0, 48, 48)
  })
  const cloud = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
    }),
    72,
  )
  cloud.frustumCulled = false
  cloud.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(cloud)
  const puff = new T.Object3D()
  return (camera, players, reduced) => {
    cloud.count = 0
    if (reduced) return
    puff.quaternion.copy(camera.quaternion)
    for (const p of players) {
      const speed = Math.hypot(p.v.x, p.v.z)
      if (speed < 2.7 || p.motion) continue
      const angle = p.step + 0.6,
        step = Math.floor(angle / pi)
      const x = p.v.x / speed,
        z = p.v.z / speed
      const strength = Math.min(1, (speed - 2.7) / 2.6)
      for (let i = 0; i < 12; i++) {
        const foot = step - (i % 2)
        const age = (angle - foot * pi) / (speed * 4.08)
        if (age > 0.36) continue
        const scatter = Math.sin(i * 9 + foot * 3)
        const back = age * (speed + 0.3 + 0.9 * Math.cos(i)) + 0.05
        const side = (foot % 2 ? 0.115 : -0.115) + age * 0.7 * scatter
        const height = Math.max(0.024, 0.05 + age * (0.72 + 0.38 * scatter - 2.9 * age))
        puff.position.set(p.x - back * x + side * z, height, p.z - back * z - side * x)
        const size = (0.22 + age * 0.66) * strength * (1 - age / 0.36)
        puff.scale.set(size * 1.6, size, 1)
        puff.updateMatrix()
        cloud.setMatrixAt(cloud.count++, puff.matrix)
      }
    }
    cloud.instanceMatrix.needsUpdate = true
  }
}
