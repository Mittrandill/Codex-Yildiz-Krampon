import * as T from 'three'
import { character, portrait } from './portrait.js'
import { hairStyle } from './hair.js'
import { walk } from './walk.js'
import { ease } from './plan.js'
import { pi } from './art.js'

const ink = '#142b3a',
  gold = '#ffb531',
  linen = '#ffeccd'
const fabric = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.76 })
fabric.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying vec3 cloth;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncloth=position;')
  shader.fragmentShader =
    'varying vec3 cloth;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    float rim = pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
    vec3 key=normalize(mat3(viewMatrix)*vec3(.86,.61,-.32));
    float sunlit=smoothstep(-.3,.75,dot(normal,key));
    vec3 bounce=vec3(.085,.055,.043)*smoothstep(-.3,1.,dot(normal,-key));
    float weave=sin(cloth.y*510.)*sin(cloth.x*480.+cloth.z*170.);
    outgoingLight=outgoingLight*(1.+.028*weave)+bounce*diffuseColor.rgb;
    outgoingLight+=rim*(vec3(.043,.047,.058)+sunlit*vec3(.234,.113,.056));
    #include <opaque_fragment>`,
    )
}
function shoe({ foot, upper, ivory, side, form, seam, oval }, casual) {
  const accent = casual ? '#875137' : gold
  const base = casual ? '#ead4ad' : '#b75629'
  form(
    foot,
    ink,
    [
      [-0.117, 0, 0, 0.047],
      [-0.109, 0.077, 0.139, 0.05],
      [-0.101, 0.084, 0.151, 0.054],
      [-0.081, 0.087, 0.156, 0.053],
    ],
    24,
  )
  form(
    foot,
    base,
    [
      [-0.102, 0.085, 0.153, 0.053],
      [-0.087, 0.088, 0.157, 0.054],
      [-0.076, 0.087, 0.153, 0.055],
    ],
    24,
  )
  form(
    foot,
    upper,
    [
      [-0.083, 0.087, 0.154, 0.053],
      [-0.064, 0.088, 0.157, 0.055],
      [-0.042, 0.087, 0.151, 0.056],
      [-0.021, 0.079, 0.122, 0.037],
      [0.018, 0.069, 0.092, 0.012],
      [0.046, 0.061, 0.062, -0.012],
      [0.046, 0, 0, -0.012],
    ],
    24,
  )
  for (const s of [-1, 1]) {
    for (let i = 0; i < 2; i++)
      seam(
        foot,
        i ? accent : ivory,
        0.005,
        [s * 0.069, -0.008, -0.016 + i * 0.027],
        [s * 0.086, -0.037, 0.04 + i * 0.027],
        [s * 0.082, -0.066, 0.062 + i * 0.026],
      )
    for (const z of [-0.031, 0.129]) if (!casual) oval(foot, ink, s * 0.04, -0.112, z, 0.014, 0.011, 0.016)
  }
  for (let j = 0; j < 4; j++) {
    const y = 0.032 - 0.019 * j,
      z = 0.069 + 0.027 * j
    seam(foot, ivory, 0.004, [-0.032, y - 0.006, z], [0, y + 0.008, z + 0.007], [0.032, y - 0.009, z + 0.009])
  }
  oval(foot, accent, 0, -0.036, -0.086, 0.046, 0.032, 0.011)
}
function grades(g, cb) {
  const { position: p, color: c } = g.attributes
  const color = new T.Color()
  for (let i = 0; i < p.count; i++) {
    color.fromBufferAttribute(c, i)
    cb(color, p.getX(i), p.getY(i), p.getZ(i), i)
    c.setXYZ(i, color.r, color.g, color.b)
  }
}
function collar({ body, form, shirt, light, seam }, contrast) {
  form(
    body,
    light(shirt, 0.47),
    [
      [0.526, 0.14, 0.116],
      [0.551, 0.116, 0.104],
      [0.564, 0.112, 0.098],
      [0.57, 0.085, 0.085],
    ],
    32,
  )
  form(
    body,
    contrast,
    [
      [0.543, 0.124, 0.109],
      [0.554, 0.115, 0.102],
      [0.564, 0.097, 0.092],
      [0.566, 0.078, 0.078],
    ],
    32,
  )
  for (const side of [-1, 1]) {
    seam(
      body,
      contrast,
      0.011,
      [side * 0.074, 0.565, 0.062],
      [side * 0.069, 0.537, 0.106],
      [side * 0.041, 0.506, 0.13],
      [0, 0.47, 0.147],
    )
    seam(
      body,
      light(shirt, 0.65),
      0.006,
      [side * 0.088, 0.559, 0.064],
      [side * 0.087, 0.52, 0.11],
      [side * 0.056, 0.485, 0.136],
      [0, 0.455, 0.147],
    )
  }
}
function jerseyPanels(b, hero, variant) {
  const { jersey, shirt, light, body, seam, arms, form, legs, oval, casual, skipper } = b
  const pos = jersey.attributes.position
  grades(jersey, (c, x, y, z, i) => {
    const theta = Math.atan2(x, z),
      underArm = ease(0.125, 0.226, Math.abs(x)) * ease(0.15, 0.413, y)
    const wrinkle =
      Math.sin(theta * 9 + y * 19) + 0.6 * Math.cos(16 * theta - y * 42) + 0.43 * Math.sin(theta * 6 - y * 57)
    const belt = ease(0.22, 0.023, y)
    const u =
      (1 + 0.013 * belt * wrinkle + 0.012 * Math.sin(theta * 10 + y * 4)) *
      (1 + 0.114 * ease(0.098, -0.017, y))
    const v = 0.006 * belt * Math.sin(theta * 4) + 0.002 * Math.cos(theta * 7) * ease(0.188, 0, y)
    if (y < 0.25) pos.setXYZ(i, x * u, y - 0.003 * belt + v, z * u)
    const neck = Math.exp(-((x / 0.104) ** 2 + ((y - 0.563) / 0.075) ** 2))
    c.multiplyScalar(
      (1 + wrinkle * (0.04 + 0.066 * belt)) *
        (0.81 + 0.27 * ease(-0.05, 0.5, y)) *
        (1 - 0.43 * underArm) *
        (1 - 0.34 * neck),
    )
    if (hero) {
      if (Math.abs(x) > 0.175 && y < 0.432) c.lerp(new T.Color('#0c3846'), 0.42)
      if (y > 0.454) c.lerp(new T.Color('#104553'), 0.56)
      if (i % 4 === 1) c.multiplyScalar(1.12)
    }
    if (!hero && !skipper && variant % 6 === 2 && y > 0.248 && y < 0.38) c.multiplyScalar(1.04)
  })
  jersey.computeVertexNormals()
  collar(b, hero ? gold : light(shirt, 0.54))
  for (const d of [-1, 1]) {
    const { arm, fore } = arms[d < 0 ? 0 : 1]
    if (hero) {
      for (const offset of [-0.047, 0, 0.047]) {
        seam(
          body,
          offset ? gold : linen,
          0.008,
          [d * 0.096, 0.557, offset],
          [d * 0.145, 0.548, offset],
          [d * 0.194, 0.526, offset],
          [d * 0.247, 0.493, offset * 0.93],
        )
      }
      seam(
        body,
        gold,
        0.007,
        [d * 0.238, -0.022, -0.061],
        [d * 0.216, 0.078, -0.064],
        [d * 0.173, 0.25, -0.069],
        [d * 0.183, 0.371, -0.075],
      )
      seam(
        body,
        light(shirt, 0.54),
        0.009,
        [d * 0.077, 0.523, -0.115],
        [d * 0.133, 0.471, -0.124],
        [d * 0.176, 0.393, -0.096],
      )
      for (const y of [-0.128, -0.115])
        form(arm, y === -0.128 ? linen : gold, [
          [y, 0.083, 0.092],
          [y + 0.008, 0.083, 0.092],
        ])
      const { thigh, calf } = legs[d < 0 ? 0 : 1]
      form(thigh, linen, [
        [-0.205, 0.11, 0.123],
        [-0.195, 0.11, 0.123],
      ])
      form(thigh, gold, [
        [-0.193, 0.11, 0.122],
        [-0.185, 0.11, 0.122],
      ])
      seam(
        thigh,
        gold,
        0.008,
        [d * 0.104, -0.192, -0.024],
        [d * 0.117, -0.09, -0.018],
        [d * 0.114, -0.04, -0.014],
      )
      for (let i = 0; i < 4; i++)
        form(calf, light(shirt, 0.65 + i * 0.127), [
          [-0.291 + i * 0.016, 0.052, 0.056, -0.006],
          [-0.284 + i * 0.016, 0.053, 0.057, -0.006],
        ])
      if (d < 0) {
        form(fore, linen, [
          [-0.23, 0.04, 0.041],
          [-0.201, 0.043, 0.044],
          [-0.166, 0.043, 0.046],
        ])
        for (const y of [-0.217, -0.18])
          form(fore, '#c9aa7b', [
            [y, 0.044, 0.045],
            [y + 0.005, 0.044, 0.046],
          ])
      } else
        form(fore, '#bd4121', [
          [-0.217, 0.042, 0.043],
          [-0.204, 0.042, 0.044],
        ])
    } else if (!skipper) {
      // Rolling sleeves, linen cuffs, and indigo work overshirts.
      if (variant % 3 !== 1) {
        const bottom = variant % 3 === 0 ? -0.3 : -0.238
        form(arm, shirt, [
          [bottom, 0.069, 0.076],
          [-0.162, 0.081, 0.091],
          [-0.119, 0.078, 0.092],
        ])
        form(arm, light(shirt, 1.45), [
          [bottom - 0.014, 0.076, 0.078],
          [bottom + 0.026, 0.078, 0.083],
        ])
      }
      if (variant % 4 === 1) {
        for (const z of [-1, 1])
          seam(
            body,
            light(shirt, 0.54),
            0.01,
            [d * 0.083, 0.558, z * 0.06],
            [d * 0.126, 0.398, z * 0.123],
            [d * 0.141, 0.201, z * 0.107],
            [d * 0.16, 0.003, z * 0.128],
          )
      }
    }
  }
  if (casual && !skipper) {
    for (let i = 0; i < 4; i++) oval(body, linen, 0, 0.441 - i * 0.051, 0.15, 0.007, 0.007, 0.006)
    if (variant % 6 === 2)
      for (let i = 0; i < 3; i++)
        form(
          body,
          i === 0 ? ink : linen,
          [
            [0.355 + i * 0.037, 0.212 + i * 0.007, 0.154],
            [0.371 + i * 0.037, 0.215 + i * 0.007, 0.155],
          ],
          32,
        )
    if (variant % 3 === 0) {
      // A canvas satchel with a continuous strap over the left shoulder.
      for (const d of [-1, 1])
        seam(
          body,
          '#603822',
          0.018,
          [-0.157, 0.56, 0],
          [-0.13, 0.456, d * 0.131],
          [0.022, 0.248, d * 0.151],
          [0.188, 0.051, d * 0.122],
        )
      oval(body, '#713721', 0.189, 0.01, -0.092, 0.117, 0.12, 0.1)
      oval(body, '#c3753b', 0.191, 0.033, -0.12, 0.124, 0.086, 0.092)
      oval(body, '#f1be73', 0.195, 0.001, -0.21, 0.018, 0.014, 0.007)
    }
    if (variant % 6 === 4) {
      form(body, ink, [
        [-0.104, 0.265, 0.195],
        [0.021, 0.27, 0.2],
        [0.106, 0.244, 0.191],
        [0.328, 0.185, 0.179],
      ])
      for (const d of [-1, 1])
        seam(
          body,
          '#996639',
          0.019,
          [d * 0.092, 0.31, -0.166],
          [d * 0.121, 0.463, -0.127],
          [d * 0.117, 0.53, -0.083],
          [d * 0.111, 0.553, 0],
          [d * 0.117, 0.53, 0.081],
          [d * 0.122, 0.481, 0.12],
          [d * 0.122, 0.401, 0.139],
          [d * 0.09, 0.245, 0.167],
        )
      seam(body, '#c99753', 0.006, [-0.099, 0.226, 0.173], [0, 0.203, 0.194], [0.099, 0.226, 0.173])
    }
  }
}
function finish(b, hero, variant, style) {
  const { body, head, arms, legs, batches, form, oval, skipper } = b
  head.scale.set(0.56 * style.width, 0.594, 0.598)
  for (const [i, { arm }] of arms.entries()) arm.position.x = (i === 0 ? -1 : 1) * 0.157 * style.shoulders
  head.position.y = 0.709
  form(
    body,
    b.shorts,
    [
      [-0.086, 0.131, 0.073],
      [-0.069, 0.198, 0.117],
      [-0.049, 0.208, 0.132],
      [-0.022, 0.22, 0.145],
      [0.015, 0.196, 0.113],
    ],
    32,
  )
  if (!hero && !skipper && variant % 6 === 0) {
    oval(head, '#c78a4a', 0, 0.118, -0.021, 0.347, 0.023, 0.335, 0, 0, -0.082)
    form(
      head,
      '#e1b46b',
      [
        [0.11, 0.243, 0.247],
        [0.176, 0.233, 0.23],
        [0.307, 0.184, 0.193],
        [0.333, 0, 0],
      ],
      32,
    )
    form(
      head,
      ink,
      [
        [0.131, 0.247, 0.248],
        [0.181, 0.234, 0.235],
      ],
      32,
    )
  }
  jerseyPanels(b, hero, variant)
  if (!hero && !skipper && (style.id === 12 || style.id === 5 || style.id === 10)) {
    const scarf = style.id === 10 ? '#167879' : '#b83b2d'
    form(
      body,
      scarf,
      [
        [0.49, 0.155, 0.123],
        [0.518, 0.164, 0.143],
        [0.54, 0.14, 0.135],
        [0.573, 0.116, 0.102],
        [0.582, 0.086, 0.096],
      ],
      28,
    )
    oval(body, scarf, 0.055, 0.512, 0.121, 0.042, 0.038, 0.04)
    for (const d of [-1, 1]) {
      b.seam(
        body,
        scarf,
        0.021,
        [0.055, 0.509, 0.129],
        [d * 0.031 + 0.067, 0.45, 0.147],
        [d * 0.049 + 0.063, 0.375 + d * 0.024, 0.145],
      )
    }
  }
  // Bake ambient shade just below cuffs, shorts, chin and hair.
  for (const [joint, list] of batches) {
    const arm = arms.some((o) => joint === o.arm || joint === o.fore)
    const thigh = legs.some((o) => joint === o.thigh)
    const calf = legs.some((o) => joint === o.calf)
    if (!(joint === body || arm || thigh || calf)) continue
    for (const g of list) {
      // Tailor every layer of the garment to the same shoulder and waist profile.
      if (joint === body && !hero) {
        const points = g.attributes.position
        for (let i = 0; i < points.count; i++) {
          const y = points.getY(i)
          const fit = T.MathUtils.lerp(style.waist, style.shoulders, ease(0.14, 0.445, y))
          const u = T.MathUtils.lerp(fit, 1, ease(0.46, 0.556, y))
          points.setXYZ(i, points.getX(i) * u, y, points.getZ(i) * (1 + 0.84 * (u - 1)))
        }
        g.computeVertexNormals()
      }
      if (g === b.jersey) continue
      if (thigh) {
        const points = g.attributes.position
        for (let i = 0; i < points.count; i++) {
          const y = points.getY(i),
            t = ease(-0.069, 0.005, y)
          points.setXYZ(
            i,
            points.getX(i) * (1 - 0.51 * t),
            Math.min(y, 0.024),
            points.getZ(i) * (1 - 0.39 * t),
          )
        }
        g.computeVertexNormals()
      }
      grades(g, (c, x, y, z) => {
        let f = 0.96
        if (arm) f = 0.81 + 0.24 * ease(0, -0.11, y) - 0.19 * Math.exp(-(((y + 0.172) / 0.026) ** 2))
        if (thigh)
          f = (0.61 + 0.43 * ease(0.01, -0.168, y)) * (1 - 0.29 * ease(0.002, -0.009, x * joint.position.x))
        if (calf) f = 0.69 + 0.34 * ease(0.02, -0.097, y) - 0.22 * ease(-0.206, -0.305, y)
        if (joint === body && y > 0.576) f = 0.62 - 0.15 * ease(0.59, 0.691, y)
        c.multiplyScalar(f)
      })
    }
  }
}
function print(number, name, digits) {
  const map = number.material.map,
    c = map.image.getContext('2d')
  map.image.width = map.image.height = 512
  c.textAlign = 'center'
  c.fillStyle = '#fff0c9'
  c.font = '900 58px Arial'
  c.fillText(name, 256, 74, 430)
  c.fillStyle = '#f7b341'
  c.fillRect(192, 95, 128, 6)
  c.font = '900 350px Arial'
  c.lineWidth = 16
  c.strokeStyle = '#092c3d'
  c.strokeText(digits, 256, 404, 449)
  c.lineWidth = 8
  c.strokeStyle = '#edb650'
  c.strokeText(digits, 256, 404, 449)
  c.fillStyle = '#fff3d6'
  c.fillText(digits, 256, 404, 449)
  c.font = 'bold 32px Arial'
  c.fillText('YELBURNU', 256, 474, 393)
  map.needsUpdate = true
  number.scale.set(0.919, 1.028, 0.747)
  number.position.set(0, 0.296, -0.119)
  const p = number.geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    p.setZ(i, 0.148 * (Math.sqrt(1 - (x / 0.172) ** 2) - 1))
  }
}
export function wardrobe(variant = 0, hero = false, identity = hero ? 0 : variant + 1) {
  const style = character(identity)
  return {
    material: fabric,
    print,
    hairColor: style.detail === 'silver' ? '#93857c' : style.detail === 'beard' ? '#412921' : undefined,
    blinkOffset: identity * 31,
    portrait: (b) => portrait(b, style),
    walk: (pose) => walk(pose, style),
    hair: (b) => hairStyle(b, hero, variant),
    shoe: (b) => shoe(b, !hero),
    finish: (b) => finish(b, hero, variant, style),
    fit(mesh, joint, { body, arms, legs }) {
      if (joint === body) mesh.scale.set(hero ? 0.773 : 0.807, 1, hero ? 0.756 : 0.785)
      const thickness = hero ? 0.723 : 0.749 * style.shoulders
      if (arms.some((a) => a.arm === joint || a.fore === joint)) mesh.scale.set(thickness, 1, thickness)
      if (legs.some((l) => l.foot === joint)) mesh.scale.set(0.716, 0.84, 0.893)
      const legWidth = 0.794 * (1 + (style.waist - 1) * 0.61)
      if (legs.some((l) => l.thigh === joint || l.calf === joint)) mesh.scale.set(legWidth, 1, legWidth)
    },
  }
}
