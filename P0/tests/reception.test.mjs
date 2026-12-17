import test from 'node:test'
import assert from 'node:assert/strict'
import { Match, R, dist, v } from '../src/match.ts'

function arrival({ side = 0.7, speed = 10, pass = true, height = R, vy = 0, sprint = false }) {
  const m = new Match()
  m.think = () => {}
  m.owner = -1
  m.restart = 0
  Object.assign(m.players[0], { x: 0, z: 0, v: sprint ? v(5) : v() })
  m.players.slice(1).forEach((p) => Object.assign(p, v(-9, 6 - 2 * p.id)))
  Object.assign(m.ball, {
    x: sprint ? 1.5 : -1.5,
    z: side,
    y: height,
    vy,
    last: 1,
    v: v(sprint ? -speed : speed),
  })
  m.pending = pass ? { from: 1, to: 0 } : null
  for (let i = 0; i < 36; i++) m.step({ move: sprint ? v(1) : v(), sprint })
  return m
}

for (const [description, options] of [
  ['yandan gelen pas', {}],
  ['hızlı pas', { speed: 17, side: 0.61 }],
  ['depar sırasında açılan top', { pass: false, sprint: true }],
  ['göğüs hizasında inen orta', { height: 1.82, vy: -1, side: 0.37 }],
  ['koşarken düşen hava topu', { height: 1.34, vy: -1.1, side: 0.39, pass: false, sprint: true }],
  ['alçaktan seken top', { height: 0.91, vy: -1.3, side: 0.6, pass: false }],
])
  test('İlk kontrol · ' + description, () => {
    const m = arrival(options)
    assert.equal(m.owner, 0)
    assert.equal(m.ball.y, R)
    assert.ok(dist(m.players[0], m.ball) < 0.8)
    assert.equal(m.events.filter((e) => e.kind === 'receive').length, 1)
    assert.equal(m.events.filter((e) => e.kind === 'complete').length, options.pass === false ? 0 : 1)
  })

test('Üstten veya uzaktan geçen top ve sert şut otomatik toplanmaz', () => {
  for (const options of [
    { height: 2.65, side: 0.2 },
    { side: 0.97 },
    { height: 1.5, vy: 3, side: 0.36 },
    { speed: 19, pass: false, side: 0.56 },
  ]) {
    assert.equal(arrival(options).owner, -1)
  }
})

test('Asya’nın iki farklı ortası şut komutu yokken kontrol edilir, ilk pas için yere düşüş beklenir', () => {
  for (const low of [true, false]) {
    const m = new Match()
    let passed = false
    for (let j = 0; j < 114; j++) {
      const send = m.owner === 0 && m.players[0].action === 'cushion' && !passed
      m.step({
        move: j >= 12 && j < 42 ? v(1) : v(),
        press: j === 0 || send ? ['pass'] : j === 24 || (j === 34 && low) ? ['cross'] : [],
      })
      if (send) passed = true
    }
    assert.equal(m.events.filter((e) => e.kind === 'receive' && e.id === 0).length, 1)
    assert.equal(m.events.filter((e) => e.kind === 'pass' && e.id === 0).length, 2)
    assert.ok(!m.events.some((e) => e.kind === 'miss' && e.id === 0))
  }
})
