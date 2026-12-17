import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Triangle, Vector3 } from 'three'
import { demonstrate, Match, techniques, v } from '../src/match.ts'
import { starter } from '../src/career.ts'
import { ballLift, ballRadius, createAthlete } from '../src/view.js'

// Measure the actual triangles of the animated boot (including the sole) or head.
// A negative gap means the mesh penetrates the ball.
const defaultPlayer = createAthlete(new Group(), 0)
function contactGap({ tick, players: [p], ball }, player = defaultPlayer) {
  player.update(p, tick, 0, ball)
  player.obj.updateMatrixWorld(true)
  const kind = p.motion?.kind ?? p.action
  const side = p.motion?.side ?? (p.foot.x * p.face.z - p.foot.z * p.face.x < 0 ? -1 : 1)
  const joint = kind === 'header' ? player.head : player.legs[side === 1 ? 1 : 0].foot
  const center = new Vector3(ball.x, ball.y + ballLift, ball.z)
  const tri = new Triangle(), nearest = new Vector3()
  let distance = Infinity
  for (const mesh of joint.children) {
    const { index, attributes } = mesh.geometry
    for (let i = 0; i < index.count; i += 3) {
      tri.setFromAttributeAndIndices(attributes.position, index.getX(i), index.getX(i + 1), index.getX(i + 2))
      for (const vertex of [tri.a, tri.b, tri.c]) vertex.applyMatrix4(mesh.matrixWorld)
      tri.closestPointToPoint(center, nearest)
      distance = Math.min(distance, center.distanceTo(nearest))
    }
  }
  return distance - ballRadius
}

function checkContact(frame) {
  const gap = contactGap(frame)
  const p = frame.players[0]
  const kind = p.motion?.kind ?? p.action
  assert.ok(Math.abs(gap) <= 0.05, `${kind} · ${frame.tick}. kare · ${(gap * 100).toFixed(1)} cm`)
}

function checkGroundStrike(m, action) {
  const strike = m.snapshot()
  const p = strike.players[0]
  assert.equal(p.action, action)
  assert.ok(p.foot.contact)
  assert.equal(m.ball.last, 0)
  assert.equal(m.lastStrike, m.tick)
  checkContact(strike)
  assert.deepEqual(m.frames.at(-1), strike)
  for (let j = 0; j < 5; j++) m.step()
  assert.deepEqual(m.frames.find((f) => f.tick === strike.tick), strike)
  assert.equal(m.lastStrike, strike.tick)
}

for (const action of ['pass', 'through', 'cross', 'shoot']) {
  test(`K08 · ${action} için iki yönde, dururken ve hareketli vuruşta temas hatası en fazla 5 cm`, () => {
    const holds = action === 'pass' || action === 'through' ? [0] : [0, 18, 40]
    for (const side of [-1, 1])
      for (const pace of [0, 0.3, 1, 1.52])
        for (const assist of [false, true])
          for (const hold of holds)
            for (const dir of [v(side), v(0, -1), v(0.707 * side, 0.707)]) {
              const m = new Match()
              m.half = side === 1 ? 1 : 2
              m.setup(0, v())
              m.think = () => {}
              for (const p of m.players.slice(1)) {
                Object.assign(p, p.team ? v(-10 * side, 7 - 2 * p.id) : v(5 * side, p.id === 1 ? -4 : 4))
              }
              const speed = Math.min(1, pace)
              for (let t = 0; t < 30 + hold; t++) {
                m.step({
                  move: v(dir.x * speed, dir.z * speed),
                  sprint: pace > 1,
                  assist,
                  press: t === 12 ? [action] : [],
                  release: t === 12 + hold ? [action] : [],
                })
                if (m.lastStrike === m.tick) break
              }
              checkGroundStrike(m, action)
            }
  })
}

test('K08 · Asya’nın pasına gelişine şut ve tek pas da temas karesini korur', () => {
  for (const action of ['pass', 'shoot']) {
    const m = new Match()
    for (let t = 0; t < 90; t++) {
      m.step({
        move: t >= 12 ? v(1) : v(),
        press: t === 0 || t === 40 ? ['pass'] : t === 60 ? [action] : [],
        release: t === 63 ? [action] : [],
      })
      if (m.events.at(-1)?.direct) break
    }
    assert.ok(m.events.at(-1)?.direct)
    checkGroundStrike(m, action)
  }
})

for (const kind of ['tackle', 'slide', 'header', 'bicycle', 'volley']) {
  test(`${techniques[kind].label} önizlemesinde temas hatası en fazla 5 cm`, () => {
    const { frames, events } = demonstrate(kind)
    const { tick } = events.find((event) => event.kind === kind)
    checkContact(frames.find((f) => f.tick === tick))
    for (const frame of frames.filter((f) => Math.abs(f.tick - tick) === 1)) {
      assert.ok(contactGap(frame) >= -0.05)
      if (frame.tick < tick) assert.equal(frame.players[0].motion.contact, undefined)
    }
  })
}

// Vary the run and the request timing. Some crosses fall out of reach.
// Only strikes actually awarded by the simulation count as contact.
for (const kind of ['header', 'volley', 'bicycle']) {
  test(`${techniques[kind].label} için maç ve tekrar aynı temas karesini gösterir`, () => {
    const slots = new Set()
    for (let stop = 24; stop <= 58; stop += 3) {
      for (let when = 50; when < 93; when += 3) {
        const m = new Match()
        let strike
        for (let j = 0; j < 132; j++) {
          const press = []
          if (j === 0) press.push('pass')
          if (j === 24 || (j === 34 && kind === 'volley')) press.push('cross')
          if (j === when - 2 && kind === 'bicycle') press.push('slide')
          if (j === when) press.push('shoot')
          m.step({
            move: j >= 12 && j < stop ? v(1) : v(),
            press,
            release: j === when + 2 ? ['shoot', 'slide'] : [],
          })
          if (m.events.some((e) => e.tick === m.tick && e.id === 0 && e.kind === kind)) {
            strike = m.snapshot()
            assert.ok(strike.players[0].motion.contact)
            break
          }
        }
        if (!strike) continue
        slots.add(strike.tick % 4)
        checkContact(strike)
        assert.deepEqual(m.frames.at(-1), strike)
        for (let n = 0; n < 4; n++) m.step()
        const saved = m.frames.find((f) => f.tick === strike.tick)
        assert.deepEqual(saved, strike)
        assert.equal(new Set(m.frames.map((f) => Math.ceil(f.tick / 4))).size, Math.floor(m.tick / 4))
      }
    }
    assert.equal(slots.size, 4)
  })
}

test('Kariyerde farklı saç, saç bandı ve yüz seçenekleriyle kafa vuruşu teması korunur', () => {
  const { frames, events } = demonstrate('header')
  const { tick } = events.find(e => e.kind === 'header')
  const frame = frames.find(f => f.tick === tick)
  for (const face of [0, 1])
    for (const cut of [0, 1, 2])
      for (const band of [0, 1]) {
        const player = createAthlete(new Group(), 0, { ...starter, face, cut, band })
        const gap = contactGap(frame, player)
        assert.ok(Math.abs(gap) <= .05, JSON.stringify({face, cut, band, gap}))
      }
})
