import test from 'node:test'
import assert from 'node:assert/strict'
import {
  act, checkpoint, createCareer, deleteSlot, loadSlot, newFixture, qualifies, recordMatch, recovery,
  saveSlot, shirtPrint, starter, Street, validName, validProfile,
} from '../src/career.ts'
import { v } from '../src/match.ts'

function memory() {
  const items = new Map()
  return {
    items,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
    removeItem: (key) => items.delete(key),
  }
}
const begin = (changes = {}) => createCareer({ ...starter, ...changes }, 'test')
function run(c, ...actions) {
  for (const action of actions) assert.ok(act(c, action), c.page + ' / ' + action)
  return c
}
const square = () => run(begin(), 'touch', 'eat', 'leave')

test('K01 İpek Çağrı ve birleşik harfler, forma adı ve takım içi numara sınırları', () => {
  const c = begin({ name: '  İpek   Çağrı ', shirt: 'İpek Çağrı', foot: 1 })
  assert.equal(c.profile.name, 'İpek Çağrı')
  assert.equal(shirtPrint(c.profile.shirt), 'İPEK ÇAĞRI')
  assert.ok(validName('ğ'.repeat(18)))
  assert.ok(!validName('ğ'.repeat(19)))
  for (const s of [' ', '---', '<b>Ali</b>']) assert.ok(!validName(s))
  for (const number of [0, -2, 7, 8, 10.5, 100]) assert.ok(!validProfile({ ...starter, number }))
  const db = memory()
  saveSlot(db, 0, c)
  assert.deepEqual(loadSlot(db, 0).profile, c.profile)
})
test('K01 aynı girdi ve enerjiyle iki farklı görünüm aynı şutu üretir', () => {
  const shoot = (gender) => {
    const c = begin({ name: 'İpek Çağrı', skin: gender, gender, cut: gender, kit: gender, foot: gender })
    run(c, 'touch', 'fill', 'leave', 'wait', 'start')
    const m = newFixture(c)
    for (let i = 0; i < 53; i++)
      m.step({ move: v(1), press: i === 10 ? ['shoot'] : [], release: i === 34 ? ['shoot'] : [] })
    assert.equal(m.stats.shots, 1)
    return { ball: m.ball, events: m.events, position: m.snapshot() }
  }
  assert.deepEqual(shoot(0), shoot(1))
})
test('Sokaktaki çalışma yalnızca Asya’nın üç geri pası ayağa ulaştığında tamamlanır', () => {
  const c = run(begin(), 'touch', 'eat')
  const m = new Street()
  for (let n = 0; n < 270; n++) if (m.practice(n % 90 === 0)) run(c, 'pass')
  assert.equal(c.passes, 3)
  assert.equal(m.stats.completed, 3)
  assert.equal(m.owner, 0)
  assert.ok(!act(c, 'pass'))
  assert.equal(run(c, 'leave').minute, 600)
})
test('K10 satılan kefal yenmez, eksik malzeme diğerini tüketmez, kayıt çoğaltmaz', () => {
  const db = memory()
  const c = run(square(), 'pier', 'catch', 'sell')
  assert.equal(c.money, 90)
  assert.ok(!act(c, 'sell'))
  run(c, 'square', 'home')
  assert.ok(!act(c, 'cook'))
  assert.equal(c.tomatoes, 1)
  run(c, 'square', 'pier', 'catch', 'catch', 'square', 'home')
  const before = { ...c }
  c.food = before.food = 40
  run(c, 'cook')
  assert.ok(before.minute < 720 && c.minute >= 720)
  assert.equal(c.food, before.food - 8 + 45)
  assert.equal(c.energy, before.energy + 8)
  assert.equal(c.minute, before.minute + 20)
  assert.ok(!act(c, 'cook'))
  assert.equal(c.fish, 1)
  assert.equal(c.tomatoes, 0)
  saveSlot(db, 1, c)
  assert.deepEqual(loadSlot(db, 1), c)
  run(c, 'square', 'tomato')
  assert.equal(c.money, 70)
  assert.equal(c.tomatoes, 1)
})
test('K04 golsüz 76 davet getirir, 55 ve iki gol yetmez, üç maç ortalaması 65 yeterli', () => {
  for (const [grade, goals, invited] of [[76, 0, true], [55, 2, false]]) {
    const c = run(square(), 'wait', 'start')
    const m = newFixture(c)
    m.opportunities.fill(100)
    m.successes.fill(grade)
    for (let i = 0; i < goals; i++) m.log('goal', 0, 'Gol', 0)
    assert.ok(!recordMatch(c, m))
    m.phase = 'end'
    assert.ok(recordMatch(c, m))
    assert.ok(!recordMatch(c, m))
    assert.equal(c.history.length, 1)
    assert.equal(c.history[0].goals, goals)
    assert.equal(c.invited, invited)
    assert.equal(c.load, 28)
    assert.equal(c.energy, 46)
  }
  const series = (...scores) => qualifies(scores.map((grade) => ({ grade })))
  assert.ok(!series(64, 65, 65))
  assert.ok(series(64, 65, 66))
  assert.ok(series(41, 65, 65, 65))
  assert.ok(!series(50, 76))
})
test('İlk maçı ve rövanşı kaçırmak haftayı kilitlemez, aynı gece iki kez işlenmez', () => {
  const c = square()
  for (let day = 1; day <= 7; day++) {
    assert.equal(c.day, day)
    run(c, 'wait', 'miss', 'sleep')
    assert.ok(!act(c, 'sleep'))
    if (day < 7) run(c, 'up', 'eat')
  }
  assert.equal(c.missed, 7)
  assert.equal(c.page, 'finish')
  assert.ok(!c.invited)
})
test('Açlık ve susuzluk tek ceza uygular, dayanıklılık yenilenmesi en çok %20 düşer', () => {
  const c = begin()
  c.water = c.food = 0
  assert.equal(recovery(c), 0.9)
  c.energy = 29
  assert.equal(recovery(c), 0.8)
  const m = newFixture(c)
  m.think = () => {}
  m.players[0].stamina = m.players[1].stamina = 50
  m.step()
  assert.equal(m.players[0].stamina, 50 + 0.145 * 0.8)
  assert.equal(m.players[1].stamina, 50 + 0.145)
})
test('K15 dönüşümlü kayıt son kopya bozulduğunda öncekini açar ve dolu yuvayı korur', () => {
  const db = memory()
  const c = begin()
  assert.ok(saveSlot(db, 0, c))
  const before = structuredClone(c)
  run(c, 'touch')
  assert.ok(saveSlot(db, 0, c))
  assert.ok(!saveSlot(db, 0, before))
  assert.ok(!saveSlot(db, 0, createCareer(starter, 'different')))
  assert.equal(loadSlot(db, 2), null)
  db.setItem('yk.summer.0.0', '{')
  assert.deepEqual(loadSlot(db, 0), before)
})
test('Kariyer silme yalnız ilgili yuvanın iki kopyasını temizler ve eski sekme kaydı geri getiremez', () => {
  const db = memory()
  const c = begin(), neighbor = createCareer(starter, 'second')
  c.juggleBest = 31
  assert.ok(saveSlot(db, 0, c))
  const stale = loadSlot(db, 0)
  assert.ok(saveSlot(db, 0, c))
  assert.ok(saveSlot(db, 1, neighbor))
  assert.ok(!deleteSlot(db, 0, stale))
  assert.ok(!deleteSlot(db, 1, c))
  assert.equal(loadSlot(db, 0).juggleBest, 31)
  assert.ok(deleteSlot(db, 0, c))
  assert.equal(db.items.size, 1)
  assert.equal(loadSlot(db, 0), null)
  assert.ok(!saveSlot(db, 0, c, true))
  assert.deepEqual(loadSlot(db, 1), neighbor)
  const replacement = createCareer(starter, 'replacement')
  assert.ok(saveSlot(db, 0, replacement))
  assert.ok(!deleteSlot(db, 0, c))
  assert.equal(loadSlot(db, 0).juggleBest, 0)
})
test('Maçı bırakmak tek kez kaçırılmış maç olarak işlenir, yeni güne yarım maç taşınmaz', () => {
  const c = run(square(), 'wait', 'start')
  const m = newFixture(c)
  checkpoint(c, m)
  run(c, 'abandon')
  assert.equal(c.page, 'evening')
  assert.equal(c.history.length, 0)
  assert.equal(c.fixture, null)
  assert.ok(!act(c, 'abandon'))
  assert.equal(c.missed, 1)
  run(c, 'sleep')
  assert.equal(c.day, 2)
})
test('K15 vuruş hazırlığında maç kaydı yüklenince aynı temas, skor ve top hareketi sürer', () => {
  const db = memory()
  const c = run(square(), 'wait', 'start')
  const original = newFixture(c)
  original.step({ move: v(), press: ['pass'] })
  assert.ok(original.players[0].kick)
  assert.ok(checkpoint(c, original))
  saveSlot(db, 0, c)
  const restored = newFixture(loadSlot(db, 0))
  for (let n = 0; n < 1400; n++) {
    const input = { move: v(Math.sin(n / 80), Math.cos(n / 55)), press: n % 94 === 0 ? ['pass'] : [] }
    original.step(input)
    restored.step(input)
    assert.deepEqual(restored.ball, original.ball)
  }
  assert.deepEqual(restored.score, original.score)
  assert.deepEqual(restored.events, original.events)
  assert.deepEqual(restored.stats, original.stats)
})
