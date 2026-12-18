import test from 'node:test'
import assert from 'node:assert/strict'
import { act, createCareer, loadSlot, saveSlot, starter } from '../src/career.ts'
import { canStand, elapse, enter, move, nearby, use } from '../src/life.ts'
import { hasNote, hasParcel } from '../src/diner.ts'

function outsideDiner() {
  const c = createCareer(starter, 'diner')
  c.page = 'square'
  Object.assign(enter(c), { x: -25, z: -4.05 })
  return c
}
function interact(c, id) {
  assert.equal(nearby(c)?.id, id)
  assert.ok(use(c), id)
}
function reload(c) {
  const values = new Map()
  const store = { getItem: (k) => values.get(k), setItem: (k, v) => values.set(k, v) }
  assert.ok(saveSlot(store, 0, c))
  const copy = loadSlot(store, 0)
  enter(copy)
  return copy
}
test('Lokanta eşiği saat ve ücret almadan iki yönde çalışır, kapanışta içeri girilmez', () => {
  const c = outsideDiner()
  delete c.lunch
  c.minute = 1260
  assert.equal(use(c), false)
  assert.equal(c.page, 'square')
  c.minute = 480
  for (let i = 0; i < 2; i++) {
    interact(c, 'diner')
    assert.equal(c.page, 'diner')
    assert.equal(nearby(c), undefined)
    move(c, 0, -10)
    assert.ok(c.walk.z >= -0.82)
    assert.ok(!canStand('diner', 0, -1.6))
    interact(c, 'hande')
    move(c, 0, 6)
    interact(c, 'exitDiner')
    assert.equal(nearby(c)?.id, 'diner')
    assert.equal(c.minute, 480)
    assert.equal(c.money, 60)
    assert.equal(c.food, 54)
  }
})
test('İki masada da tokluk ve para sınırı korunur', () => {
  for (const side of [-1, 1]) {
    const c = outsideDiner()
    interact(c, 'diner')
    move(c, side * 3, 0)
    c.money = 14
    assert.equal(nearby(c).id, 'soup')
    assert.equal(use(c), false)
    assert.equal(c.food, 54)
    c.money = 45
    interact(c, 'soup')
    assert.equal(c.food, 89)
    interact(c, 'soup')
    assert.equal(c.food, 100)
    assert.equal(use(c), false)
    assert.equal(c.money, 15)
  }
})
test('Eksik malzeme harcanmaz. Paket kayıtla taşınır, paylaşım sonrasında Asya tekrar paslaşır', () => {
  let c = outsideDiner()
  interact(c, 'diner')
  move(c, 0, -2.4)
  move(c, 1.5, 0)
  assert.equal(nearby(c)?.id, 'pack')
  assert.equal(use(c), false)
  assert.equal(c.tomatoes, 1)
  c.fish = 2
  c.tomatoes = 0
  assert.equal(use(c), false)
  assert.equal(c.fish, 2)
  c.tomatoes = 2
  interact(c, 'pack')
  c = reload(c)
  assert.equal(c.page, 'diner')
  assert.equal(nearby(c).id, 'pack')
  assert.ok(hasParcel(c))
  assert.equal(use(c), false)
  assert.deepEqual([c.fish, c.tomatoes], [1, 1])
  move(c, -1.5, 0)
  move(c, 0, 4)
  interact(c, 'exitDiner')
  Object.assign(c.walk, { x: -2.75, z: 0.74 })
  interact(c, 'asya')
  assert.equal(c.page, 'square')
  assert.equal(c.food, 74)
  assert.ok(!hasParcel(c))
  assert.ok(!hasNote(c))
  interact(c, 'asya')
  assert.equal(c.page, 'street')
  assert.ok(act(c, 'leave'))
  Object.assign(c.walk, { x: -25, z: -4.05 })
  interact(c, 'diner')
  move(c, 0, -2.4)
  move(c, 1.5, 0)
  assert.equal(use(c), false)
  assert.equal(elapse(c, 571), true)
  assert.equal(c.page, 'evening')
  assert.ok(act(c, 'sleep'))
  c = reload(c)
  assert.ok(hasNote(c))
  assert.equal(c.day, 2)
  assert.ok(!c.walk.visits)
})
test('Pas çalışması bitse de Asya paketi alır. Maç beklerken saat sabit kalır', () => {
  const c = outsideDiner()
  c.minute = 1080
  c.fixture = 'paused'
  c.passes = 3
  c.fish = 1
  interact(c, 'diner')
  assert.ok(!elapse(c, 20))
  assert.equal(c.minute, 1080)
  move(c, 0, -2.4)
  move(c, 1.5, 0)
  interact(c, 'pack')
  move(c, -1.5, 0)
  move(c, 0, 4)
  interact(c, 'exitDiner')
  Object.assign(c.walk, { x: -2.75, z: 0.74 })
  interact(c, 'asya')
  assert.equal(c.passes, 3)
  assert.equal(c.fixture, 'paused')
  assert.equal(use(c), false)
})

test('Eski kayıt yemek alanı olmadan yüklenir ve sandviç ilk seferde kaydolur', () => {
  const c = outsideDiner()
  delete c.lunch
  const old = reload(c)
  assert.ok(!hasParcel(old))
  assert.ok(!hasNote(old))
  interact(old, 'diner')
  move(old, 0, -2.4)
  move(old, 1.5, 0)
  old.fish = 1
  interact(old, 'pack')
  assert.ok(hasParcel(reload(old)))
})
