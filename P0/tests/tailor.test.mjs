import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, starter, newFixture, saveSlot, loadSlot, validProfile, act } from '../src/career.ts'
import { enter, elapse, move, nearby, use, canStand } from '../src/life.ts'
import { askSelma, tryOn, wear, stands } from '../src/tailor.ts'
import { venues, visit } from '../src/town.ts'
import { citizens } from '../src/schedule.ts'

const shop = venues.find((v) => v.id === 'tailor')
const boots = venues.find((v) => v.id === 'boots')

function outside() {
  const c = createCareer({ ...starter, kit: 2, foot: 1, number: 23 }, 'tailor')
  c.page = 'square'
  c.minute = 600
  Object.assign(enter(c), { x: shop.spot.x, z: shop.spot.z + 0.8 })
  return c
}
function press(c, id) {
  assert.equal(nearby(c)?.id, id)
  assert.ok(use(c))
}
function reload(c) {
  const map = new Map()
  const store = { getItem: (k) => map.get(k), setItem: (k, v) => map.set(k, v) }
  assert.ok(saveSlot(store, 0, c))
  const next = loadSlot(store, 0)
  enter(next)
  return next
}
test('Selma işteyken terzi açılır. Kapıdan geçmek saati, tokluğu ve parayı değiştirmez', () => {
  const c = outside()
  const selma = citizens.find((p) => p.id === 'tailor')
  assert.equal(selma.locate(480).state, 'home')
  for (const t of [599, 1080]) {
    c.minute = t
    assert.equal(use(c), false)
    assert.notEqual(selma.locate(t).state, 'work')
  }
  for (const t of [600, 750, 1050]) {
    c.minute = t
    press(c, 'tailor')
    assert.equal(c.page, 'tailor')
    assert.equal(selma.locate(t).state, 'work')
    assert.equal(nearby(c), undefined)
    assert.ok(canStand('tailor', c.walk.x, c.walk.z))
    move(c, 0, 3)
    press(c, 'exitTailor')
    assert.equal(nearby(c)?.id, 'tailor')
    assert.deepEqual([c.page, c.minute, c.food, c.money], ['square', t, 54, 60])
  }
})
test('Askılar yürüyerek erişilebilir. Prova kaydı değiştirmez, eski forma görevsiz giyilemez', () => {
  for (const stand of stands) {
    const c = outside()
    press(c, 'tailor')
    assert.equal(canStand('tailor', stand.x, stand.z), false)
    if (stand.z < 0) move(c, 0, -2.03)
    move(c, stand.x, 0)
    move(c, 0, stand.z < 0 ? -1.96 : -0.21)
    assert.equal(nearby(c)?.id, stand.id)
    if (stand.id === 'heritage') {
      assert.equal(use(c), false)
      assert.equal(wear(c, stand.id), false)
      continue
    }
    const before = JSON.stringify(c)
    const draft = tryOn(c, stand.id)
    assert.equal(draft.pattern, stand.id)
    assert.equal(JSON.stringify(c), before)
    assert.ok(use(c))
    assert.equal(c.profile.pattern, undefined)
    assert.ok(wear(c, stand.id))
    assert.deepEqual(reload(c).profile, draft)
  }
})
test('Ulaş’tan alınan ilk forma diğer gün de teslim edilir, dikim ve desen saklanır', () => {
  let c = outside()
  press(c, 'tailor')
  move(c, 0, -2.1)
  move(c, -3.6, 0)
  press(c, 'selma')
  assert.equal(c.restoration, 'asked')
  move(c, 3.6, 0)
  move(c, 0, 4)
  press(c, 'exitTailor')
  Object.assign(c.walk, { x: boots.spot.x, z: boots.spot.z + 0.8 })
  c.minute = 599
  assert.match(visit(c, boots)[0], /Kapalı/)
  assert.equal(c.restoration, 'asked')
  c.minute = 623
  assert.match(visit(c, boots)[0], /Sol.*Selma/)
  assert.equal(c.restoration, 'found')
  assert.ok(elapse(c, 450))
  assert.ok(act(c, 'sleep'))
  c = reload(c)
  assert.equal(c.restoration, 'found')
  assert.equal(c.day, 2)
  move(c, 2.8, 0)
  move(c, 0, -4.25)
  press(c, 'door')
  c.minute = 600
  Object.assign(c.walk, { x: shop.spot.x, z: shop.spot.z + 0.8 })
  press(c, 'tailor')
  move(c, 0, -2.1)
  move(c, -3.6, 0)
  press(c, 'selma')
  press(c, 'selma')
  assert.equal(c.restoration, 'stitched')
  move(c, 3.6, 0)
  move(c, 0, -1.2)
  press(c, 'heritage')
  const fixture = JSON.stringify(newFixture(c))
  assert.ok(wear(c, 'heritage'))
  assert.equal(c.profile.pattern, 'heritage')
  assert.equal(c.profile.number, 23)
  assert.equal(c.profile.casualKit, 2)
  assert.equal(c.money, 60)
  assert.equal(JSON.stringify(newFixture(c)), fixture)
  c = reload(c)
  assert.equal(c.profile.pattern, 'heritage')
  assert.equal(c.restoration, 'stitched')
  assert.equal(nearby(c).id, 'heritage')
})
test('Eski kayıt ve Selma’nın evindeki ipucu desteklenir. Kapalıyken Ulaş eski formayı vermez', () => {
  const old = outside()
  delete old.restoration
  const c = reload(old)
  assert.ok(validProfile(c.profile))
  assert.equal(validProfile({ ...c.profile, pattern: 'unknown' }), false)
  assert.equal(validProfile({ ...c.profile, casualKit: -1 }), false)
  assert.ok(!wear(c, 'ferry'))
  c.minute = 489
  assert.match(askSelma(c)[0], /Kramponcu/)
  visit(c, boots)
  assert.equal(c.restoration, 'asked')
  c.minute = 600
  visit(c, boots)
  askSelma(c)
  assert.equal(c.restoration, 'found')
})
