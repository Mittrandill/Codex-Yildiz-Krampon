import * as T from 'three'
import { artwork } from './coast.js'
import { v } from './match.ts'

// Keep the line attached to the animated grip. The float sits beyond the dock.
function fishingRod(root) {
  const up = new T.Vector3(0, 1, 0)
  const tip = new T.Vector3(1.14, 2.16, -1.42)
  const rod = new T.Mesh(
    new T.CylinderGeometry(0.009, 0.021, 1, 8),
    new T.MeshStandardMaterial({ color: 0x723716 }),
  )
  const line = new T.Mesh(
    new T.CylinderGeometry(0.004, 0.004, 1, 6),
    new T.MeshBasicMaterial({ color: 0xfff6ca }),
  )
  const float = new T.Mesh(
    new T.SphereGeometry(0.067, 16, 12),
    new T.MeshStandardMaterial({ color: 0xf53d13 }),
  )
  float.scale.y = 1.4
  const ripple = new T.Mesh(
    new T.RingGeometry(0.12, 0.133, 40),
    new T.MeshBasicMaterial({
      color: 0xfffdda,
      transparent: true,
      side: T.DoubleSide,
    }),
  )
  ripple.rotation.x = -Math.PI / 2
  root.add(rod, line, float, ripple)
  const span = (item, begin, end, offset) => {
    const dir = end.clone().sub(begin)
    item.scale.y = dir.length() + offset
    item.quaternion.setFromUnitVectors(up, dir.normalize())
    item.position.copy(end).addScaledVector(dir, -item.scale.y / 2)
  }
  return (hand, time, bite) => {
    const wave = (time * (bite ? 1.8 : 0.7)) % 1
    float.position.set(1.33, (bite ? -0.07 : 0.01) + Math.sin(time * 5) * 0.026, -2.95)
    ripple.position.copy(float.position)
    ripple.position.y = -0.016
    ripple.scale.setScalar(1 + wave * 1.75)
    ripple.material.opacity = 0.94 - 0.84 * wave
    tip.y = 2.07 + Math.sin(time * 3) * 0.026 - (bite ? 0.21 : 0)
    span(rod, hand, tip, 0.18)
    span(line, float.position, tip, 0)
  }
}

export function createScenes(renderer, athlete, football) {
  // An alpha canvas places the playable 3D foreground over each location's illustration.
  const world = new T.Scene()
  const camera = new T.PerspectiveCamera(36, 1, 0.05, 80)
  const sun = new T.DirectionalLight('#fff0cf', 2.42)
  sun.position.set(-4, 6, 3)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 0.1, far: 28 })
  sun.shadow.bias = -0.00038
  sun.shadow.normalBias = 0.011
  const sky = new T.HemisphereLight('#e6f2ff', '#f3b087', 1.86)
  const rim = new T.DirectionalLight('#ffd47a', 2.8)
  rim.position.set(-3, 3, -4)
  const floor = new T.Mesh(
    new T.PlaneGeometry(40, 20),
    new T.ShadowMaterial({ color: 0x271739, opacity: 0.46 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  world.add(sun, sky, rim, floor)

  const friends = new T.Group(),
    dock = new T.Group(),
    team = new T.Group()
  world.add(friends, dock, team)
  const foreground = new T.Mesh(
    new T.PlaneGeometry(24, 5.28),
    new T.MeshStandardMaterial({ map: artwork('earth') }),
  )
  foreground.material.map.wrapS = T.MirroredRepeatWrapping
  foreground.material.map.repeat.x = 3
  foreground.rotation.x = -Math.PI / 2
  foreground.position.set(0, 0.002, 1.32)
  foreground.receiveShadow = true
  team.add(foreground)
  const rail = new T.Mesh(new T.BoxGeometry(14, 0.05, 0.24), new T.MeshStandardMaterial({ color: 0xfff5db }))
  rail.position.set(0, 0.295, -1.27)
  team.add(rail)
  const wall = new T.Mesh(new T.BoxGeometry(24, 0.27, 0.16), new T.MeshStandardMaterial({ color: 0xffedc5 }))
  wall.position.set(0, 0.13, -1.27)
  team.add(wall)
  const holdRod = fishingRod(dock)
  const { ball } = football(world)
  const asya = athlete(friends, 1),
    ruzgar = athlete(team, 2)
  let key, avatar
  return ({ stage, profile, angle, time, location, practice, bite, signal }) => {
    const signature = JSON.stringify(profile)
    if (key !== signature) {
      avatar?.dispose()
      avatar = athlete(world, 0, profile)
      key = signature
    }
    const rect = stage.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const aspect = rect.width / rect.height
    const alley = location === 'street',
      fishing = location === 'pier'
    const trio = location === 'bay',
      room = location === 'home',
      plaza = location === 'square'
    dock.visible = fishing
    team.visible = trio
    friends.visible = trio || alley
    sun.intensity = 2.52
    sky.intensity = 1.81
    rim.intensity = 3.2
    floor.visible = !trio
    floor.material.opacity = 0.46
    const radius = alley
      ? Math.max(6.1, 8.8 / aspect)
      : fishing
        ? Math.max(5.25, 5.4 / aspect)
        : trio
          ? Math.max(4.66, 4.84 / aspect)
          : plaza
            ? 5.21
            : Math.max(rect.height < 450 ? 4.55 : 3.6, 2.68 / aspect)
    camera.aspect = aspect
    camera.position.set(0, fishing ? 2.35 : alley ? 1.95 : 1.32, radius)
    camera.lookAt(0, alley ? radius * 0.168 : room ? 0.8 : 0.965, 0)
    // Widen the frame to continue the pitch under the floating interface.
    if (trio) camera.setViewOffset(rect.width, rect.height, 0, 0, innerWidth, rect.height)
    else camera.clearViewOffset()
    camera.updateProjectionMatrix()
    const yaw = fishing ? 2.09 : plaza ? 2.74 : trio ? -0.11 : [0.135, Math.PI / 2, Math.PI, 0.44][angle]
    const run = angle === 3
    const pose = {
      x: fishing ? -0.53 : 0,
      z: fishing ? 0.28 : 0,
      guard: 0,
      v: run ? v(4.65) : v(),
      face: v(Math.sin(yaw), Math.cos(yaw)),
      step: time * 11,
      lineup: trio,
      portrait: !run && !fishing,
      look: run ? 0 : -0.09 + Math.sin(time * 1.2) * 0.12,
    }
    ball.visible = room || alley || plaza || trio
    if (alley && practice) {
      const m = practice
      avatar(m.players[0], m.tick, 0, m.ball)
      const cue = signal < 0.8 ? m.tick + 112 - signal * 60 : 0
      asya(m.players[1], m.tick, cue, m.ball)
      ball.position.set(m.ball.x, m.ball.y + 0.052, m.ball.z)
      ball.rotation.z = -m.ball.x / 0.169
    } else {
      pose.fishing = fishing
      const grip = avatar(pose, time * 60, 0, null)
      if (fishing) holdRod(grip, time, bite)
      if (trio) {
        asya({ ...pose, x: -0.77, z: -0.29, face: v(0.29, 1) }, time * 60, 0, null)
        ruzgar({ ...pose, x: 0.77, z: -0.29, face: v(-0.29, 1) }, time * 60, 0, null)
      }
      ball.position.set(run ? 0.78 : 0.32, 0.17, 0.34)
    }
    renderer.setViewport(rect.left, innerHeight - rect.bottom, trio ? innerWidth : rect.width, rect.height)
    renderer.render(world, camera)
    renderer.setViewport(0, 0, innerWidth, innerHeight)
  }
}
