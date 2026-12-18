import { gait } from './life.ts'
import { createVillage } from './village.js'
import * as T from 'three'
import { texture, coast, runningDust } from './coast.js'
import { groundStrike, pose } from './poses.js'
import { clamp, dist, FOLLOW_TICKS, GOAL, tricks, v } from './match.ts'
import { uniform } from './kit.js'
import { shirtPrint } from './career.ts'
import { createScenes } from './scenes.js'
export const ballRadius = 0.169,
  ballLift = 0.052
const pi = Math.PI
const joint = (o, x = 0, y = 0, z = 0) => {
  const g = new T.Group()
  g.position.set(x, y, z)
  o.add(g)
  return g
}
function shadow(o, size) {
  const disk = new T.Mesh(
    new T.PlaneGeometry(size, size),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      map: texture(64, 64, (c) => {
        const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
        g.addColorStop(0, '#602c19b0')
        g.addColorStop(1, '#62331a00')
        c.fillStyle = g
        c.fillRect(0, 0, 64, 64)
      }),
    }),
  )
  disk.rotation.x = -pi / 2
  disk.position.y = 0.018
  o.add(disk)
  return disk
}
export function createAthlete(scene, id, profile = null) {
  const obj = joint(scene)
  const { body, head, arms, legs, blink } = uniform(obj, id, profile)
  function update(p, tick, cue, ball) {
    blink(tick)
    head.rotation.y = p.look ?? 0
    obj.position.x = p.x
    obj.position.z = p.z
    const point = !p.motion && p.follow > tick ? p.foot?.contact : null
    const elapsed = tick - (p.follow - FOLLOW_TICKS)
    const facing = point?.face ?? p.face
    obj.rotation.y = Math.atan2(p.face.x, p.face.z)
    if (point && elapsed < 6) {
      const delta = Math.atan2(facing.x, facing.z) - obj.rotation.y
      obj.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - elapsed / 6)
    }
    const speed = p.v ? Math.hypot(p.v.x, p.v.z) : 3
    const moving = Math.min(1, speed / 3),
      swing = Math.sin(p.step) * moving
    body.position.x = body.position.z = 0
    body.position.y = 0.77 + Math.abs(swing) * 0.046 + 0.007 * Math.sin(tick * 0.065 + id)
    body.rotation.x = 0.05 + speed * 0.022
    body.rotation.y = 0.09 * swing
    body.rotation.z = 0
    head.rotation.z = 0
    head.rotation.x = (profile?.street ? -0.157 : -0.03) - speed * 0.013
    const legSide = (offset) => (offset < 0 || (profile?.foot && Math.abs(offset) < 0.001) ? -1 : 1)
    const sign = p.foot ? legSide(p.foot.x * facing.z - p.foot.z * facing.x) : 1
    const wind = p.kick?.kind === 'shoot' ? (tick - p.kick.start) / (p.kick.at - p.kick.start) : 0
    const swingThrough =
      p.action === 'shoot' && p.follow > tick ? Math.sin((pi * (p.follow - tick)) / FOLLOW_TICKS) : 0
    const drive = Math.sin(pi * wind)
    const guard = p.motion || p.kick ? 0 : p.guard
    body.position.y -= 0.055 * guard
    body.rotation.x += 0.15 * guard
    head.rotation.x -= 0.14 * guard
    body.rotation.x += 0.17 * swingThrough - 0.11 * drive
    const cushion = p.action === 'cushion' && p.follow > tick ? (p.follow - tick) / 15 : 0
    body.rotation.x -= 0.24 * cushion
    head.rotation.x += 0.2 * cushion
    const preparing = p.kick && !p.motion
    const kickingSide = preparing ? legSide((ball.x - p.x) * p.face.z - (ball.z - p.z) * p.face.x) : 1
    body.rotation.y += 0.23 * kickingSide * drive - 0.26 * sign * swingThrough
    for (let j = 0; j < 2; j++) {
      const s = j ? 1 : -1,
        { thigh, calf, foot } = legs[j],
        { arm, fore } = arms[j]
      thigh.rotation.set(s * swing * 0.71 - 0.13, 0, 0)
      calf.rotation.set(0.22 + Math.max(0, s * Math.cos(p.step)) * moving * 0.8, 0, 0)
      thigh.rotation.x -= 0.23 * guard
      thigh.rotation.z += s * 0.17 * guard
      calf.rotation.x += 0.45 * guard
      thigh.scale.y = calf.scale.y = 1
      foot.rotation.x = -0.09 - 0.22 * guard
      foot.position.set(0, -0.325, 0)
      if (preparing && s === kickingSide)
        thigh.rotation.x += 0.58 * Math.sin((pi * (tick - p.kick.start)) / (p.kick.at - p.kick.start))
      if (s === kickingSide) calf.rotation.x += 0.82 * drive
      if (p.follow > tick && !p.motion && !cushion && sign === s) {
        const k = (p.follow - tick) / (p.action === 'touch' ? 6 : FOLLOW_TICKS)
        // Solve a bent knee in hip space. The boot stays parented to the shin.
        const contact = new T.Vector3(
          p.foot.x * facing.z - p.foot.z * facing.x,
          0.17,
          p.foot.x * facing.x + p.foot.z * facing.z,
        )
        contact.z -= Math.sign(contact.z) * Math.min(0.19, Math.abs(contact.z))
        const desired = body.worldToLocal(obj.localToWorld(contact)).sub(thigh.position)
        const reach = clamp(desired.length(), 0.16, 0.659)
        const hipPitch = -Math.atan2(desired.z, -desired.y) - Math.acos(reach / 0.66)
        const angle = Math.acos(reach / 0.66) * 2
        thigh.rotation.x += (hipPitch - thigh.rotation.x) * k - 0.25 * Math.sin(k * pi)
        thigh.rotation.z = Math.atan2(desired.x, Math.hypot(desired.y, desired.z)) * k
        calf.rotation.x += (angle - calf.rotation.x) * k
        foot.rotation.x = (-thigh.rotation.x - calf.rotation.x) * k
        thigh.rotation.x -= 0.76 * swingThrough
      }
      const tap = id === 1 && cue > tick && cue - tick > 64
      arm.rotation.x = -s * swing * 0.58 - 0.13
      arm.rotation.z = s * (0.19 + 0.55 * drive + 0.47 * swingThrough)
      fore.rotation.x = -0.38 - moving * 0.52
      fore.rotation.z = 0
      arm.rotation.z += s * (0.72 * guard + 0.55 * cushion)
      arm.rotation.x += 0.6 * guard
      fore.rotation.x -= 0.52 * guard
      if (p.volley) {
        arm.rotation.x -= p.volley * 1.73
        fore.rotation.x -= p.volley * 0.26
        body.position.y += 0.038 * p.volley
      }
      if (tap) {
        arm.rotation.x = -1.17
        arm.rotation.z = -s * 0.35
        fore.rotation.x = -0.65
        fore.rotation.z = -s * (0.38 + 0.34 * Math.sin(((cue - tick) * pi) / 12))
      }
      // Relaxed stance for the dressing room and the team photo.
      if (p.portrait && !p.follow) {
        const shift = Math.sin(tick * 0.031 + id)
        const handOnHip = s === (id === 2 || (id === 0 && p.lineup) ? 1 : -1)
        thigh.rotation.z = s * (s === -1 ? 0.16 : 0.068)
        foot.rotation.y = s * 0.17
        foot.rotation.z = -thigh.rotation.z
        arm.rotation.x = handOnHip ? 0.27 : 0.08 + 0.04 * shift
        arm.rotation.z = s * (handOnHip ? 0.68 : 0.12)
        fore.rotation.x = handOnHip ? -0.57 : -0.27
        fore.rotation.z = handOnHip ? -s * 1.55 : 0
        body.rotation.z = 0.023 * shift
        head.rotation.z = 0.05 * Math.sin(tick * 0.024 + id)
      } else {
        foot.rotation.y = foot.rotation.z = 0
      }
      if (p.tending) {
        // The shopkeeper looks up as the customer arrives and reaches back to
        // the counter between visits. The hands stay above the produce.
        const reach = (1 - p.attention) * (0.5 + 0.5 * Math.sin(tick * 0.035 + id + j * 0.84))
        body.rotation.x = 0.08 + 0.134 * reach
        head.rotation.x = 0.28 * reach - 0.105 * p.attention
        arm.rotation.x = -0.24 - 0.32 * reach
        arm.rotation.z = s * (0.12 + 0.24 * reach)
        fore.rotation.x = -0.94 - 0.31 * reach
        fore.rotation.z = -s * 0.13
      }
      if (p.fishing) {
        arm.rotation.x = -0.48
        arm.rotation.z = -s * 0.35
        fore.rotation.x = -1.1
        fore.rotation.z = -s * 0.27
      }
    }
    const m = p.motion
    if (preparing && tick > p.kick.at - 4 && dist(p, ball) < 0.9 && ball.y < 0.52) {
      const local = obj.worldToLocal(new T.Vector3(ball.x, ball.y + ballLift, ball.z))
      groundStrike(body, legs[kickingSide === 1 ? 1 : 0], local, tick - p.kick.at)
    } else if (point && elapsed < 4) {
      const local = new T.Vector3(
        point.x * facing.z - point.z * facing.x,
        point.y + ballLift,
        point.x * facing.x + point.z * facing.z,
      )
      groundStrike(body, legs[sign === 1 ? 1 : 0], local, elapsed)
    }
    const target = m?.contact
      ? new T.Vector3(p.x + m.contact.x, m.contact.y + ballLift, p.z + m.contact.z)
      : m && (m.axes || tick < m.at)
        ? new T.Vector3(ball.x, ball.y + ballLift, ball.z)
        : null
    pose(m, tick, body, head, arms, legs, target)
    if (p.walking && profile?.streetWear) {
      profile.streetWear.walk({ body, head, arms, legs, p, tick, speed })
    } else if (p.walking) {
      const lift = p.gesture ? Math.sin(Math.PI * p.progress) : 0
      const sip = ['table', 'water', 'share'].includes(p.gesture)
      const tap = p.gesture === 'ball'
      // During stance the ankle travels back by exactly the distance covered.
      // Solve hip and knee from the same phase, so the sole stays on the floor.
      const reach = (Math.asin(Math.sin(p.step)) / gait) * moving
      body.position.y = 0.104 + Math.sqrt(0.651 ** 2 - reach ** 2)
      // Project the street's height gradient onto the foot's forward and lateral axes.
      const along = (p.incline ?? 0) * p.face.z
      const across = -(p.incline ?? 0) * p.face.x
      body.position.y -= Math.abs(along * reach) + Math.abs(across) * 0.089
      body.rotation.y = 0
      body.rotation.x = 0.012 + moving * 0.098 + (sip ? 0.06 : tap ? 0.13 : 0.32) * lift
      head.rotation.x = (profile?.street ? -0.143 : -0.02) - moving * 0.04 + (sip ? -0.29 : 0.24) * lift
      for (let j = 0; j < 2; j++) {
        const side = j ? 1 : -1,
          { arm, fore } = arms[j],
          { thigh, calf, foot } = legs[j]
        const stride = side * swing
        const swingFoot = side * Math.cos(p.step) < 0
        const height = swingFoot ? 0.135 * moving * Math.cos(p.step) ** 2 : 0
        const ahead = -side * (swingFoot ? (Math.sin(reach * gait) * pi) / (2 * gait) : reach)
        const drop = body.position.y - 0.104 - height - along * ahead - across * thigh.position.x
        const a = -calf.position.y,
          b = -foot.position.y,
          r = Math.hypot(ahead, drop)
        const angle = Math.acos(clamp((a * a + r * r - b * b) / (2 * a * r), -1, 1))
        thigh.rotation.x = -Math.atan2(ahead, drop) - angle - body.rotation.x
        calf.rotation.x = Math.acos(clamp((r * r - a * a - b * b) / (2 * a * b), -1, 1))
        foot.rotation.x =
          -body.rotation.x - thigh.rotation.x - calf.rotation.x + height * 2.1 - Math.atan(along)
        foot.rotation.z = Math.atan(across)
        arm.rotation.x = -stride * 0.47 + 0.085
        arm.rotation.z = side * (0.105 + moving * 0.058)
        fore.rotation.x = -0.22 - moving * 0.36
        if (p.idle) {
          const breath = Math.sin(tick * 0.043)
          arm.rotation.z += side * p.idle * (0.066 + 0.018 * breath)
          fore.rotation.x -= p.idle * (0.18 + 0.048 * breath)
          body.rotation.z = p.idle * (0.032 + 0.011 * breath)
          head.rotation.y = p.idle * 0.22 * Math.sin(tick * 0.018)
        }
        if (tap && j) thigh.rotation.x -= 0.85 * lift
        else if (!tap && j) {
          arm.rotation.x -= lift * (sip ? 1.18 : 1.36)
          fore.rotation.x -= lift * (sip ? 2.32 : 0.7)
          fore.rotation.z -= lift * 0.69
        }
      }
      if (tap && p.touchDistance !== undefined) {
        groundStrike(body, legs[1], new T.Vector3(0, 0.178, p.touchDistance), (p.progress - 0.32) * 19)
      }
      if (sip) return arms[1].fore.localToWorld(new T.Vector3(0, -0.284, 0.027))
    }
    if (p.wave) {
      const { arm, fore } = arms[1]
      arm.rotation.z += 0.93 * p.wave
      arm.rotation.x -= 0.47 * p.wave
      fore.rotation.z = p.wave * (1.76 + 0.28 * Math.sin(tick * 0.18))
      fore.rotation.x -= 0.22 * p.wave
    }
    if (p.juggle?.active) {
      const j = p.juggle
      const kind = j.pending?.kind ?? j.last
      const t = j.pending ? Math.max(0, 1 - j.pending.delay / 0.22) : j.poseTime / 0.264
      if (kind === 'head') {
        head.rotation.x -= 0.32 * t
        body.position.y += 0.054 * t
      } else {
        const leg = legs[1],
          knee = kind === 'knee'
        leg.thigh.rotation.x -= t * (knee ? 1.25 : 0.76)
        leg.thigh.rotation.z -= t * 0.178
        leg.calf.rotation.x += t * (knee ? 1.07 : 0.12)
        leg.foot.rotation.x += t * 0.358
        arms[0].arm.rotation.z -= t * 0.464
        body.rotation.x -= t * 0.13
        head.rotation.x += 0.28 * t
      }
    }
    if (p.sit) {
      const t = p.sit
      body.position.y = T.MathUtils.lerp(body.position.y, 0.586, t)
      body.rotation.x = 0.15 * t
      head.rotation.x = -0.08 * t
      for (let j = 0; j < 2; j++) {
        const { thigh, calf, foot } = legs[j],
          { arm, fore } = arms[j]
        const side = j === 0 ? -1 : 1
        thigh.rotation.set(-1.44 * t, side * 0.19 * t, 0)
        calf.rotation.x = 1.43 * t
        foot.rotation.x = -0.14 * t
        arm.rotation.set(-0.22 * t, 0, side * 0.2)
        fore.rotation.set(-1.19 * t, 0, -side * 0.3 * t)
      }
    }
    if (p.gesture === 'soup') {
      const lift = Math.sin(Math.PI * clamp((p.progress - 0.22) / 0.56, 0, 1))
      head.rotation.x += 0.27 - 0.37 * lift
      body.rotation.x += 0.055 * (1 - lift)
      for (const [j, { arm, fore }] of arms.entries()) {
        const side = j ? 1 : -1
        arm.rotation.x -= 0.47 * p.sit
        fore.rotation.x -= 1.15 * lift
        fore.rotation.z = -side * (0.34 + 0.21 * lift) * p.sit
      }
      return arms[1].fore
        .localToWorld(new T.Vector3(0, -0.26, 0.025))
        .lerp(arms[0].fore.localToWorld(new T.Vector3(0, -0.26, 0.025)), 0.5)
    }
    if (p.streetKick) {
      const k = p.streetKick
      const { thigh, calf, foot } = legs[1]
      body.rotation.x += 0.115 * k
      thigh.rotation.x -= 0.82 * k
      calf.rotation.x += 0.22 * k
      foot.rotation.x += 0.24 * k
      arms[0].arm.rotation.z -= 0.39 * k
    }
    if (p.fishing) {
      const hand = ({ fore }) => fore.localToWorld(new T.Vector3(0, -0.248, 0))
      return hand(arms[0]).lerp(hand(arms[1]), 0.5)
    }
  }
  return { obj, body, head, legs, update }
}
export function athlete(scene, id, profile = null) {
  const { obj, body, update } = createAthlete(scene, id, profile)
  const disk = shadow(obj, 1.08)
  update.groundShadow = disk
  const number = new T.Mesh(
    new T.PlaneGeometry(profile ? 0.285 : 0.22, profile ? 0.29 : 0.24, 16, 1),
    new T.MeshBasicMaterial({
      map: texture(256, 256, (c) => {
        c.fillStyle = '#fff5d7'
        c.textAlign = 'center'
        if (profile) {
          c.font = '900 42px Arial'
          c.fillText(shirtPrint(profile.shirt), 128, 47, 244)
        }
        c.font = profile ? '900 174px Arial' : '900 204px Arial'
        c.fillText(profile?.number ?? [10, 8, 7, 1, 4, 9][id], 128, profile ? 213 : 204)
      }),
      transparent: true,
    }),
  )
  const positions = number.geometry.getAttribute('position')
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i),
      y = positions.getY(i)
    const width = 0.205 + 0.12 * y
    positions.setZ(i, 0.15 * (Math.sqrt(1 - (x / width) ** 2) - 1))
  }
  number.rotation.y = pi
  number.scale.set(0.769, 1, 0.735)
  number.position.set(0, 0.323, -0.114)
  number.visible = !profile?.casual
  if (profile?.streetWear && !profile.casual)
    profile.streetWear.print(number, shirtPrint(profile.shirt), profile.number)
  body.add(number)
  update.dispose = () => {
    obj.removeFromParent()
    body.traverse((o) => {
      if (o.isMesh && o !== number) o.geometry.dispose()
    })
    for (const mesh of [number, disk]) {
      mesh.material.map.dispose()
      mesh.material.dispose()
      mesh.geometry.dispose()
    }
  }
  return update
}
// Truncate an icosahedron into twelve black pentagons and twenty ivory hexagons.
// Subdivide on the sphere so even at close range each panel follows the leather.
function ballGeometry() {
  const base = new T.IcosahedronGeometry(1, 0)
  const vertices = base.attributes.position
  const corners = new Map(),
    faces = []
  const cut = (a, b) =>
    a
      .clone()
      .lerp(b, 1 / 3)
      .normalize()
  for (let i = 0; i < vertices.count; i += 3) {
    const tri = [0, 1, 2].map((j) => new T.Vector3().fromBufferAttribute(vertices, i + j))
    const ring = []
    for (let j = 0; j < 3; j++) {
      const a = tri[j],
        b = tri[(j + 1) % 3],
        key = a.toArray().join()
      if (!corners.has(key)) corners.set(key, { center: a, ring: [], black: true })
      corners.get(key).ring.push(cut(a, b))
      ring.push(cut(a, b), cut(b, a))
    }
    faces.push({ ring, center: tri[0].clone().add(tri[1]).add(tri[2]).normalize() })
  }
  base.dispose()
  const pos = [],
    colors = [],
    normals = []
  const ink = new T.Color('#102236'),
    leather = new T.Color('#fff8e5'),
    seam = new T.Color('#806958')
  function triangle(a, b, c, color, depth) {
    if (depth) {
      const mid = (p, q) => p.clone().add(q).normalize()
      const ab = mid(a, b),
        bc = mid(b, c),
        ac = mid(a, c)
      triangle(a, ab, ac, color, depth - 1)
      triangle(ab, b, bc, color, depth - 1)
      triangle(ac, bc, c, color, depth - 1)
      triangle(ab, bc, ac, color, depth - 1)
    } else
      for (const p of [a, b, c]) {
        normals.push(...p.toArray())
        pos.push(p.x * ballRadius, p.y * ballRadius, p.z * ballRadius)
        colors.push(...color.toArray())
      }
  }
  for (const { center, ring, black } of [...faces, ...corners.values()]) {
    const x = ring[0].clone().sub(center).normalize()
    const y = center.clone().cross(x)
    const bearing = (p) => Math.atan2(p.dot(y), p.clone().sub(center).dot(x))
    ring.sort((a, b) => bearing(a) - bearing(b))
    const inner = ring.map((p) => p.clone().lerp(center, 0.023).normalize())
    ring.forEach((p, i) => {
      const j = (i + 1) % ring.length
      triangle(center, inner[i], inner[j], black ? ink : leather, 2)
      triangle(p, ring[j], inner[i], seam, 1)
      triangle(inner[i], ring[j], inner[j], seam, 1)
    })
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return g
}
let panels
export function football(scene) {
  panels ??= ballGeometry()
  const ball = joint(scene)
  const leather = new T.Mesh(panels, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.71 }))
  leather.castShadow = true
  ball.add(leather)
  return { ball, leather }
}
export function createView(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.2, 150)
  scene.background = new T.Color('#5fa6de')
  scene.fog = new T.FogExp2('#ffecc9', 0.0074)
  const sun = new T.DirectionalLight('#ffe1b7', 2.55)
  sun.position.set(-15, 15, -8)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -21, right: 21, bottom: -19, top: 19, near: 0.1, far: 62 })
  sun.shadow.normalBias = 0.021
  sun.shadow.bias = -0.00025
  scene.add(new T.HemisphereLight('#e0edff', '#ffccad', 1.69), sun)
  const breeze = coast(scene)
  const dust = runningDust(scene)
  const players = Array.from({ length: 6 }, (_, i) => athlete(scene, i))
  let roster = null,
    village = null,
    scenes = null
  const { ball, leather } = football(scene)
  const under = joint(scene)
  shadow(under, 0.69)
  function ring(radius, w, color) {
    const m = new T.Mesh(
      new T.RingGeometry(radius - w, radius, 56),
      new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
    )
    m.rotation.x = -pi / 2
    scene.add(m)
    return m
  }
  const focus = ring(0.62, 0.08, 0xffd044),
    edge = ring(0.65, 0.034, 0x3f3926),
    target = ring(0.53, 0.043, 0xfff6c9)
  const trail = Array.from({ length: 9 }, (_, i) => ring(0.088 - i * 0.007, 0.04, 0xfff9d5))
  const tags = ['me', 'cue', 'call', 'receiver', 'carrier', 'aim'].map((n) => document.getElementById(n))
  const holderRing = ring(0.56, 0.065, 0xffffff)
  const footRing = ring(0.245, 0.038, 0x342b20)
  const landing = ring(0.25, 0.052, 0xffffff)
  const dashes = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
    64,
  )
  dashes.frustumCulled = false
  scene.add(dashes)
  const transform = new T.Object3D()
  // Mark both goal mouths at ground level so the stones read at small sizes.
  const gates = [-1, 1].map((s) => {
    const gate = new T.Mesh(
      new T.PlaneGeometry(0.14, 2 * GOAL - 0.4),
      new T.MeshBasicMaterial({ transparent: true, opacity: 0.84 }),
    )
    gate.rotation.x = -pi / 2
    gate.position.set(12 * s, 0.018, 0)
    scene.add(gate)
    return gate
  })
  function guideLine(b, hint) {
    dashes.count = 0
    landing.visible = false
    if (!hint) return
    const to = hint.point,
      length = dist(b, to)
    if (length < 0.75) return
    const angle = Math.atan2(to.z - b.z, to.x - b.x)
    const color = hint.blocked ? 0x922c19 : hint.kind === 'shoot' ? 0xffdb43 : 0xfffbea
    dashes.material.color.setHex(color)
    const mark = (along, rotation, w, d) => {
      transform.position.set(b.x + Math.cos(angle) * along, 0.043, b.z + Math.sin(angle) * along)
      transform.rotation.y = -angle + rotation
      transform.scale.set(w, 0.012, d)
      transform.updateMatrix()
      dashes.setMatrixAt(dashes.count++, transform.matrix)
    }
    for (let pos = 0.45; pos < length - 0.38 && dashes.count < 60; pos += 0.52) mark(pos, 0, 0.29, 0.068)
    if (hint.blocked) {
      mark(length * 0.55, 0.785, 0.51, 0.1)
      mark(length * 0.55, -0.785, 0.51, 0.1)
    }
    dashes.instanceMatrix.needsUpdate = true
    landing.visible = true
    landing.material.color.setHex(color)
    landing.position.set(to.x, 0.034, to.z)
  }
  const spot = new T.Vector3()
  function label(i, p, y, show) {
    const el = tags[i]
    el.hidden = !show
    if (!show) return
    spot.set(p.x, y, p.z).project(camera)
    el.style.left = clamp((spot.x + 1) * 50, 6, 94) + '%'
    el.style.top = clamp((1 - spot.y) * 50, 5, 96) + '%'
  }
  function resize() {
    camera.aspect = innerWidth / innerHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, 1800 / innerWidth))
    renderer.setSize(innerWidth, innerHeight, false)
  }
  resize()
  let cx = 0,
    cz = 0,
    zoomFit = 1,
    prev = null
  return (m, opt, frame, ready, demo = false, lesson = null) => {
    if (
      Math.abs(canvas.width - innerWidth * renderer.getPixelRatio()) >= 1 ||
      Math.abs(canvas.height - innerHeight * renderer.getPixelRatio()) >= 1
    )
      resize()
    if (ready) {
      cx = cz = 0
      zoomFit = 1
      prev = null
      return
    }
    if (opt.story) {
      if (opt.story.life) {
        village ??= createVillage(renderer, athlete, football)
        village(opt.story)
        return
      }
      scenes ??= createScenes(renderer, athlete, football)
      scenes(opt.story)
      return
    }
    if (roster !== opt.profile) {
      roster = opt.profile
      players[0].dispose()
      players[0] = athlete(scene, 0, roster)
    }
    const ps = frame?.players || m.players,
      b = frame?.ball || m.ball,
      me = ps[0],
      a = camera.aspect
    const portrait = a < 1
    camera.fov = portrait ? 51 : Math.max(30, Math.min(46, (33 * 1.74) / a))
    camera.updateProjectionMatrix()
    const follow = opt.wide && !portrait ? 0 : 1
    const decision = lesson && frame?.tick === lesson.tick
    const option = decision && ps[lesson.mate]
    const rival = decision && ps[lesson.rival]
    const hint = option
      ? { point: option, mate: option, kind: 'pass' }
      : !frame && opt.guide
        ? m.preview(opt.direction || v(), opt.assist)
        : null
    const x = follow * clamp(0.58 * me.x + 0.42 * b.x, portrait ? -8 : -4, portrait ? 8 : 4)
    const z = follow * clamp((me.z + b.z) * 0.39, -3.6, 3.6)
    const f = opt.reduced ? 0.042 : 0.093
    cx += (x - cx) * f
    cz += (z - cz) * f
    const minWidth = Math.abs(me.x - b.x) + 5
    const zoom = Math.max(
      opt.wide ? 1.32 : 1.085,
      portrait ? minWidth / (21 * a) : minWidth / (24 * Math.min(1, a / 1.4)),
    )
    camera.position.set(cx, 11.65 * zoom, 24.18 * zoom + cz)
    camera.lookAt(cx, 0, cz - 0.5)
    camera.updateMatrixWorld()
    // Fit the controlled player, ball and nearest teammate in the playable area.
    if (demo) {
      const radius = Math.max(5.1, 3.5 / a)
      camera.fov = 36
      camera.updateProjectionMatrix()
      const duel = demo === 'shoulder'
      camera.position.set(
        me.x + radius * (duel ? 0.96 : 0.24),
        1.45 + radius * 0.24,
        me.z + radius * (duel ? 0.38 : 1),
      )
      camera.lookAt(me.x, 0.87, me.z)
      camera.updateMatrixWorld()
    } else {
      const cushion = ps
        .slice(1, 3)
        .sort((p, q) => Math.hypot(me.x - p.x, me.z - p.z) - Math.hypot(me.x - q.x, me.z - q.z))[0]
      const fit = [me, b, hint?.mate || cushion]
      if (rival) fit.push(rival)
      if (hint?.kind === 'shoot') fit.push(hint.point)
      let factor = 1
      for (const p of fit) {
        const q = spot.set(p.x, p === b ? b.y : 0.8, p.z).project(camera)
        factor = Math.max(factor, Math.abs(q.x) / 0.91, Math.abs(q.y) / 0.77)
      }
      zoomFit = Math.max(factor, zoomFit + (factor - zoomFit) * 0.06)
      if (zoomFit > 1) {
        camera.position
          .sub(new T.Vector3(cx, 0, cz - 0.5))
          .multiplyScalar(zoomFit)
          .add(new T.Vector3(cx, 0, cz - 0.5))
        camera.updateMatrixWorld()
      }
    }
    const direct = !frame && m.pending?.direct
    const preparation = !frame && m.preparation
    ps.forEach((p, i) => {
      const kick = i === 0 && preparation ? preparation : p.kick
      const pose = kick?.direct ? { ...p, kick, foot: { x: b.x - p.x, z: b.z - p.z } } : p
      players[i](pose, frame?.tick ?? m.tick, frame ? 0 : m.cue, b)
    })
    ball.position.set(b.x, b.y + ballLift, b.z)
    under.position.set(b.x, 0, b.z)
    if (prev && Math.hypot(prev.x - b.x, prev.z - b.z) < 1) {
      leather.rotateOnWorldAxis(new T.Vector3(0, 0, 1), (prev.x - b.x) * 6)
      leather.rotateOnWorldAxis(new T.Vector3(1, 0, 0), (b.z - prev.z) * 6)
    }
    prev = { x: b.x, z: b.z }
    for (const o of [focus, edge]) {
      o.visible = !demo
      o.position.set(me.x, 0.023, me.z)
    }
    for (let j = trail.length - 1; j >= 0; j--) {
      const t = trail[j]
      t.visible = opt.trail && !frame && !m.freeze && Math.hypot(b.v.x, b.v.z) > 4
      if (j) t.position.copy(trail[j - 1].position)
      else t.position.set(b.x, 0.03, b.z)
    }
    const to = hint?.mate
    target.visible = !!to
    if (to) target.position.set(to.x, 0.024, to.z)
    guideLine(direct ? me : b, hint)
    const owner = rival ? lesson.rival : (frame?.owner ?? m.owner)
    const carrier = ps[owner]
    const side = (frame?.half ?? m.half) === 1 ? 1 : -1
    gates.forEach((g) => g.material.color.setHex(g.position.x * side > 0 ? 0xffcf47 : 0x007e80))
    footRing.position.set(b.x, 0.026, b.z)
    footRing.visible = !demo
    holderRing.visible = !!carrier && owner !== 0 && !demo
    if (holderRing.visible) {
      holderRing.position.set(carrier.x, 0.025, carrier.z)
      holderRing.material.color.setHex(owner < 3 ? 0x00ecd3 : 0xff5230)
    }
    const cue = !frame && m.cue > m.tick
    if (to) tags[3].textContent = option ? m.players[lesson.mate].name : to.name
    if (carrier) {
      tags[4].textContent = m.players[owner].name
      tags[4].classList.toggle('rival', owner > 2)
    }
    label(3, to, 2.16, to && !(cue && to.id === 1) && dist(me, to) > 1.6)
    label(4, carrier, 2.16, holderRing.visible && !(cue && owner === 1) && dist(me, carrier) > 1.6)
    if (hint && m.charge) {
      const power = clamp(Math.round((m.tick - m.charge.start) * 2.5), 0, 100)
      tags[5].textContent =
        (m.charge.kind === 'shoot' ? 'Şut' : power > 32 ? 'Yüksek orta' : 'Yerden orta') + ' · %' + power
    }
    if (direct) tags[5].textContent = direct.kind === 'shoot' ? 'Gelişine şut' : 'Tek pas'
    const shielding = !frame && m.shielding
    const exposed = shielding && m.exposed
    const trick = me.motion?.axes && tricks[me.motion.kind]
    tags[0].textContent = trick ? trick.label : shielding ? (exposed ? 'Top açık' : 'Top saklama') : 'SEN'
    tags[0].classList.toggle('exposed', exposed)
    label(5, me, -0.6, hint && (m.charge || direct))
    label(0, me, me.motion?.kind === 'header' ? 2.55 : 2.02, true)
    label(1, ps[1], 2.12, cue && dist(me, ps[1]) > 1.7)
    tags[2].textContent = m.crossCall > m.tick ? (m.lowCross ? 'Alçak orta!' : 'Orta!') : 'Buraya!'
    label(2, me, 2.65, !frame && !m.airborne && !m.incoming && m.players[0].call > m.tick && m.owner !== 0)
    breeze(opt.reduced ? 0 : (frame?.tick ?? m.tick))
    dust(camera, ps, opt.reduced)
    renderer.render(scene, camera)
  }
}
