import * as T from 'three'
import { wardrobe } from './wardrobe.js'
import { starter } from '../src/career.ts'
import { athlete } from '../src/view.js'
import { stalls } from './quarter.js'
import { ease } from './plan.js'
import { fisher, level, terraces, ground } from './route.js'
import { vec, show } from './art.js'

function customer(scene, index, sign, color, cut) {
  const table = terraces[index]
  const group = new T.Group()
  group.position.set(table.x, level(table.s), -table.s + sign * 0.99)
  scene.add(group)
  const actor = athlete(group, 1, {
    ...starter,
    casual: true,
    street: true,
    cut,
    hair: cut,
    skin: index % 2,
    localColor: color,
    streetWear: wardrobe(2 + index + (sign > 0 ? 1 : 0), false, index === 2 ? 21 : sign === 1 ? 19 : 20),
  })
  return (time, camera) => {
    group.visible = group.position.distanceToSquared(camera.position) < 27 * 27
    if (!group.visible) return
    const look = 0.26 * Math.sin(time * 1.26 + index + sign)
    actor(
      { x: 0, z: 0, face: { x: 0, z: -sign }, sit: 1, look, guard: 0, step: 0, v: { x: 0, z: 0 } },
      time * 60,
      0,
      null,
    )
  }
}
function fisherman(scene) {
  const group = new T.Group()
  const { x, s } = fisher
  group.position.set(x, level(s), -s)
  scene.add(group)
  const actor = athlete(group, 4, {
    ...starter,
    role: 'skipper',
    streetWear: wardrobe(4, false, 22),
    gender: 1,
    street: true,
    casual: true,
    hair: 0,
  })
  const rod = show(
    group,
    new T.CylinderGeometry(0.008, 0.023, 3.42, 8),
    new T.MeshStandardMaterial({ color: '#704529' }),
    true,
  )
  const lineGeo = new T.BufferGeometry().setFromPoints([vec(), vec()])
  group.add(
    new T.Line(lineGeo, new T.LineBasicMaterial({ color: '#f5f0c8', transparent: true, opacity: 0.68 })),
  )
  const float = show(group, new T.SphereGeometry(0.063, 8, 6), new T.MeshBasicMaterial({ color: '#ff6425' }))
  const up = vec(0, 1, 0)
  return (time, camera) => {
    group.visible = group.position.distanceToSquared(camera.position) < 34 * 34
    if (!group.visible) return
    const hands = actor(
      {
        x: 0,
        z: 0,
        face: { x: 0, z: -1 },
        step: 0,
        guard: 0,
        look: 0.23 * Math.sin(time * 0.817),
        fishing: true,
        v: { x: 0, z: 0 },
      },
      time * 60,
      0,
      null,
    )
    const wrist = group.worldToLocal(hands)
    const dir = vec(0.06, 0.43 + 0.032 * Math.sin(time * 1.36), -1).normalize()
    rod.position.copy(wrist).addScaledVector(dir, 1.46)
    rod.quaternion.setFromUnitVectors(up, dir)
    const end = wrist.addScaledVector(dir, 3.17)
    float.position.set(
      0.21,
      0.068 - level(s) + 0.026 * Math.sin(time * 3.1),
      -4.1 + 0.1 * Math.cos(time * 1.3),
    )
    const p = lineGeo.attributes.position
    p.setXYZ(0, end.x, end.y, end.z)
    p.setXYZ(1, ...float.position.toArray())
    p.needsUpdate = true
  }
}
function keeper(scene, stall, i) {
  const { x, s, yaw } = stall
  const group = new T.Group()
  const face = { x: Math.sin(yaw), z: Math.cos(yaw) }
  group.position.set(x - face.x * 0.22, ground(x, s) + 0.123, -s - face.z * 0.22)
  group.scale.setScalar([1.068, 1.022, 1.093, 1.044][i])
  scene.add(group)
  const actor = athlete(group, 1 + i, {
    ...starter,
    street: true,
    casual: true,
    localColor: ['#31828b', '#b94d34', '#84723a', '#9f4953'][i],
    hair: [1, 0, 2, 1][i],
    skin: [1, 2, 0, 1][i],
    cut: i % 3,
    streetWear: wardrobe([3, 4, 0, 1][i], false, 27 + i),
  })
  return (time, camera, player) => {
    group.visible = group.position.distanceToSquared(camera.position) < 32 * 32
    if (!group.visible) return
    const dx = player.x - x,
      dz = s - player.s
    const front = dx * face.x + dz * face.z,
      side = dx * face.z - dz * face.x
    const attention = ease(5.4, 2.1, Math.hypot(dx, dz)) * ease(0.1, 0.83, front)
    const look =
      0.11 * Math.sin(time * 1.22 + i * 2) +
      attention * T.MathUtils.clamp(Math.atan2(side, front), -0.62, 0.62)
    actor(
      { x: 0, z: 0, face, step: 0, tending: true, attention, look, guard: 0, v: { x: 0, z: 0 } },
      time * 60 + 118 * i,
      0,
      null,
    )
  }
}
export function neighboursAtRest(scene) {
  const locals = [
    customer(scene, 0, 1, '#436e93', 1),
    customer(scene, 0, -1, '#b65f41', 2),
    customer(scene, 2, 1, '#a84046', 0),
    fisherman(scene),
    ...stalls.map((stall, i) => keeper(scene, stall, i)),
  ]
  return (t, camera, player) => locals.forEach((animate) => animate(t, camera, player))
}
