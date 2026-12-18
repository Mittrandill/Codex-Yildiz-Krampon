import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, loadSlot, saveSlot, starter } from '../src/career.ts'
import { enter, canStand, move, nearby, use } from '../src/life.ts'
import { playBall, advanceSquare, freeAt } from '../src/square.ts'
import { homes, houses, oldStreet, venues, visit } from '../src/town.ts'
import { directions, stops } from '../src/routes.ts'
import { citizens, address, doorstep, knock, passerby } from '../src/schedule.ts'

function outdoors() {
  const c = createCareer(starter, 'town')
  c.page = 'square'
  enter(c)
  return c
}

test('Tüm adreslere evden yürünür, iskeleden de rota bulunur', () => {
  const c = outdoors()
  assert.equal(new Set(stops.map((s) => s.prop.id)).size, stops.length)
  for (const { prop } of stops) {
    const route = directions(prop)
    for (const start of [
      { x: 0, z: -2.55 },
      { x: -3, z: 7.78 },
    ]) {
      Object.assign(c.walk, start)
      const { path, metres } = route(start)
      assert.ok(Number.isFinite(metres), prop.id)
      for (let j = 1; j < path.length; j++) {
        const a = path[j - 1],
          b = path[j]
        move(c, b.x - a.x, b.z - a.z)
        assert.ok(Math.hypot(c.walk.x - b.x, c.walk.z - b.z) < 0.1, prop.id)
      }
      assert.equal(nearby(c)?.id, prop.id)
    }
  }
})
test('Ev ve iş yerleri tek adrese bağlı, mesai gidiş ve dönüş yolları açık', () => {
  assert.equal(homes.length, 12)
  assert.equal(new Set(citizens.map((c) => c.name)).size, 17)
  for (const w of citizens) {
    assert.equal(w.locate(w.from - 180).state, 'home')
    assert.equal(w.locate(w.from - 0.5).state, 'walk')
    assert.equal(w.locate(w.from).state, 'work')
    assert.equal(w.locate(w.to).state, 'walk')
    assert.equal(w.locate(w.to + 180).state, 'home')
    assert.match(address(w.home.id, w.from)[0], new RegExp(w.name))
    for (let t = w.from - 160; t <= w.from; t += 0.25) {
      const p = w.locate(t).point
      if (p) assert.ok(canStand(true, p.x, p.z), w.name + ' ' + JSON.stringify(p))
    }
  }
})
test('Binalar hem yürüyüşü hem topu engeller, meydan dışında pas ve serbest top çalışır', () => {
  for (const h of [...houses, ...oldStreet]) {
    assert.ok(!canStand(true, h.x, h.z - 2))
    assert.ok(!freeAt(h.x, h.z - 2))
  }
  const c = outdoors()
  Object.assign(c.walk, { x: -31, z: -6, yaw: 0 })
  assert.equal(playBall(c), 'ready')
  assert.equal(playBall(c), 'kick')
  for (let i = 0; i < 75; i++) advanceSquare(c, () => {})
  assert.ok(c.walk.square.ball.z > -2)
  assert.ok(!canStand(true, 26, 5.7))
  assert.ok(!canStand(true, 45, 0))
})
test('Bostan hasadı ve uzak konum kayda girer, iş yerleri fiyat ve saate uyar', () => {
  const c = outdoors(),
    get = (id) => venues.find((v) => v.id === id)
  const memory = new Map(),
    store = { getItem: (k) => memory.get(k), setItem: (k, v) => memory.set(k, v) }
  Object.assign(c.walk, { x: -31.6, z: -35.2 })
  visit(c, get('farm'))
  saveSlot(store, 0, c)
  const same = loadSlot(store, 0)
  assert.equal(nearby(same)?.id, 'farm')
  visit(same, get('farm'))
  assert.equal(same.tomatoes, 3)
  same.minute = 960
  assert.match(visit(same, get('farm'))[0], /Kapalı/)
  same.minute = 480
  visit(same, get('wood'))
  assert.equal(same.money, 60)
  Object.assign(same.walk, { x: -25, z: -4.05 })
  assert.ok(use(same))
  assert.equal(same.page, 'diner')
  assert.equal(same.money, 60)
  move(same, -1.2, 0)
  assert.equal(nearby(same)?.id, 'soup')
  assert.ok(use(same))
  assert.equal(same.food, 89)
  assert.equal(same.money, 45)
})

test('İş yolundaki komşu selam verir, mesaide ikinci kez sokakta görünmez', () => {
  const gaye = citizens.find((w) => w.name === 'Gaye')
  const minute = gaye.from - 3
  const { point } = gaye.locate(minute)
  assert.equal(passerby(point, minute)?.name, 'Gaye')
  assert.match(address(gaye.home.id, minute)[0], /Gaye · Yolda/)
  assert.match(address(gaye.home.id, gaye.from)[0], /Gaye · Hastane/)
  assert.notEqual(passerby(point, gaye.from)?.name, 'Gaye')
})

test('Evdeki komşu kapıya çıkar, iş yolunda ve mesaide kapıda ikinci kez görünmez', () => {
  const selma = citizens.find((p) => p.id === 'tailor')
  const { id, spot } = selma.home
  assert.equal(knock(id, selma.from - 2, spot), undefined)
  assert.equal(knock(id, selma.from, spot), undefined)
  for (const direction of [-1, 1]) {
    const player = { x: spot.x + 0.5 * direction, z: spot.z - 0.58 }
    const reply = knock(id, 480, player)
    assert.equal(reply.person.name, 'Selma')
    assert.equal(doorstep(reply, player), undefined)
    reply.elapsed = 1.5
    const p = doorstep(reply, player)
    assert.ok(canStand(true, p.x, p.z))
    assert.ok(Math.hypot(p.x - player.x, p.z - player.z) > 1)
    assert.ok(p.wave > 0)
    assert.equal(Math.sign(p.face.x), direction)
    reply.elapsed = 8
    assert.equal(doorstep(reply, player), undefined)
  }
  const clinic = citizens.find((p) => p.id === 'clinic')
  assert.equal(knock(clinic.home.id, 540, clinic.home.spot).person.name, 'Nadir')
})
