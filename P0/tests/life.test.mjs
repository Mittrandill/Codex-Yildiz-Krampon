import test from 'node:test'
import assert from 'node:assert/strict'
import { act, createCareer, loadSlot, newFixture, recordMatch, saveSlot, starter } from '../src/career.ts'
import { canStand, elapse, enter, leavePitch, move, nearby, use, visible } from '../src/life.ts'

function start() {
  const c = createCareer(starter, 'walk')
  enter(c)
  return c
}
function stand(c, x, z) {
  assert.ok(canStand(c.page === 'square', x, z), [x, z].join(', '))
  Object.assign(c.walk, { x, z })
}
function interact(c, id) {
  assert.equal(nearby(c)?.id, id)
  assert.ok(use(c), id)
}
test('Aynı yoldan iki geçişte yalnız etkileşim kahvaltı süresini ve tokluğu değiştirir', () => {
  for (const eat of [false, true]) {
    const c = start()
    assert.ok(!use(c))
    move(c, 0, 0.48)
    move(c, 5.36, 0)
    assert.equal(nearby(c)?.id, 'table')
    if (eat) interact(c, 'table')
    move(c, 2.74, 0)
    assert.equal(c.minute, eat ? 495 : 480)
    assert.equal(c.food, eat ? 84 : 54)
    assert.equal(c.page, 'home')
    assert.equal(visible(c, 'table'), !eat)
    move(c, -2.74, 0)
    if (eat) assert.ok(!use(c))
    assert.equal(c.minute, eat ? 495 : 480)
  }
})
test('Kapının önünden geçmek, duvara veya masaya yürümek sahneyi değiştirmez', () => {
  const c = start()
  stand(c, 0, -2.45)
  assert.equal(nearby(c)?.id, 'door')
  move(c, -1.8, 0)
  assert.equal(c.page, 'home')
  assert.equal(nearby(c)?.id, 'mirror')
  move(c, 0, -9)
  assert.ok(c.walk.z > -2.61)
  stand(c, 2.55, 2)
  move(c, 0, -6)
  assert.ok(c.walk.z >= 1.46)
  stand(c, 0, -2.65)
  interact(c, 'door')
  assert.equal(c.page, 'square')
  assert.equal(c.minute, 480)
  assert.ok(!use(c))
  move(c, 0, -0.67)
  interact(c, 'home')
  assert.equal(c.page, 'home')
  assert.equal(c.minute, 480)
})
test('Matara ve kahvaltı ayrı işler, kayıt yükleyince konum ve tüketilenler korunur', () => {
  const c = start()
  stand(c, 2, -2)
  interact(c, 'sink')
  assert.equal(c.water, 95)
  assert.ok(!use(c))
  stand(c, 2, 2)
  interact(c, 'table')
  const map = new Map()
  const storage = { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) }
  assert.ok(saveSlot(storage, 0, c))
  const saved = loadSlot(storage, 0)
  enter(saved)
  assert.deepEqual(saved.walk, c.walk)
  assert.equal(saved.food, 84)
  assert.ok(!use(saved))
  stand(saved, 2, -2)
  assert.ok(!use(saved))
  assert.equal(saved.water, 95)
})
test('Meydanda deniz sınırı, iskele, kefal satışı, manav ve eve dönüş', () => {
  const c = start()
  stand(c, 0, -2.6)
  interact(c, 'door')
  assert.ok(!canStand(true, 1, 6))
  assert.ok(canStand(true, -3, 6))
  stand(c, -3, 7.33)
  interact(c, 'pier')
  assert.ok(act(c, 'catch'))
  assert.ok(act(c, 'square'))
  assert.equal(c.minute, 500)
  assert.equal(enter(c).z, 7.33)
  stand(c, -1.96, 3.56)
  interact(c, 'sell')
  assert.ok(!use(c))
  stand(c, -7, -1.24)
  interact(c, 'market')
  assert.equal(c.money, 70)
  assert.equal(c.tomatoes, 2)
  stand(c, 0, -3.3)
  interact(c, 'home')
  stand(c, 4.3, -2.02)
  assert.ok(!use(c))
  assert.equal(c.tomatoes, 2)
})
test('Takım saati, akşam, yatak ve yeni sabah tek kez işlenir', () => {
  const c = start()
  assert.ok(!elapse(c, 570))
  assert.equal(c.minute, 1050)
  assert.ok(!visible(c, 'table'))
  assert.ok(elapse(c, 1))
  assert.equal(c.page, 'evening')
  enter(c)
  assert.ok(!visible(c, 'door'))
  assert.ok(!elapse(c, 60))
  assert.equal(c.missed, 1)
  stand(c, -3, -1)
  interact(c, 'bed')
  enter(c)
  assert.ok(!visible(c, 'bed'))
  assert.ok(visible(c, 'table'))
  assert.ok(visible(c, 'sink'))
  assert.equal(c.day, 2)
  assert.equal(c.minute, 480)
})
test('Maçtan meydana çıkınca saat bekler, kapıdan girince aynı maç sürer', () => {
  const c = start()
  stand(c,0,-2.65)
  interact(c,'door')
  stand(c,8,-2.61)
  interact(c,'pitch')
  assert.ok(act(c,'start'))
  c.juggleBest = 18
  let m = newFixture(c)
  m.score = [2,1]
  for (const phase of ['live','break']) {
    m.phase = phase
    m.tick = phase === 'live' ? 938 : 5400
    assert.ok(leavePitch(c,m))
    assert.equal(c.page, 'square')
    assert.equal(c.juggleBest, 18)
    assert.ok(canStand(true,c.walk.x,c.walk.z))
    assert.equal(nearby(c).id,'pitch')
    assert.ok(!elapse(c,80))
    assert.equal(c.minute,1080)
    assert.equal(c.missed,0)
    stand(c,0,-3.2)
    interact(c,'home')
    assert.ok(!elapse(c,1))
    stand(c,0,-2.65)
    interact(c,'door')
    stand(c,8,-2.61)
    interact(c,'pitch')
    const restored = newFixture(c)
    assert.deepEqual(restored.score,m.score)
    assert.equal(restored.tick,m.tick)
    assert.equal(restored.phase,phase)
    m = restored
  }
  m.phase = 'end'
  assert.ok(!leavePitch(c,m))
  assert.ok(recordMatch(c,m))
  assert.equal(c.page,'evening')
  assert.equal(c.fixture,null)
  assert.equal(c.history.length,1)
})
test('Eski kayıtlar yürünebilir bir konumdan açılır ve maç saati geri gitmez', () => {
  for (const page of ['breakfast', 'home', 'square', 'evening', 'morning']) {
    const c = createCareer(starter, 'old')
    delete c.walk
    c.page = page
    const w = enter(c)
    assert.ok(canStand(page === 'square', w.x, w.z))
  }
  const c = start()
  stand(c, 0, -2.65)
  interact(c, 'door')
  elapse(c, 440)
  stand(c, -2.68, -1.15)
  interact(c, 'asya')
  assert.ok(act(c, 'leave'))
  assert.equal(c.minute, 920)
  stand(c, 8, -2.65)
  interact(c, 'pitch')
  assert.equal(c.page, 'teams')
  assert.equal(c.minute, 1050)
})

test('Yürüyüşte ve koşuda düz zemine basan ayak kaymaz', async () => {
  const { Group, Vector3 } = await import('three')
  const { createAthlete } = await import('../src/view.js')
  const { gait } = await import('../src/life.ts')
  const player = createAthlete(new Group(), 0, { ...starter, casual: true })
  for (const speed of [3, 4.8]) {
    for (const j of [0, 1]) {
      let planted
      for (let n = 0; n <= 18; n++) {
        const step = (1 - j) * Math.PI + (n / 18 - 0.5) * Math.PI
        player.update(
          {
            walking: true,
            step,
            guard: 0,
            x: 0,
            z: step / gait,
            face: { x: 0, z: 1 },
            v: { x: 0, z: speed },
          },
          n,
          0,
          null,
        )
        const sole = player.legs[j].foot.localToWorld(new Vector3(0, -0.103, 0.05))
        planted ??= sole
        assert.ok(Math.abs(sole.y) < 0.003)
        assert.ok(sole.distanceTo(planted) < 0.003)
      }
    }
  }
})
