import * as T from 'three'
import { geo, paint } from './art.js'
import { ground } from './route.js'
import { ease } from './plan.js'

// Local +Z is the beak. Wings pivot at the shoulders, independently of the
// pecking motion. The whole flock shares a body mesh and a paired wing mesh.
function plumage(parts) {
  const sphere = new T.SphereGeometry(1, 9, 6)
  const vertices = sphere.attributes.position
  const pos = [],
    indices = [],
    colors = []
  for (const [color, x, y, z, w, h, d, tilt = 0] of parts) {
    const start = pos.length / 3
    const tint = paint(color),
      c = Math.cos(tilt),
      s = Math.sin(tilt)
    for (let j = 0; j < vertices.count; j++) {
      const dy = h * vertices.getY(j),
        dz = d * vertices.getZ(j)
      pos.push(x + w * vertices.getX(j), y + c * dy - s * dz, z + c * dz + s * dy)
      colors.push(tint.r, tint.g, tint.b)
    }
    for (const i of sphere.index.array) indices.push(start + i)
  }
  return geo(pos, indices, colors)
}

const patches = [
  [-36.61, -18.83, -30.8, -19.75],
  [-57.06, -23.45, -63.52, -21.39],
  [0.49, 46.98, -0.78, 52.72],
]
export function pigeons(scene) {
  const flock = []
  for (const [x, s, u, v] of patches) {
    for (const [i, [a, b]] of [
      [-0.67, 0.34],
      [0.61, 0.58],
      [0.24, -0.62],
      [-0.18, 0.01],
    ].entries()) {
      const sites = [
        { x: x + a, s: s + b },
        { x: u + b, s: v - a },
      ]
      flock.push({
        sites,
        side: i === 2 ? 1 : 0,
        start: null,
        phase: 1.71 * flock.length,
        angle: i * 2.45,
        duration: 1.09 + 0.092 * i,
      })
    }
  }
  const material = new T.MeshLambertMaterial({ vertexColors: true })
  function batch(parts, n) {
    const mesh = new T.InstancedMesh(plumage(parts), material, n)
    mesh.castShadow = mesh.receiveShadow = true
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
    return mesh
  }
  const body = batch(
    [
      ['#445063', 0, 0.019, -0.172, 0.064, 0.019, 0.118, 0.12],
      ['#a1abba', 0, 0.013, -0.022, 0.089, 0.084, 0.151, -0.16],
      ['#4a6369', 0, 0.077, 0.074, 0.065, 0.09, 0.067, -0.38],
      ['#418987', 0, 0.105, 0.088, 0.061, 0.029, 0.055, -0.42],
      ['#384456', 0, 0.146, 0.115, 0.054, 0.055, 0.058],
      ['#dbab59', 0, 0.142, 0.18, 0.019, 0.013, 0.039, 0.15],
      ...[-1, 1].flatMap((d) => [
        ['#201d1a', d * 0.047, 0.155, 0.137, 0.011, 0.011, 0.012],
        ['#c26942', d * 0.034, -0.077, 0, 0.008, 0.041, 0.009],
        ['#d98154', d * 0.034, -0.111, 0.021, 0.014, 0.008, 0.035],
      ]),
    ],
    flock.length,
  )
  const wings = batch(
    [
      ['#4c5667', 0, -0.025, -0.094, 0.019, 0.071, 0.135, 0.23],
      ['#aab3bf', 0, -0.019, -0.02, 0.032, 0.066, 0.132, 0.14],
      ['#333f56', 0, -0.027, -0.083, 0.032, 0.059, 0.017, 0.4],
      ['#434758', 0, -0.035, -0.119, 0.028, 0.052, 0.016, 0.4],
    ],
    flock.length * 2,
  )
  const root = new T.Object3D(),
    wing = new T.Object3D()
  const near = (site, p, r) => (site.x - p.x) ** 2 + (site.s - p.s) ** 2 < r * r
  return (time, player, people) => {
    let count = 0
    for (const bird of flock) {
      const { sites, phase, duration } = bird
      let here = sites[bird.side],
        there = sites[1 - bird.side]
      if (!near(here, player, 33)) continue
      if (bird.start === null && (near(here, player, 1.94) || people.some((p) => near(here, p, 1.18))))
        bird.start = time
      let k = bird.start === null ? 0 : (time - bird.start) / duration
      if (k >= 1) {
        bird.start = null
        bird.landed = time
        bird.side = 1 - bird.side
        here = there
        k = 0
      }
      const flight = Math.sin(k * Math.PI)
      const f = k * 0.66 + 0.34 * ease(0, 1, k)
      const x = here.x + (there.x - here.x) * f,
        s = here.s + (there.s - here.s) * f
      const yaw = k
        ? Math.atan2(there.x - here.x, here.s - there.s)
        : phase + 0.49 * Math.sin(time * 1.7 + phase)
      const diff = yaw - bird.angle
      bird.angle +=
        Math.atan2(Math.sin(diff), Math.cos(diff)) *
        (k ? ease(0, 0.16, k) : ease(0, 0.54, time - (bird.landed ?? -1)))
      const dip = k ? 0 : 0.8 * Math.max(0, Math.cos(time * 4.4 + phase)) ** 6
      root.position.set(
        x,
        ground(x, s) + 0.119 - 0.11 * (1 - Math.cos(dip)) + flight * (1.86 + 0.34 * Math.cos(phase)),
        -s,
      )
      root.rotation.set(dip - 0.25 * flight, bird.angle, 0, 'YXZ')
      root.updateMatrix()
      body.setMatrixAt(count, root.matrix)
      const span = ease(0, 0.19, flight)
      for (const d of [-1, 1]) {
        wing.position.set(0.065 * d, 0.054, 0.014)
        wing.rotation.set(
          0,
          -d * 1.28 * span,
          d * span * (0.74 + Math.sin(k * duration * 39 + phase) * 0.93),
          'YZX',
        )
        wing.updateMatrix()
        wings.setMatrixAt(2 * count + (d > 0 ? 1 : 0), wing.matrix.premultiply(root.matrix))
      }
      count++
    }
    body.count = count
    wings.count = 2 * count
    body.instanceMatrix.needsUpdate = wings.instanceMatrix.needsUpdate = true
  }
}
