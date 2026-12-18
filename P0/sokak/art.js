import * as T from 'three'
import { texture } from '../src/coast.js'
export const vec = (x, y, z) => new T.Vector3(x, y, z)
export const pi = Math.PI
export const rand =
  (seed = 401) =>
  (lo = 0, hi = 1) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return lo + (seed / 4294967296) * (hi - lo)
  }
export const sample = (r, list) => list[Math.floor(r(0, list.length))]
export const paint = (hex, lum = 1) => new T.Color(hex).multiplyScalar(lum)
export function geo(pos, idx, colors, uv) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  if (colors) g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  if (idx) g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
export function show(parent, g, m, cast = false, receive = true) {
  const mesh = new T.Mesh(g, m)
  mesh.castShadow = cast
  mesh.receiveShadow = receive
  parent.add(mesh)
  return mesh
}

export async function importStreet() {
  const bin = Uint8Array.from(atob(__MAHALLE__), (c) => c.charCodeAt(0))
  const stream = new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))
  const buffer = await new Response(stream).arrayBuffer()
  const data = new DataView(buffer)
  const models = {}
  const linear = Uint8Array.from({ length: 256 }, (_, v) =>
    Math.round(new T.Color().setRGB(v / 255, 0, 0, T.SRGBColorSpace).r * 255),
  )
  let off = 0
  while (off < buffer.byteLength) {
    const name = new TextDecoder().decode(new Uint8Array(buffer, off, 16)).replaceAll('\0', '')
    const n = data.getUint32(off + 16, true),
      count = data.getUint32(off + 20, true)
    off += 24
    const arr = new Float32Array(3 * n),
      norm = new Int8Array(n * 3),
      colors = new Uint8Array(n * 3)
    for (let i = 0; i < n; i++, off += 12)
      for (let j = 0; j < 3; j++) {
        arr[3 * i + j] = data.getInt16(off + j * 2, true) / 1000
        norm[3 * i + j] = data.getInt8(off + 6 + j)
        colors[3 * i + j] = linear[data.getUint8(off + 9 + j)]
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(arr, 3))
    g.setAttribute('normal', new T.BufferAttribute(norm, 3, true))
    g.setAttribute('color', new T.BufferAttribute(colors, 3, true))
    g.setIndex(new T.BufferAttribute(new Uint32Array(buffer, off, count), 1))
    off += count * 4
    models[name] = g
  }
  return models
}

export function grain() {
  const rnd = rand()
  const map = texture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#ececec'
    ctx.fillRect(0, 0, w, h)
    for (const size of [64, 24, 8, 3, 1]) {
      for (let j = 0; j < (2 * w * h) / (size * size); j++) {
        ctx.fillStyle = rnd() < 0.5 ? '#0000000b' : '#ffffff3d'
        const x = rnd(0, w),
          y = rnd(0, h)
        for (const dx of [0, -w])
          for (const dy of [0, -h]) {
            ctx.beginPath()
            ctx.arc(x + dx + size * 0.55, y + dy + size * 0.55, rnd(0.24, 0.67) * size, 0, 2 * pi)
            ctx.fill()
          }
      }
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}
// Sample plaster and stone in world coordinates so the scale stays in metres.
export function mineral(map, vertexColors = false) {
  const m = new T.MeshStandardMaterial({ vertexColors, roughness: 0.9 })
  m.onBeforeCompile = (s) => {
    s.uniforms.patina = { value: map }
    s.vertexShader =
      'varying vec3 surfacePos; varying vec3 localPos;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
      #include <project_vertex>
      localPos=transformed;
      vec4 sw=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        sw=instanceMatrix*sw;
      #endif
      surfacePos=(modelMatrix*sw).xyz;
    `,
      )
    s.fragmentShader =
      'uniform sampler2D patina; varying vec3 surfacePos; varying vec3 localPos;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec2 q=surfacePos.xz+vec2(.71,1.0)*surfacePos.y;
      float marks=texture2D(patina,q*.46).r;
      float large=texture2D(patina,q*.128).r;
      float dry=texture2D(patina,q*vec2(1.8,.23)).r;
      diffuseColor.rgb *= clamp(-.14+.83*marks+.67*large,.62,1.17);
      #ifndef USE_INSTANCING
        float weather = (1.-smoothstep(.14,1.18,localPos.y+dry*.63-.39));
        float eave = smoothstep(2.46,3.04,mod(localPos.y,3.05));
        diffuseColor.rgb *= 1.-vec3(.13,.23,.26)*weather-.22*eave;
        float glass=step(diffuseColor.r*1.75,diffuseColor.b)*step(diffuseColor.g,.311);
        float shimmer=sin(surfacePos.y*4.+q.x*5.+q.y*.85+cameraPosition.x*.16-cameraPosition.z*.13);
        diffuseColor.rgb+=glass*smoothstep(.54,.92,shimmer)*vec3(.025,.048,.054);
      #endif
    `,
      )
  }
  return m
}
export function workshop(scene, map) {
  const buckets = new Map(),
    obj = new T.Object3D()
  const matte = mineral(map)
  const forms = {
    block: new T.BoxGeometry(),
    stone: new T.DodecahedronGeometry(0.55),
    ball: new T.SphereGeometry(0.5, 8, 6),
    rod: new T.CylinderGeometry(0.5, 0.5, 1, 8),
    pot: new T.CylinderGeometry(0.5, 0.325, 1, 12),
    tip: new T.ConeGeometry(0.5, 1, 12),
    ring: new T.TorusGeometry(0.46, 0.04, 6, 16).rotateX(pi / 2),
  }
  function add(type, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, shadows = true) {
    obj.position.set(x, y, z)
    obj.scale.set(w, h, d)
    if (rx.isQuaternion) obj.quaternion.copy(rx)
    else obj.rotation.set(rx, ry, rz, 'YXZ')
    obj.updateMatrix()
    const key =
      type + ':' + shadows + ':' + (shadows ? Math.floor(-z / 30) + ':' + Math.floor(x / 42) : 'far')
    if (!buckets.has(key)) buckets.set(key, { g: forms[type], shadows, list: [] })
    buckets.get(key).list.push([obj.matrix.clone(), paint(c)])
  }
  function pole(color, a, b, r, cast = true) {
    const mid = a.clone().lerp(b, 0.5),
      dir = b.clone().sub(a)
    const len = dir.length()
    add(
      'rod',
      color,
      ...mid.toArray(),
      r * 2,
      len,
      r * 2,
      new T.Quaternion().setFromUnitVectors(vec(0, 1, 0), dir.normalize()),
      0,
      0,
      cast,
    )
  }
  function finish() {
    for (const { g, list, shadows } of buckets.values()) {
      const mesh = new T.InstancedMesh(g, matte, list.length)
      mesh.castShadow = mesh.receiveShadow = shadows
      list.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, color)
      })
      scene.add(mesh)
    }
    buckets.clear()
  }
  return { add, pole, finish }
}
