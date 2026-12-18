import * as T from 'three'
import { paint, show, geo, vec, pi, rand, sample } from './art.js'

const noise = `
  float hash(vec2 p) {
    vec3 q=fract(p.xyx*.1031);
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 p) {
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
  }
  float fbm(vec2 p) {
    float t=0.,k=.52;
    for(int i=0;i<6;i++){
      t+=k*noise(p);
      p=mat2(1.65,1.25,-1.25,1.65)*p+vec2(7.4,3.7);
      k*=.5;
    }
    return t;
  }
`
const vertexShader = `
  varying vec3 world;
  void main(){
    world=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`
const end = `
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
function sky(scene, clock) {
  const dome = show(
    scene,
    new T.SphereGeometry(640, 48, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { clock },
      vertexShader,
      fragmentShader:
        noise +
        `
      varying vec3 world;
      uniform float clock;
      void main(){
        vec3 dir=normalize(world-cameraPosition);
        float y=clamp(dir.y,0.,1.);
        float sun=clamp(dot(dir,normalize(vec3(.81,.58,-.32))),0.,1.);
        vec3 color=mix(vec3(.99,.847,.622),vec3(.096,.465,.844),smoothstep(-.052,.166,y));
        color=mix(color,vec3(.032,.19,.52),smoothstep(.13,.64,y));
        if(dir.y>0.){
          vec2 q=dir.xz/(y+.29)*2.66+vec2(clock*.009,0.);
          float base=fbm(q*.66)+.13*fbm(q*3.1);
          float cloud=smoothstep(.59,.675,base);
          vec3 light=mix(vec3(1.22,1.07,.86),vec3(.57,.68,.82),smoothstep(.564,.79,base+y*.03));
          color=mix(color,light,cloud*smoothstep(.018,.136,y));
          color+=vec3(.36,.24,.11)*pow(sun,7.)+vec3(1.,.66,.29)*pow(sun,65.)+vec3(4.)*pow(sun,2300.);
        }
        gl_FragColor=vec4(color,1.);
      ` +
        end,
    }),
    false,
    false,
  )
  dome.renderOrder = 1
}

function landscape(scene, art, models, material) {
  const r = rand(52)
  // Layered pine ridges, distant islands and pale villages along the opposite shore.
  function hill(x, z, rx, rz, peak, seed, far = false) {
    const pos = [],
      idx = [],
      cols = []
    const rings = far ? 14 : 26,
      sides = far ? 50 : 82
    const at = (i, j) => 1 + (i - 1) * sides + (j % sides)
    pos.push(x, peak, z)
    cols.push(...paint('#889167').toArray())
    for (let i = 1; i <= rings; i++)
      for (let j = 0; j < sides; j++) {
        const a = (2 * pi * j) / sides,
          t = i / rings
        const u = rx * t * Math.sin(a),
          v = rz * t * Math.cos(a)
        const f =
          0.57 * Math.sin(0.117 * u + 0.045 * v + seed) +
          0.34 * Math.sin(0.084 * v + seed + 0.22 * u) +
          0.18 * Math.sin(0.39 * v - 0.35 * u) +
          0.089 * r(-1, 1)
        const y = (1 - t * t) * (1 + 0.4 * f * Math.min(1, 8 * t)) * peak - 3.4
        // Sink the toe of the western ridge where it meets the excavated cave.
        const cut = seed === 38 && x + u > -135 && z + v < -82
        pos.push(x + u, cut ? Math.min(-0.54, y) : y, z + v)
        const k = at(i, j),
          l = at(i, j + 1)
        if (i === 1) idx.push(0, k, l)
        else idx.push(k - sides, k, l, l, l - sides, k - sides)
        const col = far
          ? '#67788b'
          : y < 1.32
            ? '#bba891'
            : f < -0.38
              ? '#b2a37b'
              : y > peak * 0.79
                ? '#829067'
                : '#51724e'
        cols.push(...paint(col, r(0.76, 1.06)).toArray())
      }
    return show(
      scene,
      geo(pos, idx, cols),
      new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide }),
      false,
      false,
    )
  }
  hill(-172, -44, 53, 78, 50, 38)
  hill(-39, 109, 142, 66, 39, 52)
  for (let i = 0; i < 16; i++) {
    const a = i * 0.393
    hill(274 * Math.sin(a), -60 + 273 * Math.cos(a), r(80, 150), r(67, 107), r(19, 41), i, true)
  }
  const island = hill(-84, -205, 114, 57, 20, 3)
  hill(142, -134, 54, 68, 16, 7)
  hill(72, -242, 57, 51, 19, 1)
  hill(46, 1, 35, 45, 11, 8)
  // Seat each distant village on the actual triangulated hill.
  const survey = new T.Raycaster(vec(), vec(0, -1, 0))
  const plots = []
  for (let i = 0; i < 132; i++) {
    const x = r(-112, -18),
      z = r(-194, -163),
      w = r(3.15, 5.36)
    if (plots.some((h) => Math.abs(h.x - x) < (h.w + w) * 0.53 && Math.abs(h.z - z) < (h.w + w) * 0.53))
      continue
    survey.ray.origin.set(x, 42, z)
    const base = survey.intersectObject(island, false)[0]?.point.y
    if (!(base > 3.65)) continue
    plots.push({ x, z, w })
    const y = base + r(2.69, 4.57)
    art.add('block', sample(r, ['#fff1d4', '#fffdf6', '#efba83']), x, y - 3, z, w, 6, w, 0, 0, 0, false)
    for (const side of [-1, 1]) {
      art.add(
        'block',
        '#c47146',
        x + w * 0.25 * side,
        y + 0.31,
        z,
        w * 0.61,
        0.28,
        w + 0.2,
        0,
        0,
        -0.32 * side,
        false,
      )
      for (const k of [0, 1])
        art.add(
          'block',
          '#384c55',
          x + side * w * 0.21,
          y - 1.12 - k * 2.13,
          z + w * 0.51,
          0.65,
          1.27,
          0.16,
          0,
          0,
          0,
          false,
        )
    }
    art.add('stone', '#929157', x, base - 2.49, z, w * 2.14, 5.63, w * 2.21, 0, 0, 0, false)
    art.add('ball', '#35542e', x + 3, y - 1.37, z + 2, 1.56, 7, 1.6, 0, 0, 0, false)
  }
  // A narrow outcrop with the light marking the entrance to the harbour.
  const light = show(scene, models.fener, material, true)
  light.position.set(23, 2.9, -149)
  light.rotation.y = -0.47
  for (let i = 0; i < 118; i++) {
    const a = r(0, 2 * pi),
      d = Math.sqrt(r()),
      y = -0.65 + (1 - d) * 0.42
    art.add(
      'stone',
      sample(r, ['#756e65', '#938578', '#d6bfa4', '#a59575']),
      23 + Math.cos(a) * 11 * d,
      y,
      -149 + Math.sin(a) * 8 * d,
      r(3, 6),
      r(3, 5),
      r(3, 7),
      r(),
      a,
      0.14,
      false,
    )
  }
}

function sailboat(scene, x, z, k, angle) {
  const boat = new T.Group()
  scene.add(boat)
  boat.position.set(x, 0, z)
  boat.rotation.y = angle
  boat.scale.setScalar(k)
  const pos = [],
    cols = []
  function face(color, a, b, c) {
    pos.push(...a, ...b, ...c)
    for (let i = 0; i < 3; i++) cols.push(...paint(color).toArray())
  }
  const point = (i, sign, h) => [i, h + 0.08 * i * i, sign * (1 - (i / 3) ** 2) * (0.73 + 0.32 * h)]
  for (let i = -3; i < 3; i++)
    for (const sign of [-1, 1]) {
      for (const [b, t, color] of [
        [-0.4, 0.34, '#2b5d6d'],
        [0.34, 0.51, '#fff2d1'],
        [0.51, 0.59, '#914f31'],
      ]) {
        const a = point(i, sign, b),
          p = point(i + 1, sign, b),
          q = point(i + 1, sign, t),
          d = point(i, sign, t)
        face(color, a, p, q)
        face(color, a, q, d)
      }
      face('#d59e6d', point(i, sign, 0.54), point(i + 1, sign, 0.54), [0, 0.54, 0])
    }
  for (let j = 0; j < 12; j++) {
    const u = j / 12,
      v = (j + 1) / 12
    face(
      '#fff4da',
      [0.03, 7.25, 0],
      [0.18 + u * 2.54, 1.43 - u * 0.36, 0.49 * Math.sin(pi * u)],
      [0.18 + v * 2.54, 1.43 - v * 0.36, 0.49 * Math.sin(pi * v)],
    )
  }
  face('#f4d9ac', [-0.15, 6.89, 0], [-2.61, 1.27, 0], [-0.39, 1.95, 0.21])
  face('#ce462e', [0, 7.1, 0], [0, 7.65, 0], [1.33, 7.39, 0])
  show(
    boat,
    geo(pos, null, cols),
    new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true }),
    false,
    false,
  )
  show(
    boat,
    new T.CylinderGeometry(0.036, 0.059, 7.4),
    new T.MeshLambertMaterial({ color: '#683927' }),
  ).position.y = 3.97
  return (t) => {
    boat.position.y = 0.09 + 0.081 * Math.sin(t * 1.8 + x)
    boat.rotation.x = 0.07 * Math.sin(t * 1.09 + z)
    boat.rotation.z = 0.032 * Math.sin(t * 1.4 + x)
  }
}
function water(scene, clock) {
  const reflection = new T.WebGLRenderTarget(480, 270, { type: T.UnsignedByteType, depthBuffer: true })
  const cam = new T.PerspectiveCamera()
  const viewProjection = new T.Matrix4()
  const sea = show(
    scene,
    new T.PlaneGeometry(870, 870).rotateX(-pi / 2),
    new T.ShaderMaterial({
      uniforms: { clock, mirror: { value: reflection.texture }, vp: { value: viewProjection } },
      vertexShader,
      fragmentShader:
        noise +
        `
      uniform float clock;
      uniform mat4 vp;
      uniform sampler2D mirror;
      varying vec3 world;
      void main(){
        vec3 eye=normalize(cameraPosition-world);
        float dist=distance(world,cameraPosition);
        vec2 p=world.xz;
        float t=clock*.72;
        float a=noise(p*vec2(1.45,5.)+t);
        float b=noise(p*vec2(.75,2.3)-t*.57);
        float d=noise(p*vec2(4.,12.)-t*1.8);
        vec4 proj=vp*vec4(world,1.);
        vec2 uv=proj.xy/proj.w*.5+.5;
        uv+=vec2(a-.5,b-.5)*vec2(.013,.065)+vec2(d-.5)*.012;
        vec3 reflectColor=texture2D(mirror,clamp(uv,.004,.996)).rgb;
        float depth=fbm(p*.055)+.008*dist;
        vec3 body=mix(vec3(.018,.583,.499),vec3(.001,.203,.322),smoothstep(.22,1.15,depth));
        vec3 c=mix(body,reflectColor,.134+pow(1.-eye.y,4.)*.35);
        c*=.81+.39*a;
        float sun=max(dot(normalize(vec3(.81,.58,.32)),vec3(-eye.x,eye.y,eye.z)),0.);
        c+=vec3(1.9,1.72,1.27)*smoothstep(.741,.819,.38*a+.35*b+.27*d)*(.46+3.*pow(sun,8.));
        c=mix(c,vec3(.455,.7,.865),smoothstep(64.,310.,dist));
        gl_FragColor=vec4(c,1.);
      ` +
        end,
    }),
    false,
    false,
  )
  sea.position.z = -67
  let frame = 0
  // Refresh immediately on a camera cut or a fast turn. A stale projection
  // can otherwise paint a hard seam through the reflection near the harbour.
  const oldPosition = vec(),
    oldRotation = new T.Quaternion()
  return (renderer, camera) => {
    if (
      ++frame % 3 !== 1 &&
      oldPosition.distanceToSquared(camera.position) < 0.64 &&
      oldRotation.angleTo(camera.quaternion) < 0.15 &&
      cam.aspect === camera.aspect
    )
      return
    oldPosition.copy(camera.position)
    oldRotation.copy(camera.quaternion)
    cam.copy(camera)
    cam.position.y *= -1
    const dir = camera.getWorldDirection(vec())
    cam.up.set(0, -1, 0)
    dir.y *= -1
    cam.lookAt(dir.add(cam.position))
    cam.updateMatrixWorld()
    viewProjection.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
    sea.visible = false
    renderer.shadowMap.autoUpdate = false
    renderer.setRenderTarget(reflection)
    renderer.render(scene, cam)
    renderer.setRenderTarget(null)
    renderer.shadowMap.autoUpdate = true
    sea.visible = true
  }
}
export function coast(scene, art, models, material, clock) {
  sky(scene, clock)
  landscape(scene, art, models, material)
  const mirror = water(scene, clock)
  const boats = [
    [-6, -112, 0.94, 0.32],
    [18, -107, 0.68, -0.8],
    [4, -148, 1.53, -0.73],
    [53, -83, 1.25, 0.24],
    [67, -122, 0.89, 0.6],
    [58, -31, 1.4, -0.4],
  ].map((args) => sailboat(scene, ...args))
  const gulls = []
  for (let i = 0; i < 10; i++) {
    const hull = new T.Group()
    const wing = geo([0, 0, 0, 0.44, 0.19, 0.14, 0.94, 0.04, -0.08, 0.45, 0.115, -0.079], [0, 1, 3, 1, 2, 3])
    for (let s of [-1, 1]) {
      const w = show(
        hull,
        wing,
        new T.MeshBasicMaterial({ color: 0xfff8e7, side: T.DoubleSide }),
        false,
        false,
      )
      w.scale.x = s
    }
    scene.add(hull)
    gulls.push(hull)
  }
  return (renderer, camera) => {
    const t = clock.value
    boats.forEach((move) => move(t))
    gulls.forEach((g, i) => {
      const a = t * 0.21 + i * 1.93
      g.position.set(17 + 19 * Math.sin(a), 10 + i * 0.71 + Math.sin(a * 3), -103 + 19 * Math.cos(a) + i * 3)
      g.rotation.y = a - pi / 2
      g.rotation.z = 0.18
      g.children.forEach(
        (w, j) =>
          (w.rotation.z = (j ? 1 : -1) * Math.max(0, Math.sin(t * 0.82 + i)) * 0.48 * Math.sin(t * 7.5)),
      )
    })
    mirror(renderer, camera)
  }
}
