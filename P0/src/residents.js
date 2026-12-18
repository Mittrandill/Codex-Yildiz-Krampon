import * as T from 'three'
import { selma } from './terzi.js'
import { starter } from './career.ts'
import { citizens, doorstep } from './schedule.ts'
import { gait } from './life.ts'

// Walk along the actual lanes. Pause at both ends and retrace the walk.
// Fractional game minutes also freeze while the map is open.
const walks = [
  [
    [-36, 1],
    [-32, 0],
    [-19, -0.42],
    [-12, -0.43],
    [-7, -0.62],
  ],
  [
    [-7, 0.76],
    [0, 0.99],
    [1.18, 1.72],
    [5, 1.74],
    [5.9, -0.96],
    [14, -0.96],
    [18, -1],
    [22, -1.7],
  ],
  [
    [-18, 0],
    [-18, -12],
    [-19, -24],
    [-9, -24],
    [-9, -25.8],
  ],
  [
    [-36, -14],
    [-31, -13],
    [-30.7, -22],
    [-23, -23],
    [-19, -23],
    [-11, -23],
  ],
  [
    [-10, -14],
    [-10, -12],
    [-0.55, -12],
    [1.3, -12],
    [1.3, -23],
    [8, -23],
    [8, -25.6],
  ],
  [
    [8, -25],
    [8, -23],
    [17, -23],
    [18, -12],
    [18, -2],
    [22, -2],
  ],
  [
    [36, -25],
    [36, -23],
    [31, -23],
    [31, -12],
    [31, -2],
    [39, -2],
    [39, -1],
  ],
  [
    [-31, -35],
    [-30, -33],
    [-29, -24],
    [-31, -20],
    [-31, -1],
    [-25, -1],
    [-25, -3.6],
  ],
  [
    [-24, -14],
    [-24, -12],
    [-18, -12],
    [-18, -1],
    [-7, 0],
  ],
  [
    [-11, -25],
    [-11, -23],
    [1, -23],
    [1, -33],
    [16, -33],
    [24, -34],
    [24, -35.9],
  ],
  [
    [24, -14.6],
    [24, -12],
    [18, -12],
    [17, -23],
    [25, -23],
    [31, -23],
    [31, -12],
    [36, -12],
    [36, -14.6],
  ],
  [
    [-35, -23],
    [-41, -23],
    [-41, -34],
    [-32, -34],
    [-32, -35],
  ],
]
function commute(path, offset) {
  const points = [...path, ...path.slice(0, -1).reverse()]
  const lengths = points.slice(1).map(([x, z], i) => Math.hypot(x - points[i][0], z - points[i][1]))
  const total = lengths.reduce((a, b) => a + b, 0)
  const speed = 0.49 + 0.043 * (offset % 4)
  return (minute) => {
    let at = (minute * speed + offset * 13.41) % (total + 9)
    for (let i = 0; i < lengths.length; i++) {
      const [x, z] = points[i],
        d = lengths[i]
      const pause = i === path.length - 2 || i === lengths.length - 1 ? 4.5 : 0
      if (at <= d + pause) {
        const dx = (points[i + 1][0] - x) / d,
          dz = (points[i + 1][1] - z) / d
        return {
          x: x + dx * Math.min(d, at),
          z: z + dz * Math.min(d, at),
          face: { x: dx, z: dz },
          speed: at < d ? speed * 2 : 0,
        }
      }
      at -= d + pause
    }
  }
}

export function residents(root, athlete) {
  const group = new T.Group()
  root.add(group)
  const locals = []
  const add = (position, gender, kit, person) => {
    const n = locals.length
    let update
    const body = new T.Group()
    group.add(body)
    locals.push((minute, w, time, answer) => {
      const p =
        answer && answer.person === person && person.locate(minute).state === 'home'
          ? doorstep(answer, w)
          : position(minute)
      body.visible = !!p && Math.abs(p.x - w.x) < 12 && p.z - w.z < 8 && p.z - w.z > -15
      if (!body.visible) return
      update ??= athlete(
        body,
        2 + (n % 4),
        person?.id === 'tailor'
          ? selma
          : {
              ...starter,
              street: true,
              casual: true,
              gender,
              kit,
              cut: gender ? 0 : (n % 2) + 1,
              hair: Math.floor(n / 2) % 3,
              skin: n % 3,
              face: n % 2,
              localPants: ['#543f39', '#624558', '#29354a', '#4a4239'][n % 4],
              role: person?.id === 'sell' ? 'skipper' : undefined,
              localColor:
                {
                  farm: '#ae3c23',
                  school: '#5a6993',
                  clinic: '#ffecd0',
                  club: '#155473',
                  beach: gender ? '#f6a72d' : '#c03251',
                  lab: '#d1dfc8',
                }[person?.id] ?? ['#be512e', '#5a658e', '#515e44', '#e2a242', '#90475e', '#536341'][n % 6],
            },
      )
      const speed = p.speed ?? 0
      const face = p.face ?? { x: 0.15 * Math.sin(time + n), z: 1 }
      update(
        {
          ...p,
          face,
          v: { x: speed * face.x, z: speed * face.z },
          guard: 0,
          walking: true,
          step: p.step ?? minute * 0.5 * speed * gait + n,
          portrait: !speed && !p.volley,
          volley: p.volley,
        },
        time * 60,
        0,
        null,
      )
    })
  }
  walks.forEach((path, i) => {
    const walk = commute(path, i)
    add((t) => walk(t), i % 2, i % 3)
  })
  citizens.forEach((person, i) => {
    if (person.id === 'asya') return
    add(
      (t) => {
        const state = person.locate(t)
        if (state.state === 'home') return null
        if (state.state === 'walk') return state.point
        if (person.id === 'sell' || person.id === 'diner' || person.id === 'tailor') return null
        if (person.id === 'beach') {
          const s = person.name === 'Nil' ? -1 : 1
          return {
            ...state.point,
            face: { x: -s, z: 0 },
            volley: Math.pow(Math.max(0, Math.cos((t / 2.75 + (s === 1 ? 1 : 0)) * Math.PI)), 8),
          }
        }
        return state.point
      },
      person.gender,
      i % 3,
      person,
    )
  })
  const ball = new T.Mesh(
    new T.SphereGeometry(0.157, 18, 12),
    new T.MeshStandardMaterial({ color: '#fff3ba' }),
  )
  ball.castShadow = true
  root.add(ball)
  return (w, minute, time, answer) => {
    locals.forEach((update) => update(minute, w, time, answer))
    const u = (minute / 2.75) % 2,
      t = u > 1 ? 2 - u : u
    ball.position.set(22.53 + 6.04 * t, 1.51 + 6.92 * t * (1 - t), 1.55)
  }
}
