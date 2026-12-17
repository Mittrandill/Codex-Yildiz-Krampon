import { neighborhood } from './neighborhood.js'
import * as T from 'three'
import fountain from '../assets/coast/fountain.json' with { type: 'json' }
import { town } from './life.ts'
import { trees } from './square.ts'
import { materials, yard, cutaway } from './yard.js'
import { paving } from './surfaces.js'
import { street } from './street.js'
import { bay } from './bay.js'

const cameraRise = 12.5,
  cameraRun = 20

function marble() {
  const pos = [],
    rgb = []
  const { faces, points, colors } = fountain
  const palette = colors.map((s) => new T.Color('#' + s))
  for (let i = 0; i < faces.length; i += 4) {
    for (let k = i; k < i + 3; k++) {
      const a = faces[k] * 3
      pos.push(points[a] / 1000, points[a + 1] / 1000, points[a + 2] / 1000)
      rgb.push(...palette[faces[i + 3]].toArray())
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  g.computeVertexNormals()
  return new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }))
}

function spring(root) {
  const { x, z } = town.find((p) => p.id === 'water')
  const m = marble()
  m.position.set(x, 0, z)
  m.receiveShadow = m.castShadow = true
  root.add(m)
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshBasicMaterial({ color: '#abfcf4' }),
    60,
  )
  const matrix = new T.Matrix4()
  drops.position.set(x, 0, z)
  root.add(drops)
  const fade = cutaway([m], 0.26)
  const behind = (o) => o && Math.abs(o.x - x) < 1.13 && o.z < z - 0.86 && o.z > z - 2.17
  return (t, w, map) => {
    const blocked = !map && !!(behind(w) || behind(w.square.ball))
    fade(blocked)
    drops.visible = !blocked
    for (let i = 0; i < drops.count; i++) {
      const a = (Math.floor(i / 10) * Math.PI) / 3,
        u = (i * 0.1 + t * 1.23) % 1,
        r = 0.425 + 0.314 * u
      matrix
        .makeScale(0.017, 0.03 + u * 0.07, 0.017)
        .setPosition(Math.cos(a) * r, 1.339 + 0.085 * u - 0.917 * u * u, Math.sin(a) * r)
      drops.setMatrixAt(i, matrix)
    }
    drops.instanceMatrix.needsUpdate = true
  }
}

function orange(root, mats, p, tree) {
  const { x, z } = p
  const canopy = new T.Group(),
    oranges = new T.Group(),
    drop = new T.Group()
  const ground = yard(root, mats)
  ground.cylinder('#9b7351', x, 0.078, z, p.w * 0.5, 0.16)
  ground.cylinder('#697136', x, 0.163, z, p.w * 0.44, 0.038)
  ground.pole('#73432d', [x, 0.135, z], [x - 0.086, 1.28, z + 0.072], 0.173, true)
  ground.finish()
  const foliage = mats.plain.clone()
  foliage.side = T.DoubleSide
  foliage.forceSinglePass = true
  const b = yard(canopy, { ...mats, plain: foliage }, 78 + tree * 910)
  const fruit = yard(oranges, mats),
    fallen = yard(drop, mats)
  function citrus(b, x, y, z, r) {
    b.oval('#fa831b', x, y, z, r, r * 1.04, r)
    b.leaf('#68813e', x + 0.039, y + r, z, 0.044, 0.094, 0.026, 0, 0.2, -0.789)
  }
  const { pole, pick, oval, range, rnd, blade } = b
  for (let j = 0; j < 12; j++) {
    const a = j * 2.4,
      d = 0.94 * Math.sqrt(j / 12)
    const u = d * Math.sin(a),
      v = d * Math.cos(a)
    const h = 2.943 - 0.834 * d + range(-0.233, 0.228)
    pole('#785033', [-0.084, 1.125, 0.067], [u, h, v], 0.078, true)
    oval(pick(['#476729', '#365824', '#355722']), u, h, v, 0.538, 0.45, 0.533)
    for (let i = 0; i < 154; i++) {
      const f = range(-1, 1),
        s = i * 2.4,
        r = Math.sqrt(1 - f * f) * range(0.459, 0.71)
      const col = pick(
        f > 0.26
          ? ['#869d3a', '#a2af39', '#648934']
          : f < -0.38
            ? ['#395a2e', '#396430', '#52772b']
            : ['#518234', '#7c972b', '#537325'],
      )
      blade(
        col,
        u + Math.sin(s) * r,
        h + 0.538 * f,
        v + Math.cos(s) * r,
        0.078,
        range(0.127, 0.214),
        0.078,
        -1.33 + f * 0.65,
        s + range(-0.72, 0.72),
        range(-1.5, 1.5),
      )
    }
    if (j > 3)
      for (let k = 0; k < 4; k++) {
        citrus(
          fruit,
          u + Math.sin(a + k * 0.73 - 0.949) * 0.65,
          h + range(-0.39, 0.327),
          v + Math.cos(a + k * 0.73 - 0.949) * 0.65,
          0.116,
        )
      }
  }
  for (let i = 0; i < 28; i++) {
    const a = rnd() * Math.PI * 2
    ground.leaf(
      pick(['#73843a', '#a3a13e']),
      x + 0.326 * Math.sin(a),
      0.245,
      z + 0.326 * Math.cos(a),
      0.058,
      0.179,
      0.046,
      0.742,
      a,
    )
  }
  ground.finish()
  citrus(fallen, 0, 0, 0, 0.171)
  fallen.finish()
  const fadeLeaves = cutaway(b.finish(), 0.204)
  fruit.finish()
  root.add(canopy, drop)
  canopy.add(oranges)
  canopy.position.set(x, 0, z)
  const glow = new T.Mesh(new T.RingGeometry(0.227, 0.259, 32), new T.MeshBasicMaterial({ color: '#fff5a1' }))
  root.add(glow)
  glow.rotation.x = -Math.PI / 2
  return (w, time, map, height) => {
    const d = w.square.drops.find((d) => d.tree === tree)
    // Compare the projected vertical span of the player or ball with an
    // ellipse around the leaves. The same x can also be clear of the crown.
    const behind = (o, low, high) => {
      if (!o || o.z > z + 0.26) return false
      const center = 2.41 - ((z - o.z) * cameraRise) / cameraRun
      const dy = center - T.MathUtils.clamp(center, low, high)
      return ((o.x - x) / 1.72) ** 2 + (dy / 1.16) ** 2 < 1
    }
    const fade = !map && (behind(w, 0.035, 1.68) || behind(w.square.ball, height - 0.17, height + 0.17))
    fadeLeaves(fade)
    oranges.visible = !fade && !w.square.picked.includes(tree)
    drop.visible = !!d
    glow.visible = d?.age >= 0.7
    canopy.position.x = x
    if (d) {
      const u = Math.min(1, d.age / 0.7)
      canopy.position.x += 0.097 * Math.sin(23 * u) * (1 - u)
      drop.position.set(x + u * (d.x - x), 0.174 + 2.312 * (1 - u * u), z + u * (d.z - z))
      glow.position.set(d.x, 0.021, d.z)
      glow.scale.setScalar(1 + 0.1 * Math.sin(5 * time))
    }
  }
}

export function harbor(root, workshop) {
  const mats = materials()
  const floor = new T.Mesh(
    new T.PlaneGeometry(30, 10),
    new T.MeshStandardMaterial({ map: paving(), roughness: 0.96 }),
  )
  floor.position.set(0, -0.003, -0.25)
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  root.add(floor)
  const main = street(root, mats, workshop)
  const lanes = neighborhood(root, mats)
  const sea = bay(root, mats)
  const spray = spring(root)
  const orchard = trees.map((p, i) => orange(root, mats, p, i))
  return {
    camera(camera, w, focus) {
      const ratio = innerWidth / innerHeight
      const height = Math.min(11.34, Math.max(7.9, 13.95 / ratio), 29 / ratio) - 0.49 * focus
      const cz = w.z - 0.86 - 0.85 * focus
      camera.aspect = ratio
      camera.fov = (2 * Math.atan(height / (2 * Math.hypot(cameraRun, cameraRise))) * 180) / Math.PI
      camera.position.set(w.x, cameraRise, cz + cameraRun)
      camera.lookAt(w.x, 0, cz)
    },
    update(w, time, overview, rest, height) {
      main(w)
      lanes(w, time)
      sea(time, w, overview || !!rest)
      spray(time, w, overview)
      for (const update of orchard) update(w, time, overview, height)
    },
  }
}
