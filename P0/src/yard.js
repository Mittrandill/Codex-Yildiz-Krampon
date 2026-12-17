import * as T from 'three'
import { brush, lime, oak, pantiles, grass } from './surfaces.js'

// Store a single indexed mesh per material and independently animated object.
// Dimensions and UVs are in metres, so a post and a door share the grain scale.
const cube = new T.BoxGeometry()
const round = new T.SphereGeometry(1, 8, 5)
const sprig = new T.SphereGeometry(1, 4, 2)
// An orange leaf has a slightly raised central vein and drooping tip.
const blade = new T.BufferGeometry()
blade.setAttribute(
  'position',
  new T.Float32BufferAttribute(
    [
      0, -1, -0.22, -0.9, -0.32, 0, -0.72, 0.48, -0.12, 0, 1, -0.59, 0.76, 0.44, -0.12, 1, -0.28, 0, 0, -0.12,
      0.51,
    ],
    3,
  ),
)
blade.setIndex([6, 1, 0, 6, 2, 1, 6, 3, 2, 6, 4, 3, 6, 5, 4, 6, 0, 5])
blade.computeVertexNormals()
const post = new T.CylinderGeometry(1, 1, 1, 10)
const tapered = new T.CylinderGeometry(0.76, 1, 1, 9)
const pot = new T.CylinderGeometry(1, 0.71, 1, 12)
const up = new T.Vector3(0, 1, 0)
export function materials() {
  const make = (map = null) => new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.94 })
  return {
    plain: make(),
    lime: make(lime()),
    board: make(oak()),
    tile: make(pantiles()),
    meadow: make(grass()),
  }
}
export function yard(root, mats, seed = 37) {
  const { rnd, range, pick } = brush(seed)
  const buckets = new Map()
  const matrix = new T.Matrix4(),
    normal = new T.Matrix3(),
    dir = new T.Vector3(),
    pt = new T.Vector3()
  const rgb = new T.Color(),
    q = new T.Quaternion(),
    scale = new T.Vector3(),
    angles = new T.Euler()
  function put(shape, mat, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, rot = null) {
    if (!buckets.has(mat)) buckets.set(mat, { positions: [], normals: [], colors: [], indices: [], uv: [] })
    const { positions, normals, colors, indices, uv } = buckets.get(mat)
    const base = positions.length / 3
    const a = shape.attributes
    matrix.compose(pt.set(x, y, z), rot ?? q.setFromEuler(angles.set(rx, ry, rz, 'YXZ')), scale.set(w, h, d))
    normal.getNormalMatrix(matrix)
    rgb.set(color)
    for (let i = 0; i < a.position.count; i++) {
      pt.fromBufferAttribute(a.position, i).applyMatrix4(matrix)
      dir.fromBufferAttribute(a.normal, i).applyMatrix3(normal).normalize()
      positions.push(pt.x, pt.y, pt.z)
      normals.push(dir.x, dir.y, dir.z)
      const t =
        0.95 +
        Math.min(0.18, Math.max(-0.24, ((pt.y - y) / h) * (shape === round || shape === sprig ? 0.31 : 0.16)))
      colors.push(rgb.r * t, rgb.g * t, rgb.b * t)
      if (mat.map) {
        const u = a.uv.getX(i),
          v = a.uv.getY(i)
        const width = Math.abs(a.normal.getX(i)) > 0.5 ? d : w
        const height = Math.abs(a.normal.getY(i)) > 0.5 ? d : h
        if (mat === mats.board && height > width) uv.push(v * height * 0.6 + x, u * width * 1.2 + z)
        else if (mat === mats.tile) uv.push((u * width) / 1.92, (v * height) / 2.6)
        else if (mat === mats.meadow) uv.push((u * width) / 5, (v * height) / 5)
        else uv.push(u * width * 0.55 + x, v * height * (mat === mats.board ? 1.2 : 0.55) + z)
      }
    }
    for (const j of shape.index.array) indices.push(base + j)
  }
  function finish(shadows = true) {
    const meshes = []
    for (const [mat, b] of buckets) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(b.positions, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(b.normals, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(b.colors, 3))
      if (mat.map) g.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2))
      g.setIndex(b.indices)
      const part = new T.Mesh(g, mat)
      part.receiveShadow = true
      part.castShadow = shadows
      root.add(part)
      meshes.push(part)
    }
    buckets.clear()
    return meshes
  }
  function pole(col, a, b, r = 0.03, taper = false) {
    const axis = dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const h = axis.length()
    q.setFromUnitVectors(up, axis.normalize())
    put(
      taper ? tapered : post,
      mats.plain,
      col,
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      r,
      h,
      r,
      0,
      0,
      0,
      q,
    )
  }
  const solid =
    (shape, m = mats.plain) =>
    (...args) =>
      put(shape, m, ...args)
  const cylinder = (c, x, y, z, r, h, flare = false) =>
    put(flare ? pot : post, mats.plain, c, x, y, z, r, h, r)
  return {
    root,
    mats,
    rnd,
    range,
    pick,
    finish,
    put,
    pole,
    cylinder,
    box: solid(cube),
    stone: solid(cube, mats.lime),
    board: solid(cube, mats.board),
    tiles: solid(cube, mats.tile),
    grass: solid(cube, mats.meadow),
    oval: solid(round),
    leaf: solid(sprig),
    blade: solid(blade),
  }
}

// Draw just the foremost surface of a faded object. Otherwise dozens of
// individually translucent leaves still obscure the player behind a tree.
export function cutaway(parts, opacity) {
  const prepass = new T.MeshBasicMaterial({
    colorWrite: false,
    transparent: true,
    depthWrite: true,
    side: T.DoubleSide,
    forceSinglePass: true,
  })
  const masks = parts.map((part) => {
    const mask = new T.Mesh(part.geometry, prepass)
    mask.visible = false
    mask.renderOrder = 2
    part.renderOrder = 3
    part.add(mask)
    return mask
  })
  let faded = false
  return (active) => {
    if (active === faded) return
    faded = active
    masks.forEach((mask) => (mask.visible = active))
    for (const { material } of parts) {
      material.transparent = active
      material.opacity = active ? opacity : 1
      material.depthWrite = !active
      material.needsUpdate = true
    }
  }
}
