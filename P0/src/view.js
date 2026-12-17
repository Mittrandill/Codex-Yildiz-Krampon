import * as T from 'three'
import { texture, coast } from './coast'
import { pose } from './poses'
import { clamp, dist, GOAL, tricks, v } from './match'
const pi = Math.PI
const sphere = new T.SphereGeometry(1, 12, 9),
  cube = new T.BoxGeometry(),
  mats = new Map()
const joint = (o, x = 0, y = 0, z = 0) => {
  const g = new T.Group()
  g.position.set(x, y, z)
  o.add(g)
  return g
}
function part(o, c, x, y, z, w, h, d, g = sphere) {
  if (!mats.has(c)) mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.93 }))
  const mesh = new T.Mesh(g, mats.get(c))
  mesh.position.set(x, y, z)
  mesh.scale.set(w, h, d)
  mesh.castShadow = true
  o.add(mesh)
  return mesh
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
function athlete(scene, id) {
  const obj = joint(scene),
    body = joint(obj, 0, 0.77),
    skin = ['#cb814d', '#eba672', '#9f5936', '#c87e53', '#efb980', '#975430'][id]
  const hair = ['#281918', '#542a20', '#331e15', '#b55a29', '#352727', '#22191a'][id]
  const shirt = id < 3 ? '#007784' : '#ed4429',
    trim = id < 3 ? '#ffd058' : '#fff4d2',
    short = id < 3 ? '#103344' : '#812529'
  shadow(obj, 1.35)
  const legs = [],
    arms = []
  for (const side of [-1, 1]) {
    const thigh = joint(body, 0.126 * side, 0, 0)
    part(thigh, short, 0, -0.09, 0, 0.109, 0.166, 0.129)
    part(thigh, skin, 0, -0.257, 0, 0.081, 0.153, 0.078)
    const calf = joint(thigh, 0, -0.334)
    part(calf, '#fff9e6', 0, -0.145, -0.006, 0.077, 0.19, 0.082)
    part(calf, shirt, 0, -0.049, 0, 0.08, 0.038, 0.086)
    const foot = joint(calf, 0, -0.325)
    part(foot, id === 0 ? '#ffba17' : '#24212b', 0, -0.037, 0.054, 0.099, 0.077, 0.162)
    part(foot, '#171c24', 0, -0.084, 0.055, 0.103, 0.034, 0.157)
    legs.push({ thigh, calf, foot })
    const arm = joint(body, side * 0.224, 0.466, 0)
    arm.rotation.z = side * 0.18
    part(arm, shirt, 0, -0.058, 0, 0.106, 0.14, 0.125)
    part(arm, trim, 0, -0.151, 0, 0.09, 0.035, 0.097)
    part(arm, skin, 0, -0.227, 0, 0.069, 0.102, 0.074)
    const fore = joint(arm, 0, -0.293)
    part(fore, skin, 0, -0.103, 0, 0.063, 0.154, 0.069)
    part(fore, skin, 0, -0.248, 0, 0.071, 0.091, 0.073)
    if (id === 1) part(fore, '#ffcb31', 0, -0.185, 0, 0.074, 0.035, 0.08)
    arms.push({ arm, fore })
  }
  part(body, short, 0, 0.014, 0, 0.246, 0.115, 0.156)
  part(body, shirt, 0, 0.292, 0, 0.26, 0.34, 0.17)
  part(body, shirt, 0, 0.413, 0, 0.294, 0.173, 0.17)
  part(body, shirt, 0, 0.105, 0, 0.234, 0.103, 0.163)
  part(body, skin, 0, 0.602, 0, 0.095, 0.134, 0.094)
  part(body, trim, 0, 0.553, 0, 0.149, 0.054, 0.139)
  part(body, trim, -0.114, 0.414, 0.155, 0.042, 0.048, 0.017)
  const head = joint(body, 0, 0.824, 0.022)
  part(head, skin, 0, 0, 0, 0.246, 0.271, 0.232)
  for (const side of [-1, 1]) {
    part(head, skin, side * 0.229, 0, 0.01, 0.048, 0.061, 0.052)
    part(head, '#211b1b', side * 0.095, -0.006, 0.215, 0.024, 0.035, 0.016)
    part(head, hair, side * 0.094, 0.057, 0.216, 0.051, 0.015, 0.015)
  }
  part(head, skin, 0, -0.065, 0.225, 0.032, 0.031, 0.03)
  part(head, '#803b31', 0, -0.127, 0.201, 0.05, 0.009, 0.013)
  part(head, hair, 0, 0.12, -0.035, 0.261, 0.22, 0.249)
  part(head, hair, 0, 0.024, -0.128, 0.245, 0.227, 0.158)
  for (let j = 0; j < 7; j++) {
    const ang = (j * pi * 2) / 7
    part(
      head,
      hair,
      0.17 * Math.cos(ang),
      0.234 + Math.sin(id + j) * 0.028,
      0.152 * Math.sin(ang) - 0.015,
      0.115,
      id === 2 ? 0.151 : 0.108,
      0.122,
    )
  }
  if ([1, 5].includes(id)) {
    part(head, trim, 0, 0.24, -0.22, 0.084, 0.08, 0.089)
    part(head, hair, 0, 0.17, -0.344, 0.14, 0.169, 0.178)
    part(head, hair, 0, 0.01, -0.407, 0.122, 0.191, 0.128)
  }
  if (id === 4) part(head, '#e3b130', 0, 0.095, 0, 0.267, 0.052, 0.251)
  const number = new T.Mesh(
    new T.PlaneGeometry(0.27, 0.26),
    new T.MeshBasicMaterial({
      map: texture(96, 96, (c) => {
        c.fillStyle = '#fff5d7'
        c.font = '900 78px Arial'
        c.textAlign = 'center'
        c.fillText([10, 8, 7, 1, 4, 9][id], 48, 77)
      }),
      transparent: true,
    }),
  )
  number.rotation.y = pi
  number.position.set(0, 0.333, -0.172)
  body.add(number)
  return (p, tick, cue, ball) => {
    obj.position.x = p.x
    obj.position.z = p.z
    obj.rotation.y = Math.atan2(p.face.x, p.face.z)
    const speed = p.v ? Math.hypot(p.v.x, p.v.z) : 3
    const moving = Math.min(1, speed / 3),
      swing = Math.sin(p.step) * moving
    body.position.y = 0.77 + Math.abs(swing) * 0.046 + 0.007 * Math.sin(tick * 0.065 + id)
    body.rotation.x = 0.05 + speed * 0.022
    body.rotation.y = 0.09 * swing
    body.rotation.z = 0
    head.rotation.z = 0
    head.rotation.x = -0.03 - speed * 0.013
    const sign = p.foot && p.foot.x * p.face.z - p.foot.z * p.face.x < 0 ? -1 : 1
    const wind = p.kick?.kind === 'shoot' ? (tick - p.kick.start) / (p.kick.at - p.kick.start) : 0
    const swingThrough =
      p.action === 'shoot' && p.follow > tick ? Math.sin((pi * (p.follow - tick)) / 12) : 0
    const drive = Math.sin(pi * wind)
    const guard = p.motion || p.kick ? 0 : p.guard
    body.position.y -= 0.055 * guard
    body.rotation.x += 0.15 * guard
    head.rotation.x -= 0.14 * guard
    body.rotation.x += 0.17 * swingThrough - 0.11 * drive
    const kickingSide = p.kick?.direct ? sign : 1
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
      if (p.kick && !p.motion && s === kickingSide)
        thigh.rotation.x += 0.58 * Math.sin((pi * (tick - p.kick.start)) / (p.kick.at - p.kick.start))
      if (s === kickingSide) calf.rotation.x += 0.82 * drive
      if (p.follow > tick && !p.motion && sign === s) {
        const k = (p.follow - tick) / (p.action === 'touch' ? 6 : 12)
        // Solve a bent knee in hip space. The boot stays parented to the shin.
        const contact = new T.Vector3(
          p.foot.x * p.face.z - p.foot.z * p.face.x,
          0.17,
          p.foot.x * p.face.x + p.foot.z * p.face.z,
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
      arm.rotation.z += s * 0.72 * guard
      arm.rotation.x += 0.6 * guard
      fore.rotation.x -= 0.52 * guard
      if (tap) {
        arm.rotation.x = -1.17
        arm.rotation.z = -s * 0.35
        fore.rotation.x = -0.65
        fore.rotation.z = -s * (0.38 + 0.34 * Math.sin(((cue - tick) * pi) / 12))
      }
    }
    pose(
      p.motion,
      tick,
      body,
      head,
      arms,
      legs,
      p.motion?.axes ? new T.Vector3(ball.x, ball.y + 0.052, ball.z) : null,
    )
  }
}
export function createView(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.2, 150)
  scene.background = new T.Color('#ffebc4')
  scene.fog = new T.FogExp2('#ffecc9', 0.0074)
  const sun = new T.DirectionalLight('#ffecce', 2.14)
  sun.position.set(-14, 18, -9)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -21, right: 21, bottom: -19, top: 19, near: 0.1, far: 62 })
  sun.shadow.normalBias = 0.021
  sun.shadow.bias = -0.00025
  scene.add(new T.HemisphereLight('#fffaff', '#ffdbbd', 1.77), sun)
  coast(scene)
  const players = Array.from({ length: 6 }, (_, i) => athlete(scene, i))
  const ball = joint(scene),
    leather = joint(ball)
  part(leather, '#fffefa', 0, 0, 0, 0.169, 0.169, 0.169, new T.IcosahedronGeometry(1, 2))
  const geo = new T.IcosahedronGeometry(1, 0)
  const seen = new Set()
  for (let i = 0; i < geo.attributes.position.count; i++) {
    const n = new T.Vector3().fromBufferAttribute(geo.attributes.position, i)
    if (seen.has(n.toArray().join())) continue
    seen.add(n.toArray().join())
    const patch = part(leather, '#132434', 0, 0, 0, 1, 1, 1, new T.CircleGeometry(0.064, 5))
    patch.position.copy(n).multiplyScalar(0.165)
    patch.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n)
  }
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
  return (m, opt, frame, ready, demo = false) => {
    if (
      Math.abs(canvas.width - innerWidth * renderer.getPixelRatio()) >= 1 ||
      Math.abs(canvas.height - innerHeight * renderer.getPixelRatio()) >= 1
    )
      resize()
    const ps = frame?.players || m.players,
      b = frame?.ball || m.ball,
      me = ps[0],
      a = camera.aspect
    const portrait = a < 1
    camera.fov = portrait ? 51 : Math.max(30, Math.min(46, (33 * 1.74) / a))
    camera.updateProjectionMatrix()
    const follow = ready || (opt.wide && !portrait) ? 0 : 1
    const hint = !ready && !frame && opt.guide ? m.preview(opt.direction || v(), opt.assist) : null
    const x = follow * clamp(0.58 * me.x + 0.42 * b.x, portrait ? -8 : -4, portrait ? 8 : 4)
    const z = follow * clamp((me.z + b.z) * 0.39, -3.6, 3.6)
    const f = ready ? 1 : opt.reduced ? 0.042 : 0.093
    cx += (x - cx) * f
    cz += (z - cz) * f
    const minWidth = Math.abs(me.x - b.x) + 5
    const zoom = Math.max(
      opt.wide ? 1.32 : ready ? 1.12 : 1.085,
      portrait ? minWidth / (21 * a) : minWidth / (24 * Math.min(1, a / 1.4)),
    )
    camera.position.set(cx, 13.55 * zoom, 23.2 * zoom + cz)
    camera.lookAt(cx, 0, cz - (ready ? 1.96 : 0.5))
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
    } else if (!ready) {
      const cushion = ps
        .slice(1, 3)
        .sort((p, q) => Math.hypot(me.x - p.x, me.z - p.z) - Math.hypot(me.x - q.x, me.z - q.z))[0]
      const fit = [me, b, hint?.mate || cushion]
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
    ball.position.set(b.x, b.y + 0.052, b.z)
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
      t.visible = opt.trail && !ready && !frame && !m.freeze && Math.hypot(b.v.x, b.v.z) > 4
      if (j) t.position.copy(trail[j - 1].position)
      else t.position.set(b.x, 0.03, b.z)
    }
    const to = hint?.mate
    target.visible = !!to
    if (to) target.position.set(to.x, 0.024, to.z)
    guideLine(direct ? me : b, hint)
    const owner = frame?.owner ?? m.owner
    const carrier = ps[owner]
    const side = (frame?.half ?? m.half) === 1 ? 1 : -1
    gates.forEach((g) => g.material.color.setHex(g.position.x * side > 0 ? 0xffcf47 : 0x007e80))
    footRing.position.set(b.x, 0.026, b.z)
    footRing.visible = !demo
    holderRing.visible = !!carrier && owner !== 0 && !ready && !demo
    if (holderRing.visible) {
      holderRing.position.set(carrier.x, 0.025, carrier.z)
      holderRing.material.color.setHex(owner < 3 ? 0x00ecd3 : 0xff5230)
    }
    const cue = !frame && m.cue > m.tick
    if (to) tags[3].textContent = to.name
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
    label(
      2,
      me,
      2.65,
      !frame && !m.airborne && !m.incoming && m.players[0].call > m.tick && m.owner !== 0,
    )
    renderer.render(scene, camera)
  }
}
