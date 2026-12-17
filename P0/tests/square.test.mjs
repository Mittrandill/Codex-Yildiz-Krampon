import assert from 'node:assert/strict'
import test from 'node:test'
import { createCareer, starter, saveSlot, loadSlot } from '../src/career.ts'
import { enter, nearby, canStand } from '../src/life.ts'
import { playBall, plaza, advanceSquare, canRest, finishRest } from '../src/square.ts'
import { KeepUps } from '../src/juggle.ts'

function square(x = 0, z = -2.55, yaw = -Math.PI / 4) {
  const c = createCareer(starter, 'town')
  c.page = 'square'
  Object.assign(enter(c), { x, z, yaw, ate: false })
  return c
}
function advance(c, ticks) {
  const events = []
  for (let i = 0; i < ticks; i++) advanceSquare(c, (e) => events.push(e))
  return events
}
function reload(c) {
  const map = new Map(),
    db = { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) }
  assert.ok(saveSlot(db, 0, c))
  const restored = loadSlot(db, 0)
  enter(restored)
  return restored
}
test('Asya’nın dönüş pasında iki tık duyulur, oyuncu kaçırırsa sayı gelmez', () => {
  for (const catchIt of [true, false]) {
    const c = square()
    assert.equal(playBall(c), 'ready')
    assert.equal(playBall(c), 'kick')
    assert.equal(playBall(c), false)
    assert.deepEqual(advance(c, 52), ['tap', 'tap', 'back'])
    assert.equal(c.passes, 0)
    if (!catchIt) c.walk.x = 5
    advance(c, 120)
    assert.equal(c.passes, catchIt ? 1 : 0)
    assert.equal(c.page, 'square')
  }
})
test('Meyve tek fiziksel temasta düşer ve kaydı açınca ağaç yeniden ürün vermez', () => {
  let c = square(0.6, -2.55, Math.PI / 2)
  playBall(c)
  assert.equal(advance(c, 75).length, 0)
  playBall(c)
  assert.ok(advance(c, 54).includes('orange'))
  c = reload(c)
  const { x, z } = c.walk.square.drops[0]
  assert.ok(canStand(true, x, z))
  Object.assign(c.walk, { x, z })
  assert.equal(c.oranges, 0)
  advance(c, 30)
  assert.equal(c.oranges, 1)
  assert.equal(c.walk.square.drops.length, 0)
  c = reload(c)
  Object.assign(c.walk, { x: 0.6, z: -2.55, yaw: Math.PI / 2 })
  c.walk.square.ball = null
  playBall(c)
  playBall(c)
  assert.ok(!advance(c, 90).includes('orange'))
  assert.equal(c.oranges, 1)
})
test('Dinlenme, portakal ve zaman bedeli yalnız doğru bankta uygulanır', () => {
  const c = square(1.58, 3.18)
  const seat = nearby(c)
  assert.equal(seat.id, 'bench')
  c.load = 16
  c.oranges = 1
  c.walk.x = 6
  assert.equal(finishRest(c, seat), false)
  c.walk.x = 1.58
  assert.equal(finishRest(c, seat), true)
  assert.deepEqual([c.energy, c.load, c.food, c.oranges, c.minute], [80, 10, 64, 0, 510])
  c.minute = 1021
  assert.equal(canRest(c), false)
  assert.equal(finishRest(c, seat), false)
})
function lift(c, j, ticks) {
  assert.ok(j.press(c))
  for (let i = 0; i < ticks; i++) j.step(c)
  j.release(c)
  for (let i = 0; i < 17; i++) j.step(c)
  assert.equal(j.score, 0)
  assert.equal(j.last, 'lift')
}
test('Güç ve bırakma zamanı ayak, diz ve kafa vuruşlarını belirler', () => {
  for (const [ticks, kind] of [
    [0, 'foot'],
    [9, 'knee'],
    [28, 'head'],
  ]) {
    const c = square(),
      j = new KeepUps()
    lift(c, j, ticks)
    for (let i = 0; i < 120 && !j.window(c); i++) j.step(c)
    assert.equal(j.window(c), kind)
    assert.ok(j.press(c))
    j.release(c)
    assert.equal(c.juggleBest, 0)
    for (let i = 0; i < 20; i++) j.step(c)
    assert.equal(j.score, 1)
    assert.equal(j.last, kind)
    assert.equal(c.juggleBest, 1)
  }
})
test('Iska, yere düşme ve yeniden yükleme rekoru düşürmez. Diğer yuva ayrı kalır', () => {
  const c = square(),
    j = new KeepUps()
  lift(c, j, 0)
  for (let i = 0; i < 360 && j.active; i++) {
    if (j.score < 5 && j.window(c)) {
      j.press(c)
      j.release(c)
    }
    j.step(c)
  }
  assert.equal(j.active, false)
  assert.equal(j.score, 5)
  assert.equal(reload(c).juggleBest, 5)
  lift(c, j, 27)
  j.press(c)
  j.release(c)
  assert.ok(j.missed > 0)
  for (let i = 0; i < 160; i++) j.step(c)
  assert.equal(j.score, 0)
  assert.equal(c.juggleBest, 5)
  assert.equal(square().juggleBest, 0)
})
test('Top uzaktayken havaya kaldırılamaz, son anda uzaklaşınca sektirme sayılmaz', () => {
  const c = square(),
    j = new KeepUps()
  playBall(c)
  playBall(c)
  advance(c, 18)
  assert.equal(j.press(c), false)
  plaza(c.walk).ball = null
  lift(c, j, 16)
  for (let i = 0; i < 120 && !j.window(c); i++) j.step(c)
  j.press(c)
  j.release(c)
  c.walk.x += 2
  for (let i = 0; i < 90; i++) j.step(c)
  assert.equal(j.score, 0)
  assert.equal(j.active, false)
})
