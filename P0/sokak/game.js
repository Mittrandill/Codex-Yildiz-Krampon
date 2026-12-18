import * as T from 'three'
import { athlete, football } from '../src/view.js'
import { starter } from '../src/career.ts'
import { clothesline } from './laundry.js'
import { sunlight } from './light.js'
import { createCrowd, advanceCrowd, walkAmong } from './pedestrians.js'
import { wardrobe } from './wardrobe.js'
import { cycleRate } from './walk.js'
import { KeepUps } from '../src/juggle.ts'
import { HZ } from '../src/match.ts'
import { location as neighborhood, ease, courts, palms, inside } from './plan.js'
import { pigeons } from './pigeons.js'
import { upland } from './upland.js'
import { mill } from './quarter.js'
import { drawAtlas } from './atlas.js'
import { architecture } from './architecture.js'
import { terrain } from './terrain.js'
import { scenery } from './scenery.js'
import { center, ground, navigable, level, zone, districts, fountain, quay, terraces } from './route.js'
import { pi, vec, importStreet, workshop, grain, mineral } from './art.js'
import { bluff, cape } from './bluff.js'
import { coast } from './sea.js'
import { garden } from './garden.js'
import { lane } from './lane.js'
import { details } from './details.js'
import { neighboursAtRest } from './locals.js'

const $ = (id) => document.getElementById(id)
const { clamp, lerp } = T.MathUtils
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const bearing = (s) => Math.atan2(center(s + 5.75) - center(s - 3.25), 9)
const keys = new Set()
let look = 0,
  pitch = 0,
  panX = 0,
  panY = 0,
  notice = 0,
  hidden = false
const player = { x: 0, s: 0, yaw: 0, speed: 0, stride: 0 }
let cameraYaw = 0,
  cameraArm = 4.82,
  cameraLift = 0,
  chain = new KeepUps(),
  worldTime = 0
const store = 'yelburnu-sokak-rekor'
let best = 0
try {
  best = Number(localStorage.getItem(store)) || 0
} catch {}
const game = { page: 'square', juggleBest: best, walk: { x: 0, z: 0, yaw: 0 } }
const active = () => chain.active || chain.held
function announce(text, duration = 3.6) {
  notice = duration
  $('info').hidden = !text
  $('info').textContent = text
}
function reset() {
  Object.assign(player, { x: 0, s: 0, yaw: pi - bearing(0), speed: 0, stride: 0 })
  cameraYaw = bearing(0)
  cameraArm = 4.82
  cameraLift = 0
  look = pitch = 0
  keys.clear()
  panX = panY = 0
  chain.cancel()
  game.walk.square = null
  announce('')
}
function turn() {
  look = Math.abs(wrap(look)) > pi * 0.5 ? 0 : pi
  pitch = 0
  announce('')
}
function toggle() {
  hidden = !hidden
  $('hud').hidden = hidden
  $('photo').hidden = !hidden
}
function ball(down) {
  if (down) {
    if (!active()) {
      // Resolve the stationary keep-up in a local one-metre patch of the square.
      // Transform the resulting contacts back to the sloped road when drawing.
      game.walk.square = null
      game.walk.yaw = pi - cameraYaw + 0.72
      player.yaw = game.walk.yaw
      player.speed = 0
      announce('')
    }
    chain.press(game)
  } else chain.release(game)
}
function toggleAtlas() {
  $('atlas').hidden = !$('atlas').hidden
  keys.clear()
  panX = panY = 0
}
function listen() {
  $('distance').onclick = $('atlas').onclick = toggleAtlas
  $('hide').onclick = $('photo').onclick = toggle
  $('turn').onclick = turn
  $('reset').onclick = reset
  for (const b of document.querySelectorAll('button')) b.addEventListener('click', () => b.blur())
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
    if (e.repeat) return
    if (e.code === 'KeyM' || (e.code === 'Escape' && !$('atlas').hidden)) {
      toggleAtlas()
      return
    }
    if (!$('atlas').hidden) return
    keys.add(e.code)
    if (e.code === 'Space') ball(true)
    if (e.code === 'KeyR') reset()
    if (e.code === 'KeyC') turn()
    if (e.code === 'KeyH' || (e.code === 'Escape' && hidden)) toggle()
  })
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code)
    if (e.code === 'Space') ball(false)
  })
  window.addEventListener('blur', () => {
    keys.clear()
    panX = panY = 0
    chain.held = false
  })
  let drag
  const view = $('view')
  view.onpointerdown = (e) => {
    view.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
  }
  view.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    look = wrap(look - (e.clientX - drag.x) * 0.006)
    pitch = clamp(pitch - (e.clientY - drag.y) * 0.004, -0.29, 0.44)
    drag.x = e.clientX
    drag.y = e.clientY
  }
  view.onlostpointercapture = () => {
    drag = null
  }
  view.ondblclick = () => {
    look = 0
    pitch = 0
  }
  const stick = $('stick')
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId)
    stick.onpointermove(e)
  }
  stick.onpointermove = (e) => {
    if (!stick.hasPointerCapture(e.pointerId)) return
    const b = stick.getBoundingClientRect()
    const x = (e.clientX - b.x - b.width / 2) / (0.42 * b.width),
      y = (e.clientY - b.y - b.height / 2) / (0.42 * b.height)
    const len = Math.max(1, Math.hypot(x, y))
    panX = x / len
    panY = -y / len
    stick.firstChild.style.transform = 'translate(' + panX * 80 + '%,' + -panY * 80 + '%)'
  }
  stick.onlostpointercapture = () => {
    panX = panY = 0
    stick.firstChild.style.transform = ''
  }
  $('ball').onpointerdown = (e) => {
    $('ball').setPointerCapture(e.pointerId)
    ball(true)
  }
  $('ball').onlostpointercapture = () => ball(false)
}
function update(dt) {
  const held = (a, b) => Number(keys.has(a) || keys.has(b))
  if (keys.has('KeyQ')) look -= dt * 1.7
  if (keys.has('KeyE')) look += dt * 1.7
  const target = bearing(player.s) * (1 - ease(4, 11, Math.abs(player.x - center(player.s)))) + look
  cameraYaw += wrap(target - cameraYaw) * (1 - Math.exp(-7 * dt))
  const touch = Math.hypot(panX, panY)
  const u = panX + held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft')
  const v = panY + held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown')
  const run = held('ShiftLeft', 'ShiftRight') || touch > 0.89
  const amt = Math.hypot(u, v)
  const before = player.s
  if (amt > 0.08 && !active()) {
    const dist = ((run ? 5.65 : 2.85) * dt) / Math.max(1, amt)
    let dx = (Math.cos(cameraYaw) * u + Math.sin(cameraYaw) * v) * dist
    const ds = (Math.cos(cameraYaw) * v - Math.sin(cameraYaw) * u) * dist
    if (
      ((player.s === quay && ds > 0) || (player.s === 0 && ds < 0)) &&
      !u &&
      Math.abs(Math.sin(look)) < 0.02
    )
      dx = 0
    const p = walkAmong(player, dx, ds, crowd)
    const len = Math.hypot(p.x - player.x, p.s - player.s)
    if (len > 0.0001)
      player.yaw += wrap(Math.atan2(p.x - player.x, player.s - p.s) - player.yaw) * (1 - Math.exp(-21 * dt))
    player.stride += len * cycleRate(len / dt)
    player.speed = lerp(player.speed, len / dt, 1 - Math.exp(-22 * dt))
    Object.assign(player, p)
    if (player.s === 0 && before > 0 && Math.abs(player.x) < 5) announce('Eve döndün.')
    if (player.s === quay && before < quay && player.x >= 0 && player.x < 16)
      announce('İskeleye vardın. Geri dönmek için yukarıdaki oka dokun.')
  } else player.speed *= Math.exp(-19 * dt)
  advanceCrowd(crowd, player, dt)
  if (notice > 0 && (notice -= dt) <= 0) $('info').hidden = true
  const event = chain.step(game)
  if (event === 'record') {
    try {
      localStorage.setItem(store, game.juggleBest)
    } catch {}
  }
}
function hud() {
  const s = player.s
  const district = neighborhood(player.x, s)
  $('place').textContent = district ?? districts[zone(s)]
  const uphill = Math.cos(cameraYaw) < 0
  $('left').textContent = uphill
    ? s < 0.5
      ? 'Ev'
      : 'Ev · ' + Math.ceil(s) + ' m'
    : s >= 99.5
      ? 'İskele'
      : 'İskele · ' + Math.ceil(100 - s) + ' m'
  if (district) $('left').textContent = 'Harita · M'
  drawAtlas($('compass'), player.x, s, cameraYaw)
  if (!$('atlas').hidden) {
    $('here').textContent = $('place').textContent
    drawAtlas($('plan'), player.x, s, cameraYaw, true)
  }
  const show = active() || chain.result > 0
  $('record').hidden = !show
  if (show) {
    $('record').classList.toggle('ok', !!chain.window(game))
    $('record').firstChild.textContent = 'Seri ' + chain.score + '   ·   Rekor ' + game.juggleBest
    $('record').lastChild.style.width = (chain.held ? chain.charge * 100 : 0) + '%'
  }
  $('tips').style.opacity = (s > 7 || district) && worldTime > 7 ? 0 : 1
}

function follow(camera, blockers, dt) {
  const { x, s } = player
  const y = ground(x, s)
  const u = Math.sin(cameraYaw),
    v = Math.cos(cameraYaw)
  let length = active() ? 5.36 : 4.82
  // Shorten the arm before it crosses a facade, a retaining wall or the fountain.
  for (let d = 0.77; d <= length; d += 0.11) {
    const xx = x - u * d,
      ss = s - v * d
    const yy = y + 1.22 + d * 0.32
    if (
      (!navigable(xx, ss, 1.3) && ss < 99 && ss > 0 && xx > -11 && xx < 16) ||
      Math.hypot(xx - 23, ss - 149) < 2.68 ||
      Math.hypot(xx - mill.x, ss - mill.s) < 3.37 ||
      (xx < -122 && (Math.abs(ss - 90.5) > 1.95 || xx < -132)) ||
      courts.some((rect) => inside(xx, ss, rect, 0.05)) ||
      palms.some((tx) => Math.hypot(xx - tx, ss - 95.29) < 1.03) ||
      ground(xx, ss) > yy - 0.47 ||
      terraces.some((spot) => Math.hypot(xx - spot.x, ss - spot.s) < 1.9) ||
      (Math.hypot(xx - fountain.x, ss - fountain.s) < 1.22 && yy < level(49) + 2.62) ||
      blockers.some(({ base, yaw, w, d, top, back = 6 }) => {
        const a = xx - base.x,
          b = -ss - base.z
        return (
          yy < base.y + top &&
          Math.abs(a * Math.cos(yaw) - b * Math.sin(yaw)) < w + 0.24 &&
          a * Math.sin(yaw) + b * Math.cos(yaw) < d + 0.34 &&
          a * Math.sin(yaw) + b * Math.cos(yaw) > -back
        )
      })
    ) {
      length = Math.max(1.25, d - 0.21)
      break
    }
  }
  cameraArm = Math.min(length, lerp(cameraArm, length, 1 - Math.exp(-6 * dt)))
  const close = Math.max(0, 1 - cameraArm / 4.82)
  const aim = active() ? 1.46 : 1.626 - 0.29 * close
  const height = 2.38 + pitch * 2.23 - 0.65 * close + 0.59 * ease(136, 142, s)
  // A neighbour uphill can be taller than the camera. Clear the head as
  // the lens passes over it without hiding the model or changing movement.
  let rise = 0
  for (const p of crowd) {
    const along = (x - p.x) * u + (s - p.s) * v
    const across = Math.abs((x - p.x) * v - (s - p.s) * u)
    if (along <= 0 || along > cameraArm + 1.25 || across > 1.24) continue
    const top = ground(p.x, p.s) - y + 1.91 * p.scale
    const weight = ease(1.24, 0.32, across) * ease(cameraArm + 1.25, cameraArm, along)
    rise = Math.max(
      rise,
      weight * Math.min(1.7, aim + ((top - aim) * cameraArm) / Math.max(1.68, along) - height),
    )
  }
  cameraLift = lerp(cameraLift, rise, 1 - Math.exp(-(rise > cameraLift ? 16 : 5) * dt))
  camera.position.set(x - u * cameraArm, y + height + cameraLift, -s + v * cameraArm)
  camera.lookAt(x, y + aim, -s)
  camera.fov = (camera.aspect < 0.85 ? 65 : 54) + close * 24
  camera.updateProjectionMatrix()
}

function support(model, s, face, x = center(s)) {
  const incline = ground(x, s - 0.5) - ground(x, s + 0.5)
  const lateral = ground(x + 0.5, s) - ground(x - 0.5, s)
  model.groundShadow.quaternion.setFromUnitVectors(
    vec(0, 0, 1),
    vec(incline * face.x - lateral * face.z, 1, -incline * face.z - lateral * face.x).normalize(),
  )
  return incline
}
const crowd = createCrowd()
function people(scene) {
  const locals = crowd.map((person, i) => {
    const { localColor, variant, scale } = person
    const group = new T.Group()
    scene.add(group)
    group.scale.setScalar(scale)
    const model = athlete(group, (i % 5) + 1, {
      ...starter,
      street: true,
      casual: true,
      localColor,
      streetWear: wardrobe(variant, false, i < 18 ? i + 1 : i + 5),
      localPants: ['#674631', '#493a37', '#425871', '#324956', '#443b37', '#76402d'][variant],
      cut: i % 3,
      hair: [1, 0, 0, 0, 2, 1, 3, 0, 1, 1, 0, 0, 1, 2, 0, 1, 0, 1, 1, 0, 2, 0][i],
      skin: [1, 0, 1, 2, 0, 2, 1, 1, 0, 1, 2, 1, 1, 2, 1, 0, 0, 2, 0, 2, 1, 1][i],
      gender: i % 2,
    })
    return (time, camera) => {
      const { x, s, speed, yaw, stride } = person
      const y = ground(x, s)
      group.position.set(x, y, -s)
      group.visible = group.position.distanceToSquared(camera.position) < 36 * 36
      if (!group.visible) return
      const face = { x: Math.sin(yaw), z: Math.cos(yaw) }
      const dx = player.x - x,
        dz = s - player.s
      const forward = dx * face.x + dz * face.z,
        side = dx * face.z - dz * face.x
      const attention = ease(3.35, 1.65, Math.hypot(dx, dz)) * ease(-0.45, 0.7, forward)
      model(
        {
          x: 0,
          z: 0,
          face,
          v: { x: face.x * speed, z: face.z * speed },
          walking: true,
          incline: support(model, s, face, x),
          crossSlope: ground(x + 0.5, s) - ground(x - 0.5, s),
          heightScale: scale,
          walkId: i,
          step: stride,
          guard: 0,
          glance: attention * clamp(Math.atan2(side, Math.max(0.4, forward)), -0.56, 0.56),
          wave: speed > 0.35 ? attention * Math.max(0, Math.sin(time * 1.8 + i * 2.1)) : 0,
        },
        time * 60,
        0,
        null,
      )
    }
  })
  return (t, camera) => locals.forEach((move) => move(t, camera))
}

async function start() {
  const models = await importStreet()
  const renderer = new T.WebGLRenderer({
    canvas: $('view'),
    antialias: true,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(54, 1, 0.064, 810)
  const resize = () => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7, Math.sqrt(2500000 / (innerWidth * innerHeight))))
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  scene.background = new T.Color('#93c4df')
  scene.fog = new T.FogExp2('#b6d4e3', 0.00665)
  const draw = sunlight(renderer, camera)
  const sun = new T.DirectionalLight('#ffdfae', 3.05)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.017
  sun.shadow.bias = -0.00014
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 0.1, far: 110 })
  scene.add(new T.HemisphereLight('#d3e7ff', '#ffb996', 1.43), sun, sun.target)
  const clock = { value: 0 }
  const map = grain(),
    art = workshop(scene, map),
    plants = garden(scene, art, clock)
  const material = mineral(map, true),
    blockers = []
  const water = coast(scene, art, models, material, clock)
  const tiles = terrain(scene, art)
  const laneStep = lane(scene, art, models, material, plants, blockers, map, tiles.paving)
  architecture(scene, art, models, material, plants, tiles, blockers)
  const townStep = scenery(scene, art, plants, tiles)
  details(scene, art)
  clothesline(scene, art, clock)
  bluff(scene, art, plants, models, material)
  cape(art, plants)
  const turnMill = upland(scene, art, plants, models, material, blockers, tiles)
  plants.finish()
  art.finish()
  const group = new T.Group()
  scene.add(group)
  const hero = athlete(group, 0, {
    ...starter,
    street: true,
    pattern: 'classic',
    streetWear: wardrobe(0, true),
  })
  const neighbours = people(scene)
  const rest = neighboursAtRest(scene)
  const birds = pigeons(scene)
  const { ball, leather } = football(group)
  reset()
  listen()
  let before,
    accum = 0
  function frame(ms) {
    const dt = Math.min(0.1, (ms - (before ?? ms)) / 1000)
    before = ms
    if ($('atlas').hidden) accum += dt
    while (accum >= 1 / HZ) {
      update(1 / HZ)
      accum -= 1 / HZ
      worldTime += 1 / HZ
    }
    clock.value = worldTime
    follow(camera, blockers, dt)
    const { x, s, yaw, speed, stride } = player
    const face = { x: Math.sin(yaw), z: Math.cos(yaw) }
    const y = ground(x, s)
    group.position.set(x, y, -s)
    hero(
      {
        x: 0,
        z: 0,
        walking: true,
        face,
        incline: support(hero, s, face, x),
        crossSlope: ground(x + 0.5, s) - ground(x - 0.5, s),
        idle: active() ? 0 : Math.max(0, 1 - speed),
        step: stride,
        guard: 0,
        juggle: chain,
        v: { x: speed * face.x, z: speed * face.z },
      },
      worldTime * 60,
      0,
      null,
    )
    ball.visible = active()
    if (ball.visible) {
      const b = game.walk.square.ball
      ball.position.set(b.x, chain.height + ground(x + b.x, s - b.z) - y, b.z)
      leather.rotation.x = b.spinX
    }
    neighbours(worldTime, camera)
    rest(worldTime, camera, player)
    laneStep(worldTime, camera)
    townStep(worldTime, camera)
    turnMill(worldTime)
    birds(worldTime, player, crowd)
    sun.target.position.set(x, y, -s - 5)
    sun.position.copy(sun.target.position).add(vec(36, 31, -17))
    water(renderer, camera)
    draw(scene)
    hud()
    if ($('cover').style.opacity !== '0') $('cover').style.opacity = '0'
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
start().catch((error) => {
  $('cover').lastElementChild.textContent = 'Kasaba yüklenemedi. ' + error.message
  console.error(error)
})
