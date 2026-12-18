import { tailorShop } from './terzi.js'
import { lokanta, makeSandwich } from './lokanta.js'
import { residents } from './residents.js'
import { harbor } from './harbor.js'
import { aim } from './square.ts'
import { starter } from './career.ts'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { texture, artwork } from './coast.js'
import { outside, room, town, visible } from './life.ts'

const pi = Math.PI
const plaster = '#f6dcad',
  cream = '#ffefca',
  oak = '#8e4e33',
  wood = '#603826',
  blue = '#2a716f',
  sea = '#46958b',
  clay = '#b55432'
const box = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 10, 7)
const matte = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 })
const group = (o) => {
  const g = new T.Group()
  o.add(g)
  return g
}

// Paint each fixed object in local coordinates, then bake one draw per group.
function workshop(root) {
  const batch = []
  let seed = 23
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function put(g, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const part = g.clone().scale(w, h, d).rotateX(rx).rotateZ(rz).rotateY(ry).translate(x, y, z)
    const c = new T.Color(color),
      p = part.attributes.position,
      colors = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      const t = 0.94 + (0.1 * (p.getY(i) - y)) / h
      colors.set([c.r * t, c.g * t, c.b * t], i * 3)
    }
    part.deleteAttribute('uv')
    part.setAttribute('color', new T.BufferAttribute(colors, 3))
    batch.push(part)
  }
  const block = (...args) => put(box, ...args)
  const oval = (...args) => put(sphere, ...args)
  const pot = (col, x, y, z, r, h, r2 = r) => put(new T.CylinderGeometry(r, r2, h, 18), col, x, y, z, 1, 1, 1)
  const ring = (col, x, y, z, r, t) => put(new T.TorusGeometry(r, t, 6, 24), col, x, y, z, 1, 1, 1, pi / 2)
  function plane(map, x, y, z, w, h, floor = false, lit = true, opacity = 1) {
    const material = lit ? T.MeshStandardMaterial : T.MeshBasicMaterial
    const panel = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new material({ map, transparent: opacity < 1, opacity, depthWrite: opacity === 1 }),
    )
    panel.position.set(x, y, z)
    if (floor) panel.rotation.x = -pi / 2
    panel.receiveShadow = lit
    root.add(panel)
    return panel
  }
  function finish(shadows = true) {
    if (!batch.length) return
    const mesh = new T.Mesh(mergeGeometries(batch), matte)
    mesh.castShadow = shadows
    mesh.receiveShadow = true
    root.add(mesh)
    batch.length = 0
  }
  function plant(x, y, z, size = 1) {
    pot(clay, x, y + 0.19 * size, z, 0.26 * size, 0.38 * size, 0.18 * size)
    ring('#e1884b', x, y + 0.38 * size, z, 0.25 * size, 0.034 * size)
    pot(wood, x, y + 0.38 * size, z, 0.24 * size, 0.02 * size)
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4,
        d = 0.12 + random() * 0.14
      oval(
        ['#587344', '#385c40', '#82934e'][i % 3],
        x + d * size * Math.sin(a),
        y + size * (0.74 - d + 0.3 * random()),
        z + d * size * Math.cos(a),
        0.074 * size,
        0.27 * size,
        0.04 * size,
        d * 4,
        a,
      )
      if (i % 3 === 0)
        oval(
          i % 2 ? '#ea5350' : '#ed9e49',
          x + d * size * Math.sin(a),
          y + 0.82 * size,
          z + d * size * Math.cos(a),
          0.081 * size,
          0.072 * size,
          0.09 * size,
        )
    }
  }
  function door(x, z) {
    block(wood, x, 1.17, z, 1.53, 2.34, 0.19)
    block('#163f42', x, 1.12, z + 0.1, 1.28, 2.24, 0.07)
    for (let i = 0; i < 6; i++)
      block(i % 3 ? blue : '#2d6963', x - 0.525 + 0.21 * i, 1.1, z + 0.14, 0.202, 2.2, 0.04)
    for (const y of [0.22, 1, 2.02]) block(sea, x, y, z + 0.19, 1.25, 0.114, 0.072)
    block('#d1955c', x, 2.39, z, 1.7, 0.12, 0.3)
    block(plaster, x, 0.042, z + 0.16, 1.53, 0.084, 0.42)
    oval('#fab246', x + 0.45, 1.16, z + 0.24, 0.065, 0.067, 0.059)
  }
  return { block, oval, ring, pot, plane, finish, plant, door, random }
}

function boards(rand) {
  return texture(1536, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#673821'
    ctx.fillRect(0, 0, w, h)
    const step = 44
    for (let y = 0; y < h; y += step) {
      for (let x = -Math.floor(rand() * 210); x < w;) {
        const length = 218 + rand() * 283
        ctx.fillStyle = 'hsl(' + (22 + rand() * 7) + ' 48% ' + (42 + rand() * 12) + '%)'
        ctx.beginPath()
        ctx.roundRect(x + 1, y + 1, length - 2, step - 2, 1)
        ctx.fill()
        ctx.fillStyle = '#fff9cd45'
        ctx.fillRect(x + 4, y + 1, length - 9, 2)
        ctx.fillStyle = '#5e291939'
        ctx.fillRect(x + 5, y + step - 3, length - 8, 2)
        for (let i = 0; i < 86; i++) {
          ctx.fillStyle = i % 2 ? '#3c190c17' : '#fff4ba18'
          ctx.fillRect(x + rand() * length * 0.76, y + 2 + rand() * (step - 4), rand() * length * 0.24, 1)
        }
        x += length
      }
    }
  })
}
function kilim() {
  return texture(896, 480, (c, w, h) => {
    const colors = ['#b04932', '#e4aa67', '#254d52', '#edcf9c', '#833c30']
    for (const [i, t] of [0, 6, 13, 35, 41, 48, 62, 66].entries()) {
      c.fillStyle = colors[[2, 1, 4, 3, 2, 0, 3, 0][i]]
      c.fillRect(t, t, w - t * 2, h - t * 2)
    }
    function diamond(x, y, r, k) {
      c.fillStyle = colors[k % 5]
      c.beginPath()
      for (let a = 0; a < 4; a++) c.lineTo(x + Math.sin((a * pi) / 2) * r, y + Math.cos((a * pi) / 2) * r)
      c.fill()
    }
    for (let i = 24; i < w; i += 24) for (const y of [24, h - 24]) diamond(i, y, 9, i % 48 ? 3 : 1)
    for (let i = 48; i < h - 24; i += 24) for (const x of [24, w - 24]) diamond(x, i, 9, 1)
    for (let x = 96; x < w - 64; x += 64) for (let y = 96; y < h - 64; y += 48) diamond(x, y, 8, 1)
    for (const x of [200, 448, 696]) {
      for (let i = 0; i < 7; i++)
        diamond(x, 240, [129, 120, 110, 86, 72, 48, 28][i], [3, 4, 2, 1, 0, 4, 3][i])
      for (let j = 0; j < 8; j++)
        diamond(x + Math.sin((j * pi) / 4) * 64, 240 + Math.cos((j * pi) / 4) * 64, 11, 3)
    }
    for (let i = 0; i < h; i += 3) {
      c.fillStyle = i % 2 ? '#2d150b2b' : '#ffdb9026'
      c.fillRect(0, i, w, 1)
    }
  })
}

function interior(root) {
  const { block, oval, ring, pot, plant, plane, door, finish, random } = workshop(root)
  const at = (id) => room.find((p) => p.id === id)
  plane(boards(random), 0, 0, 0, 11.68, 7, true)
  block('#542c20', 0, -0.3, 0, 12, 0.57, 7.25)
  block(plaster, 0, 1.65, -3.55, 12, 3.3, 0.28)
  block(oak, 0, 0.15, -3.36, 11.8, 0.28, 0.09)
  block(wood, 0, 3.31, -3.5, 12.2, 0.16, 0.42)
  for (const s of [-1, 1]) {
    block(plaster, 5.9 * s, 0.47, 0, 0.24, 0.94, 7.1)
    block(oak, 5.9 * s, 0.98, 0, 0.29, 0.11, 7.12)
    block(wood, 5.77 * s, 1.69, -3.3, 0.16, 3.34, 0.24)
  }
  door(0, -3.41)
  const view = artwork('bay'),
    windows = []
  for (const x of [-4.34, 2.28]) {
    block(wood, x, 1.97, -3.37, 1.89, 1.79, 0.11)
    windows.push(plane(view, x, 1.98, -3.3, 1.69, 1.56, false, false))
    block(cream, x, 1.98, -3.25, 0.059, 1.55, 0.07)
    block(cream, x, 2.26, -3.25, 1.72, 0.044, 0.08)
    block(oak, x, 1.1, -3.26, 2.04, 0.11, 0.38)
    block(wood, x, 2.96, -3.15, 2.38, 0.049, 0.062)
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const k = i * 0.045
        oval(
          i % 2 ? '#f7c98b' : '#ffe6b7',
          x + s * (0.81 + k),
          2.05,
          -3.13 + 0.02 * (i % 2),
          0.068,
          0.93,
          0.054,
          0,
          0,
          s * 0.052,
        )
      }
  }
  finish(false)
  // Loom-woven rug, striped coverlet and a framed mirror.
  plane(kilim(), -1.77, 0.014, 1.09, 4.52, 2.48, true)
  for (const s of [-1, 1])
    for (let i = 0; i < 49; i++)
      block(cream, -1.77 + 2.3 * s, 0.014, -0.12 + i * 0.05, 0.08 + random() * 0.05, 0.01, 0.016)
  // Light cast through the two sash windows, including leafy shadows.
  const daylight = texture(1024, 640, (ctx, w, h) => {
    ctx.save()
    ctx.setTransform(1, 0.02, 0.61, 1, 0, -50)
    ctx.filter = 'blur(5px)'
    for (const x of [64, 623]) {
      const radial = ctx.createRadialGradient(x + 102, 333, 0, x + 102, 333, 246)
      radial.addColorStop(0, '#ffdb96ac')
      radial.addColorStop(1, '#ffd89000')
      ctx.fillStyle = radial
      ctx.fillRect(x - 180, 91, 580, 517)
      ctx.fillStyle = '#ffdf9b95'
      for (const u of [0, 82]) {
        ctx.fillRect(x + u, 219, 75, 106)
        ctx.fillRect(x + u, 335, 75, 51)
      }
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = '#402d34a1'
      for (let i = 0; i < 85; i++) {
        ctx.beginPath()
        ctx.ellipse(
          x + random() * 175,
          197 + random() * 216,
          3 + random() * 17,
          3 + random() * 8,
          random() * pi,
          0,
          2 * pi,
        )
        ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'
    }
    ctx.restore()
  })
  const lightPool = plane(daylight, 0, 0.026, 0, 11.62, 6.95, true, false, 0.76)
  lightPool.material.blending = T.AdditiveBlending
  const ambientShade = texture(512, 512, (c, w, h) => {
    const grad = c.createRadialGradient(256, 256, 0, 256, 256, 256)
    grad.addColorStop(0, '#36120db5')
    grad.addColorStop(0.58, '#36120d72')
    grad.addColorStop(1, '#36120d00')
    c.fillStyle = grad
    c.fillRect(0, 0, w, h)
  })
  for (const p of room) {
    if (!p.w || p.id === 'door') continue
    plane(ambientShade, p.x, 0.019, p.z, p.w * 1.65, p.d * 1.66, true, false, 0.8)
  }
  const bed = at('bed')
  block(oak, bed.x, 0.32, bed.z, bed.w, 0.38, bed.d)
  block(wood, bed.x, 0.69, -3.06, 1.91, 0.98, 0.16)
  for (let i = 0; i < 6; i++) block(oak, bed.x - 0.75 + i * 0.3, 0.77, -2.962, 0.27, 0.66, 0.07)
  block(cream, bed.x, 0.576, bed.z, 1.78, 0.29, 2.49)
  for (const s of [-1, 1]) oval(cream, bed.x + s * 0.415, 0.79, -2.65, 0.45, 0.166, 0.32, -0.08, s * 0.07)
  block('#24595e', bed.x, 0.758, -1.454, 1.812, 0.146, 1.77)
  for (let i = 0; i < 9; i++)
    for (const j of [-1, 0, 1]) {
      const z = -0.7 - i * 0.193 + j * 0.039
      block(j ? '#60a09a' : cream, bed.x, 0.832, z, 1.83, 0.014, j ? 0.016 : 0.045)
    }
  block('#db8449', bed.x, 0.836, -2.237, 1.84, 0.076, 0.19)
  const mx = at('mirror').x
  block(oak, mx, 0.516, -3.11, 1.33, 1, 0.57)
  for (let i = 0; i < 3; i++) {
    block('#b77041', mx, 0.23 + i * 0.309, -2.811, 1.23, 0.26, 0.06)
    for (const s of [-1, 1]) oval('#eabd6d', mx + s * 0.31, 0.23 + i * 0.309, -2.75, 0.047, 0.04, 0.037)
  }
  oval(wood, mx, 1.81, -3.32, 0.588, 0.742, 0.083)
  oval('#b2d1c7', mx, 1.81, -3.29, 0.539, 0.695, 0.095)
  oval('#ecf1d7', mx - 0.15, 1.95, -3.19, 0.045, 0.39, 0.017, 0, 0, -0.62)
  plant(mx - 0.43, 1.03, -3.07, 0.51)
  // A small bedside lamp and a pile of dog-eared paperbacks.
  for (let i = 0; i < 3; i++)
    block(
      [clay, sea, cream][i],
      -1.73 + i * 0.018,
      1.046 + i * 0.05,
      -3.02,
      0.338,
      0.05,
      0.215,
      0,
      (i - 1) * 0.162,
    )
  pot('#b27735', -1.66, 1.342, -3.068, 0.03, 0.334)
  pot('#ffcf81', -1.66, 1.572, -3.068, 0.132, 0.226, 0.223)
  const lamp = new T.PointLight('#ffaf59', 0, 5.5)
  lamp.position.set(-1.65, 1.558, -2.729)
  root.add(lamp)
  const counterLight = new T.PointLight('#ffbb70', 0, 4.7)
  counterLight.position.set(3.78, 2.08, -2.33)
  root.add(counterLight)
  plant(-5.3, 0, 2.6, 1.49)
  plant(5.32, 0, 2.63, 1.64)
  // Tiled kitchen, enamel range and brass tap.
  block('#1f5152', 3.45, 0.46, -2.99, 4.55, 0.91, 0.8)
  for (let i = 0; i < 7; i++) {
    const x = 1.52 + i * 0.64
    block(blue, x, 0.483, -2.575, 0.61, 0.797, 0.066)
    block(sea, x, 0.474, -2.53, 0.508, 0.69, 0.031)
    oval('#e2ac68', x + 0.16, 0.72, -2.48, 0.039, 0.039, 0.04)
  }
  block('#e2bc8d', 3.46, 0.954, -2.96, 4.6, 0.096, 0.915)
  const sink = at('sink').x
  block('#517071', sink, 1.016, -2.873, 1.04, 0.046, 0.54)
  block('#abc9bd', sink, 1.046, -2.873, 0.862, 0.024, 0.414)
  pot('#d09a54', sink, 1.234, -3.17, 0.036, 0.432)
  block('#ffc782', sink, 1.455, -3.068, 0.076, 0.077, 0.27)
  pot('#c7a15f', sink, 1.399, -2.948, 0.04, 0.116)
  const stove = at('oven').x
  block('#39363b', stove, 0.53, -2.51, 1.18, 0.846, 0.122)
  block('#17232a', stove, 0.44, -2.43, 1, 0.526, 0.064)
  block('#b6aca0', stove, 0.704, -2.374, 0.88, 0.052, 0.074)
  for (let i = 0; i < 4; i++) oval('#d5b383', stove - 0.38 + i * 0.256, 0.845, -2.419, 0.05, 0.052, 0.044)
  for (const s of [-1, 1]) ring('#30333b', stove + s * 0.247, 1.026, -2.951, 0.187, 0.036)
  pot(clay, stove - 0.25, 1.17, -2.95, 0.196, 0.238, 0.168)
  oval('#72312a', stove - 0.25, 1.302, -2.95, 0.21, 0.05, 0.21)
  pot(wood, stove - 0.25, 1.365, -2.95, 0.049, 0.067)
  for (const y of [1.63, 2.38]) {
    block(oak, 4.48, y, -3.21, 1.89, 0.088, 0.396)
    for (let i = 0; i < 6; i++) {
      const x = 3.722 + i * 0.302,
        h = 0.169 + 0.222 * random()
      pot([cream, clay, sea][i % 3], x, y + 0.05 + h / 2, -3.19, 0.105, h, 0.113)
      pot(wood, x, y + 0.075 + h, -3.19, 0.104, 0.064)
    }
  }
  plant(5.42, 1, -2.95, 0.67)
  const table = at('table'),
    tx = table.x,
    tz = table.z
  for (const i of [-1, 1])
    for (const j of [-1, 1]) block(wood, tx + i * 0.895, 0.4, tz + j * 0.576, 0.108, 0.8, 0.108)
  block(oak, tx, 0.755, tz, table.w, 0.133, table.d)
  for (const p of room.filter((t) => t.id === 'chair')) {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        block(wood, p.x + 0.226 * a, 0.218, p.z + 0.216 * b, 0.064, 0.44, 0.064)
      }
    block(oak, p.x, 0.451, p.z, 0.588, 0.079, 0.564)
    block('#dbab6a', p.x, 0.501, p.z, 0.495, 0.026, 0.492)
    const edge = p.x + (p.x < tx ? -0.268 : 0.268)
    for (const b of [-1, 1]) block(wood, edge, 0.733, p.z + 0.241 * b, 0.063, 0.555, 0.065)
    for (const y of [0.76, 0.96]) block(oak, edge, y, p.z, 0.064, 0.094, 0.536)
  }
  const cloth = texture(512, 384, (c, w, h) => {
    c.fillStyle = cream
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#c7472d88'
    for (let i = 0; i < w; i += 36) {
      c.fillRect(i, 0, 18, h)
      c.fillRect(0, i, w, 18)
    }
  })
  plane(cloth, tx, 0.827, tz, 2.158, 1.488, true)
  plane(cloth, tx, 0.718, tz + 0.746, 2.158, 0.222)
  plant(tx + 0.738, 0.83, tz - 0.408, 0.526)
  finish()
  const food = group(root)
  const meal = workshop(food)
  for (const x of [tx - 0.49, tx + 0.361]) {
    meal.pot(cream, x, 0.857, tz + 0.18, 0.281, 0.043, 0.22)
    meal.ring(blue, x, 0.881, tz + 0.18, 0.244, 0.01)
    meal.oval('#ffffea', x, 0.899, tz + 0.18, 0.181, 0.028, 0.143)
    meal.oval('#ffa327', x, 0.928, tz + 0.18, 0.069, 0.041, 0.066)
    meal.pot('#922b13', x - 0.217, 0.95, tz - 0.197, 0.065, 0.192, 0.054)
    meal.ring('#f5dd95', x - 0.217, 1.05, tz - 0.197, 0.071, 0.009)
  }
  meal.pot(cream, tx - 0.067, 0.865, tz - 0.397, 0.315, 0.052)
  for (let i = 0; i < 3; i++)
    meal.ring('#b65519', tx - 0.118 + i * 0.057, 0.927 + i * 0.045, tz - 0.378, 0.153, 0.048)
  meal.finish()
  return {
    food,
    lighting(dusk) {
      lamp.intensity = dusk ? 2.22 : 0
      counterLight.intensity = dusk ? 2.01 : 0
      for (const pane of windows) pane.material.color.set(dusk ? '#645898' : '#ffffff')
      lightPool.visible = !dusk
    },
  }
}

export function createVillage(renderer, athlete, football) {
  const world = new T.Scene(),
    promenade = new T.PerspectiveCamera(20, 1, 0.2, 95),
    roomCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0.2, 90)
  const sun = new T.DirectionalLight('#ffdb9f', 2.38)
  const sky = new T.HemisphereLight('#fff3e5', '#e2a58a', 1.59)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  Object.assign(sun.shadow.camera, { left: -13, right: 13, bottom: -12, top: 12, near: 0.1, far: 52 })
  sun.shadow.normalBias = 0.018
  sun.shadow.bias = -0.0003
  world.add(sky, sun, sun.target)
  const diner = group(world),
    shop = group(world)
  let dining,
    tailor,
    trying = false
  const customer = group(world)
  const bowl = group(diner)
  const dish = workshop(bowl)
  dish.pot(cream, 0, 0.058, 0, 0.166, 0.133, 0.097)
  dish.ring(blue, 0, 0.124, 0, 0.162, 0.012)
  dish.pot('#ef972d', 0, 0.128, 0, 0.149, 0.008)
  for (let i = 0; i < 9; i++)
    dish.oval(
      i % 2 ? '#678337' : cream,
      0.088 * Math.sin(i * 2.4),
      0.133,
      0.09 * Math.cos(i * 2.4),
      0.014,
      0.008,
      0.012,
    )
  dish.finish()
  const mine = makeSandwich(world, workshop),
    hers = makeSandwich(world, workshop)
  const inside = group(world),
    street = group(world)
  const { food, lighting } = interior(inside)
  const { ball } = football(inside)
  const streetBall = football(street)
  const arrow = group(street)
  const chalk = new T.MeshBasicMaterial({ color: '#fff4ba', transparent: true, opacity: 0.92 })
  for (let i = 0; i < 6; i++) {
    const marker = new T.Mesh(
      i < 4 ? new T.PlaneGeometry(0.048, 0.14) : new T.PlaneGeometry(0.064, 0.26),
      chalk,
    )
    marker.position.set(i < 4 ? 0 : i === 4 ? 0.071 : -0.071, 0.038, i < 4 ? 0.25 + i * 0.252 : 1.29)
    marker.rotation.x = -pi / 2
    if (i >= 4) marker.rotation.z = i === 4 ? -0.64 : 0.64
    arrow.add(marker)
  }
  const bite = new T.Mesh(
    new T.TorusGeometry(0.071, 0.026, 8, 20),
    new T.MeshStandardMaterial({ color: '#d88739' }),
  )
  const glass = new T.Mesh(
    new T.CylinderGeometry(0.046, 0.036, 0.122, 12),
    new T.MeshStandardMaterial({ color: '#8ecbd2' }),
  )
  world.add(bite, glass)
  const start = room.find((p) => p.id === 'ball')
  const asyaPos = town.find((p) => p.id === 'asya')
  const point = new T.Vector3()
  const market = town.find((p) => p.id === 'market')
  const stall = town.find((p) => p.id === 'sell')
  const vendor = group(street),
    skipper = group(street)
  let village, locals, asya, deniz, grocer, player, profile
  return ({ life, time }) => {
    const { c, speed, step, gesture, progress } = life
    const eating = c.page === 'diner',
      tailoring = c.page === 'tailor',
      fitting = life.fitting
    const open = outside(c),
      w = c.walk
    const camera = open ? promenade : roomCamera
    if (life.overview) return
    if (open && !village) {
      village = harbor(street, workshop)
      locals = residents(street, athlete)
      const local = { ...starter, street: true, casual: true }
      asya = athlete(street, 1, {
        ...local,
        casual: false,
        shirt: 'ASYA',
        number: 8,
        cut: 1,
        hair: 1,
        band: 2,
      })
      deniz = athlete(skipper, 4, { ...local, role: 'skipper', gender: 1, face: 1, brows: 1 })
      grocer = athlete(vendor, 3, { ...local, role: 'vendor', hair: 0, eyes: 1, skin: 1 })
    }
    const outfit = fitting?.profile ?? c.profile
    if (profile !== outfit || trying !== !!fitting) {
      player?.dispose()
      profile = outfit
      trying = !!fitting
      player = athlete(customer, 0, fitting ? profile : { ...profile, casual: true, street: true })
    }
    if (eating && !dining) dining = lokanta(diner, workshop, athlete)
    diner.visible = eating
    if (tailoring && !tailor) tailor = tailorShop(shop, workshop, athlete, boards, kilim)
    shop.visible = tailoring
    inside.visible = !open && !eating && !tailoring
    mine.visible = hers.visible = false
    street.visible = open
    world.background = new T.Color(open ? '#387a77' : '#392627')
    const dusk = w.night
    sky.color.set(dusk ? '#f4b894' : '#fff7e6')
    sky.groundColor.set(dusk ? '#c8876a' : open ? '#f3ccb2' : '#e2b590')
    sky.intensity = dusk ? 1.04 : 1.68
    sun.color.set(dusk ? '#ffaa6a' : '#ffdfab')
    sun.position.set(
      dusk ? 6 : -9 + (16 * (c.minute - 480)) / 570,
      open ? 12 : 14,
      open ? 9 : eating || tailoring ? 6 : -9,
    )
    sun.target.position.set(open ? w.x : 0, 0, open ? w.z : 0)
    sun.position.add(sun.target.position)
    sun.intensity = dusk ? 1.57 : 2.32
    customer.position.y = fitting ? 0.235 : 0
    if (tailoring) tailor(life, time)
    if (fitting) {
      // Move in to the actual curtained platform, keeping the player's
      // saved walking position and casual outfit untouched during a fitting.
      const aspect = innerWidth / innerHeight,
        height = Math.max(innerHeight < 510 ? 2.63 : 2.42, 1.1 / aspect)
      const width = height * aspect,
        angle = fitting.angle
      camera.position.set(0, 2.64, 12)
      camera.lookAt(0, 1.056, -2.148)
      Object.assign(camera, { left: -width / 2, right: width / 2, top: height / 2, bottom: -height / 2 })
      camera.updateProjectionMatrix()
      sun.position.set(-5, 6, 10)
      sky.intensity = 1.95
      player(
        {
          x: 0,
          z: -2.068,
          face: { x: Math.sin(angle), z: Math.cos(angle) },
          v: { x: 0, z: 0 },
          step: 0,
          guard: 0,
          portrait: true,
        },
        time * 60,
        0,
        null,
      )
      renderer.setViewport(0, 0, innerWidth, innerHeight)
      renderer.render(world, camera)
      return
    }
    if (open) {
      village.update(w, time, life.overview, life.bench, life.chain.height)
      locals(w, c.minute + (life.minutePart ?? 0), time, life.answer)
      const b = w.square.ball
      streetBall.ball.visible = !!b
      arrow.visible =
        b?.state === 'feet' && !life.gesture && !life.chain.active && !life.chain.held && !life.overview
      if (b) {
        streetBall.ball.position.set(b.x, life.chain.height, b.z)
        streetBall.leather.rotation.set(b.spinX, 0, b.spinZ)
        const dir = aim(w, b)
        arrow.position.set(b.x, 0, b.z)
        arrow.rotation.y = Math.atan2(dir.x, dir.z)
      }
      vendor.visible = c.minute < 960
      skipper.visible = c.minute < 1020
      function tend(model, x, z, direction) {
        const dx = w.x - x,
          dz = w.z - z
        const attention = T.MathUtils.clamp(3.75 - Math.hypot(dx, dz), 0, 1)
        const yaw = T.MathUtils.clamp(Math.atan2(dx * direction, dz * direction), -1.11, 1.11)
        const facing = 0.47 * yaw * attention + 0.086 * Math.sin(time * 1.2 + x)
        model(
          {
            x,
            z,
            face: { x: direction * Math.sin(facing), z: direction * Math.cos(facing) },
            tending: true,
            attention,
            look: 0.53 * yaw * attention,
            v: { x: 0, z: 0 },
            step: 0,
            guard: 0,
          },
          time * 60,
          0,
          null,
        )
      }
      if (vendor.visible) tend(grocer, market.x + 0.187, market.z + 0.137, 1)
      if (skipper.visible) tend(deniz, stall.x, stall.z + 0.286, -1)
      const focus = b?.state === 'kicked' ? b : w
      const a = Math.atan2(focus.x - asyaPos.x, focus.z - asyaPos.z)
      const second = asya(
        {
          walking: gesture === 'share',
          gesture: gesture === 'share' ? 'share' : null,
          progress,
          x: asyaPos.x,
          z: asyaPos.z,
          face: { x: Math.sin(a), z: Math.cos(a) },
          portrait: !life.reply && b?.state !== 'asya',
          streetKick: life.reply / 0.27,
          v: { x: 0, z: 0 },
          step: 0,
          guard: 0,
        },
        time * 60,
        b?.state === 'asya' ? time * 60 + 111 - b.ticks * 2 : 0,
        null,
      )
      if (second && gesture === 'share') {
        hers.visible = progress > 0.15 && progress < 0.72
        hers.position.copy(second)
        hers.rotation.y = a
      }
    } else if (eating) {
      dining(life, time)
    } else if (!tailoring) {
      lighting(dusk)
      food.visible = visible(c, 'table') || (gesture === 'table' && progress < 0.53)
      ball.visible = visible(c, 'ball') || gesture === 'ball'
      const t = gesture === 'ball' ? Math.max(0, (progress - 0.32) / 0.68) : 0
      ball.position.set(
        start.x + 1.4 * t * Math.sin(w.yaw),
        0.178 + 0.29 * Math.sin(pi * t),
        start.z + 1.4 * t * Math.cos(w.yaw),
      )
      ball.rotation.x = t * 7
    }
    const rest = life.seat ?? life.bench
    const sit = rest ? Math.min(1, life.progress * 6, (1 - life.progress) * 6) : 0
    const face = life.seat
      ? { x: Math.sign(rest.x), z: 0 }
      : rest
        ? { x: 0, z: 1 }
        : { x: Math.sin(w.yaw), z: Math.cos(w.yaw) }
    const grip = player(
      {
        x: rest ? T.MathUtils.lerp(w.x, rest.x, sit) : w.x,
        z: rest ? T.MathUtils.lerp(w.z, rest.z + (life.seat ? 0 : 0.095), sit) : w.z,
        sit,
        streetKick: life.kick / 0.26,
        juggle: life.chain,
        face,
        v: { x: speed * face.x, z: speed * face.z },
        walking: true,
        touchDistance: Math.hypot(start.x - w.x, start.z - w.z),
        step,
        guard: 0,
        gesture: life.bench ? null : gesture,
        progress,
      },
      time * 60,
      0,
      null,
    )
    bite.visible = gesture === 'table' && progress > 0.07 && progress < 0.56
    glass.visible = gesture === 'water' && progress > 0.07 && progress < 0.94
    bowl.visible = !!life.seat && gesture === 'soup' && progress > 0.1 && progress < 0.9
    if (grip && gesture === 'soup') {
      const lift = Math.max(0, Math.min(1, (progress - 0.2) * 9, (0.8 - progress) * 9))
      bowl.position.set(rest.x + face.x * 0.818, 0.87, rest.z).lerp(grip, lift)
    } else if (grip && gesture === 'share') {
      mine.visible = progress > 0.1 && progress < 0.72
      mine.position.copy(grip)
      mine.rotation.y = w.yaw
    } else if (grip) {
      const item = gesture === 'water' ? glass : bite
      item.position.copy(grip)
      item.rotation.set(-0.8 * Math.sin(progress * pi), w.yaw, 0)
    }
    const aspect = innerWidth / innerHeight
    if (open) village.camera(camera, w, life.focus)
    else if (eating || tailoring) {
      const height = Math.min(9.1, Math.max(7.31, 12.7 / aspect))
      const width = height * aspect
      const bound = Math.max(0, 5.93 - width * 0.49)
      const cx = T.MathUtils.clamp(w.x, -bound, bound)
      camera.position.set(cx, 13.6, 18)
      camera.lookAt(cx, 0.94, -0.17)
      Object.assign(camera, { left: -width / 2, right: width / 2, top: height / 2, bottom: -height / 2 })
    } else {
      const height = Math.min(9.02, Math.max(7.85, 13.2 / aspect))
      const width = height * aspect
      const bound = Math.max(0, 5.85 - width * 0.486)
      const cx = T.MathUtils.clamp(w.x, -bound, bound)
      const cz = 0.055 * w.z - 0.165
      camera.position.set(cx, 17.5, cz + 18)
      camera.lookAt(cx, 0.83, cz)
      Object.assign(camera, { left: -width / 2, right: width / 2, top: height / 2, bottom: -height / 2 })
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const orb = open && w.square.ball
    life.beacon.hidden = true
    if (orb && orb.state !== 'feet') {
      point.set(orb.x, 0.21, orb.z).project(camera)
      const factor = Math.max(Math.abs(point.x) / 0.87, Math.abs(point.y) / 0.76)
      if (factor > 1) {
        life.beacon.hidden = false
        life.beacon.style.left = 50 * (1 + point.x / factor) + '%'
        life.beacon.style.top = 50 * (1 - point.y / factor) + '%'
        life.beacon.style.transform =
          'translate(-50%,-50%) rotate(' + Math.atan2(point.x * aspect, point.y) + 'rad)'
      }
    }
    for (const { prop, el } of life.pins) {
      if (el.hidden) continue
      point.set(prop.x, prop.y + 0.11 + Math.sin(3 * time + prop.x) * 0.038, prop.z).project(camera)
      el.style.left = 50 * (1 + point.x) + '%'
      el.style.top = 50 * (1 - point.y) + '%'
    }
    renderer.setViewport(0, 0, innerWidth, innerHeight)
    renderer.render(world, camera)
  }
}
