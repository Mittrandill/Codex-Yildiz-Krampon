import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3, Matrix4 } from 'three'
import { pigeons } from '../sokak/pigeons.js'
import { bankHeight, cottages } from '../sokak/bluff.js'
import { advanceCrowd, createCrowd, walkAmong } from '../sokak/pedestrians.js'
import { lots, eastLane, seaFront, stops, seats, signposts } from '../sokak/plan.js'
import { homes, venues } from '../src/town.ts'
import { starter } from '../src/career.ts'
import { createAthlete } from '../src/view.js'
import { gait } from '../src/life.ts'
import { stepLength, cycleRate } from '../sokak/walk.js'
import { uniform } from '../src/kit.js'
import { character, sculptHead } from '../sokak/portrait.js'
import { roads, vine, field, orchard } from '../sokak/roads.js'
import { stalls, houses, mill, tree, vines } from '../sokak/quarter.js'
import { produce } from '../sokak/windows.js'
import { wardrobe } from '../sokak/wardrobe.js'
import {
  center,
  width,
  level,
  ground,
  navigable,
  step,
  fountain,
  terraces,
  cargo,
  fisher,
} from '../sokak/route.js'

test('Sahil yolunun iki ucunda ve masalarda geçiş sınırları korunuyor', () => {
  assert.equal(step(0, 0, 0, -1).s, 0)
  assert.equal(step(center(100), 100, 0, 1).s, 100)
  for (let s = 0; s <= 100; s += 0.25) {
    for (const sign of [-1, 1]) {
      const p = step(center(s), s, sign * 32, 0)
      assert.ok(navigable(p.x, p.s, 0.001))
      if (![11, 49.5, 90.5, 93].some((t) => Math.abs(s - t) < 3.5))
        assert.ok(Math.abs(p.x - center(p.s)) < width(p.s))
    }
    assert.ok(level(s) >= level(s + 0.25))
  }
  for (const o of [fountain, ...terraces, ...cargo, fisher]) {
    const p = step(o.x, o.s - o.r, 0, 0.08)
    assert.ok(Math.hypot(p.x - o.x, p.s - o.s) >= o.r - 1e-8)
  }
})

test('Yokuşta öne, geriye ve çapraz basan ayağın temas noktası yerinde kalıyor', () => {
  const parent = new Group()
  const model = createAthlete(parent, 0, { ...starter, street: true })
  for (const incline of [0.209, 0.248])
    for (const yaw of [0, 0.6, 1.57, 2.3, Math.PI])
      for (const leg of [0, 1]) {
        let anchor
        const face = { x: Math.sin(yaw), z: Math.cos(yaw) }
        for (let i = 0; i <= 48; i++) {
          const t = i / 48 - 0.5,
            dist = (t * Math.PI) / gait
          parent.position.y = incline * dist * face.z
          model.update(
            {
              x: face.x * dist,
              z: face.z * dist,
              walking: true,
              guard: 0,
              face,
              incline,
              step: (1 - leg + t) * Math.PI,
              v: { x: 3 * face.x, z: 3 * face.z },
            },
            i,
            0,
            null,
          )
          const sole = model.legs[leg].foot.localToWorld(new Vector3(0, -0.103, 0.05))
          anchor ??= sole
          assert.ok(
            Math.abs(sole.y - incline * sole.z) < 0.005,
            JSON.stringify({ incline, yaw, leg, t, sole }),
          )
          assert.ok(sole.distanceTo(anchor) < 0.003, JSON.stringify({ yaw, leg, t, sole, anchor }))
        }
      }
})

test('Kariyerdeki her ev ve iş yeri ile mağara, fener ve saha aynı yürüme ağına bağlı', () => {
  const targets = [
    ...lots.map(({ id, x, s, dir }) => [id, x, s + dir * 1.75]),
    ...eastLane.map(([id, s]) => [id, center(s) - width(s) + 1, s]),
    ...seaFront.map(([id, s]) => [id, center(s) + width(s) - 1, s]),
    ...stops,
  ]
  const ids = new Set(targets.map(([id]) => id))
  for (const { id } of [...homes, ...venues]) assert.ok(ids.has(id), id)
  assert.equal(ids.size, targets.length)
  const code = (x, s) => 1000 * Math.round(2 * s) + Math.round(2 * x) + 300
  const visited = new Set([code(0, 0)]),
    queue = [[0, 0]]
  for (let i = 0; i < queue.length; i++) {
    const [x, s] = queue[i]
    for (const [dx, ds] of [
      [0.5, 0],
      [-0.5, 0],
      [0, 0.5],
      [0, -0.5],
    ]) {
      const a = x + dx,
        b = s + ds,
        k = code(a, b)
      if (visited.has(k) || !navigable(a, b)) continue
      const p = step(x, s, dx, ds)
      if (Math.hypot(p.x - a, p.s - b) > 0.001) continue
      assert.ok(Math.abs(ground(x, s) - ground(a, b)) < 0.28, 'Eşik ' + [x, s, a, b])
      visited.add(k)
      queue.push([a, b])
    }
  }
  for (const [id, x, s] of targets) assert.ok(visited.has(code(x, s)), 'Erişim ' + id + ' ' + [x, s])
})

test('Yelburnu’nda koşarken adım uzar ve eğimli yolda yere basan ayak kaymaz', () => {
  const parent = new Group()
  const model = createAthlete(parent, 0, { ...starter, street: true, streetWear: wardrobe(0, true) })
  const cadence = 5.65 / stepLength(5.65)
  assert.ok(cadence > 3.7 && cadence < 3.8)
  const incline = 0.209,
    crossSlope = 0.075
  for (const speed of [1.2, 2.85, 5.65])
    for (const yaw of [0, 0.78, 1.57, 2.3, Math.PI])
      for (const leg of [0, 1]) {
        let anchor
        const face = { x: Math.sin(yaw), z: Math.cos(yaw) }
        const limit = Math.min(0.3, stepLength(speed) * 0.475) * 0.99
        for (let i = 0; i <= 20; i++) {
          const dist = (i / 10 - 1) * limit
          parent.position.y = dist * (face.z * incline + face.x * crossSlope)
          model.update(
            {
              x: face.x * dist,
              z: face.z * dist,
              walking: true,
              guard: 0,
              face,
              incline,
              crossSlope,
              step: (1 - leg) * Math.PI + dist * cycleRate(speed),
              v: { x: face.x * speed, z: face.z * speed },
            },
            i,
            0,
            null,
          )
          const sole = model.legs[leg].foot.localToWorld(new Vector3(0, -0.104, 0))
          anchor ??= sole
          const context = JSON.stringify({ speed, yaw, leg, dist, sole, anchor })
          assert.ok(Math.abs(sole.y - incline * sole.z - crossSlope * sole.x) < 0.004, context)
          assert.ok(sole.distanceTo(anchor) < 0.002, context)
        }
      }
})

test('Çarşıda duran, yürüyen ve koşan oyuncuya karşıdan gelen yaya yol verip şeridine döner', () => {
  for (const pace of [0, 2.85, 5.65]) {
    const crowd = createCrowd()
    const person = crowd[10]
    const p = { x: person.x + 3.2, s: person.s }
    for (let i = 0; i < 600; i++) {
      if (i < 120) Object.assign(p, walkAmong(p, -pace / 60, 0, crowd))
      const { x, s } = person
      advanceCrowd(crowd, p, 1 / 60)
      assert.ok(Math.hypot(person.x - x, person.s - s) < 0.05)
      assert.ok(Math.hypot(p.x - person.x, p.s - person.s) > 0.75)
      assert.ok(navigable(person.x, person.s))
    }
    assert.ok(person.x - p.x > 4)
    assert.ok(Math.abs(person.s - person.offset) < 0.03)
    assert.ok(Math.abs(p.x - (-42.8 - pace * 2)) < 0.1)
  }
})

test('Yandan temasta oyuncu kayarak geçer, NPC yol dışına itilmez', () => {
  const other = { x: -46, s: 50.53 }
  const start = { x: -46, s: 49.75 }
  const front = walkAmong(start, 0, 0.094, [other])
  assert.ok(Math.abs(front.s - 49.77) < 0.00001)
  const side = walkAmong(front, 0.066, 0.066, [other])
  assert.ok(side.x > front.x + 0.05)
  assert.ok(Math.hypot(side.x - other.x, side.s - other.s) > 0.759)
  assert.deepEqual(other, { x: -46, s: 50.53 })
})

test('Yaya güzergâhları birbirini ve statik engelleri keserken adımlar kesintisiz kalır', () => {
  const crowd = createCrowd(),
    dist = crowd.map(() => 0)
  const player = { x: 0, s: 0 }
  for (let i = 0; i < 60 * 160; i++) {
    const previous = crowd.map(({ x, s }) => ({ x, s }))
    advanceCrowd(crowd, player, 1 / 60)
    for (const [j, p] of crowd.entries()) {
      const len = Math.hypot(p.x - previous[j].x, p.s - previous[j].s)
      dist[j] += len
      assert.ok(len < 0.058)
      if (i % 4 === 0) assert.ok(navigable(p.x, p.s))
      for (let k = 0; k < j; k++) assert.ok((p.x - crowd[k].x) ** 2 + (p.s - crowd[k].s) ** 2 > 0.669 ** 2)
    }
  }
  dist.forEach((d, j) => assert.ok(d > crowd[j].pace * 160 * 0.93, 'Duraklayan yaya ' + j))
})

test('Yön direkleri yol ve oturma alanlarının dışında kalır', () => {
  for (const { x, s, labels } of signposts) {
    assert.ok(!navigable(x, s, 0.24), labels.join(' '))
    for (const seat of seats)
      assert.ok(Math.abs(x - seat) > 2.38 || Math.abs(s - 94.23) > 1, labels.join(' '))
  }
  assert.ok(navigable(-70.53, 94.4) === false) // The bench still occupies the old sign position.
  assert.ok(navigable(-68.99, 94.4))
})

test('Mendireğin karşısındaki evlerin tüm tabanı denizden yüksekte, düz zeminde', () => {
  for (const { x, s, y } of cottages) {
    for (let j = 0; j <= 10; j++)
      for (let k = 0; k <= 16; k++) {
        const h = bankHeight(x - j * 0.53, s - 3.7 + (k * 7.4) / 16)
        assert.ok(h > 2.1 && Math.abs(h - y) < 0.002, JSON.stringify({ x, s, y, h, j, k }))
      }
  }
})

test('Deniz ve kasabalıların yüz biçimleri birbirinden farklı ve yeniden üretilebilir', () => {
  const faces = new Set()
  for (let id = 0; id < 1 + createCrowd().length + 4 + stalls.length; id++) {
    const style = character(id)
    assert.deepEqual(style, character(id))
    const g = sculptHead(style)
    for (const attr of [g.attributes.position, g.attributes.normal])
      assert.ok(attr.array.every(Number.isFinite))
    g.computeBoundingBox()
    const size = g.boundingBox.getSize(new Vector3())
    assert.ok(size.x > 0.3 && size.x < 0.42 && size.y > 0.4 && size.y < 0.6)
    faces.add(g.attributes.position.array.join(','))
    g.dispose()
  }
  assert.equal(faces.size, 31)
})

test('Göz kırpınca sokak ve kariyer modelleri kendi göz açıklığına döner', () => {
  for (const streetWear of [undefined, wardrobe(0, true), wardrobe(4, false, 9)]) {
    const { head, blink } = uniform(new Group(), 0, { ...starter, street: true, streetWear })
    const eyes = head.children.slice(1)
    assert.equal(eyes.length, 2)
    const t = 144.5 - (streetWear?.blinkOffset ?? 0)
    blink(t)
    for (const eye of eyes) assert.equal(eye.scale.y, 0)
    blink(t + 9)
    for (const eye of eyes) assert.equal(eye.scale.y, streetWear ? 1 : 0.62)
  }
})

test('Meyve kasaları eğime oturur ve bakkalın giriş yolunu boş bırakır', () => {
  const { x, s, dir } = lots.find((o) => o.kind === 'grocer')
  const point = (u, h, b) => new Vector3(x - dir * u, ground(x, s) + h, -s - dir * b)
  let stands = 0
  function check(col, u, h, b, w, a, d) {
    assert.ok(Math.abs(u) - w * 0.5 > 0.91 + 0.22)
    if (col === '#744126') {
      const v = point(u, h, b)
      const floor = ground(v.x, -v.z)
      assert.ok(v.y - a * 0.5 <= floor && v.y + a * 0.5 > floor)
      stands++
    }
  }
  const f = { point, box: check, piece: (_, ...args) => check(...args) }
  for (const side of [-1, 1]) produce(f, side * 2.194, side)
  assert.equal(stands, 6)
})

test('Üç yokuşta virajlar arasında keskin eğim ve yolda engel yok', () => {
  for (const points of [vine, field, orchard]) {
    const east = points.map((p) => p.x)
    assert.ok(Math.max(...east) - Math.min(...east) > 3.5)
  }
  for (const { name, points } of roads) {
    for (const [i, p] of points.entries()) {
      if (Math.hypot(p.x - tree.x, p.s - tree.s) >= tree.r)
        assert.ok(navigable(p.x, p.s), name + ' ' + [p.x, p.s])
      if (!i) continue
      const a = points[i - 1]
      const slope = Math.abs(ground(a.x, a.s) - ground(p.x, p.s)) / Math.hypot(a.x - p.x, a.s - p.s)
      assert.ok(slope < 0.29, name + ' ' + [p.x, p.s, slope])
    }
  }
})
test('Üst mahallede kapılara ve tezgâhlara yaklaşılır, duvarlardan ve asmalardan geçilmez', () => {
  for (const { x, s } of [mill, tree, ...stalls, ...vines.flat()]) assert.ok(!navigable(x, s), [x, s].join())
  for (const h of houses) {
    for (const u of [-3, 0, 3]) assert.ok(!navigable(...h.point(u, -2)), h.id)
    assert.ok(navigable(...h.point(0, 1.65)), h.id)
  }
  for (const { x, s, yaw, name } of stalls)
    assert.ok(navigable(x + 2 * Math.sin(yaw), s - 2 * Math.cos(yaw)), name)
  for (let i = 1; i < vines.length; i++) {
    const prev = vines[i - 1],
      row = vines[i]
    for (const [j, p] of prev.entries()) {
      const q = row[j + row.length - prev.length]
      assert.ok(navigable((p.x + q.x) / 2, (p.s + q.s) / 2))
    }
  }
})

test('Meydanda güvercin yaklaşana yol verir ve diğer tarafa konar', () => {
  const scene = new Group(),
    animate = pigeons(scene)
  const mesh = scene.children[0]
  const position = (time, player, people = []) => {
    animate(time, player, people)
    const m = new Matrix4()
    mesh.getMatrixAt(0, m)
    const p = new Vector3().setFromMatrixPosition(m)
    return { x: p.x, s: -p.z, height: p.y - ground(p.x, -p.z) }
  }
  const away = { x: -31, s: -29 }
  const start = position(0, away)
  assert.ok(start.height < 0.13)
  position(0.4, start)
  assert.ok(position(0.92, start).height > 1.55)
  const end = position(1.6, start)
  assert.ok(end.height < 0.13)
  assert.ok(Math.hypot(end.x - start.x, end.s - start.s) > 4)
  position(2.1, away, [end])
  assert.ok(position(2.62, away, [end]).height > 1.55)
  const back = position(3.4, away)
  assert.ok(Math.hypot(start.x - back.x, start.s - back.s) < 0.01)
})
