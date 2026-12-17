import test from 'node:test'
import assert from 'node:assert/strict'
import {
  Match,
  MatchClock,
  HALF,
  HZ,
  SETUP_TICKS,
  observation,
  reviewLoss,
  R,
  v,
  dist,
  demonstrate,
  techniques,
  tricks,
} from '../src/match.ts'

test('Top kaybı tekrarı pasın hedefini eler, yalnız o pozisyondaki açık hattı gösterir', () => {
  const m = new Match()
  for (let t = 0; t < 70; t++) m.step({ move: v(1), press: t === 43 ? ['pass'] : [] })
  const e = m.events.find((e) => e.loss)
  assert.equal(e.kind, 'intercept')
  assert.equal(e.loss.cause, 'pass')
  assert.equal(e.loss.target, 1)
  assert.equal(e.loss.rival, 4)
  const before = structuredClone(m.frames)
  const note = reviewLoss(m.frames, e)
  assert.equal(note.mate, 2)
  assert.ok(note.tick < e.loss.decision && e.loss.decision < e.tick)
  assert.ok(m.frames.some((f) => f.tick === e.tick))
  for (let j = 0; j < 120; j++) m.step()
  assert.deepEqual(reviewLoss(m.frames, e), note)
  assert.deepEqual(m.frames.slice(0, before.length), before)
  const decision = before.find((f) => f.tick === note.tick)
  const marker = decision.players[3]
  Object.assign(marker, v(decision.players[2].x, decision.players[2].z))
  assert.equal(reviewLoss(before, e).mate, -1)
  assert.equal(reviewLoss(m.frames, m.events.find((e) => e.kind === 'cue')), null)
})

test('Top sürme, vuruş hazırlığı ve çizgi kaybı ayrılır, yalancı vuruş kaydı oluşmaz', () => {
  for (const action of ['shoot', 'cross', 'carry', 'out']) {
    const m = new Match()
    const prepare = action === 'shoot' || action === 'cross'
    for (let t = 0; t < 88; t++) {
      m.step({
        move: action === 'out' ? v(0, -1) : v(1),
        sprint: true,
        press: prepare && t === 50 ? [action] : [],
      })
    }
    const losses = m.events.filter((e) => e.loss)
    assert.equal(losses.length, 1)
    const e = losses[0]
    assert.equal(e.loss.cause, prepare ? 'windup' : 'carry')
    assert.equal(e.loss.rival, action === 'out' ? -1 : 3)
    assert.ok(m.frames.some((f) => f.tick === e.tick))
    if (prepare) {
      assert.ok(reviewLoss(m.frames, e).tick < 51)
      assert.equal(m.stats.passes + m.stats.shots, 0)
    }
  }
})

test('Rakibin kaybı ve arkadaşının kesilen pası oyuncuya yüklenmez', () => {
  const m = new Match()
  m.owner = -1
  m.possession = 0
  m.pending = { from: 1, to: 0 }
  Object.assign(m.players[4], v(0, 0.05))
  m.control()
  assert.ok(m.events.some((e) => e.kind === 'intercept'))
  assert.ok(!m.events.some((e) => e.loss))
  const { events } = demonstrate('tackle')
  assert.ok(events.some((e) => e.kind === 'tackle'))
  assert.ok(!events.some((e) => e.loss))
})

test('Santradan düz veya kısa çapraz koşuyla savunmanın içinden yürüyerek gol atılmaz', () => {
  for (const sprint of [false, true])
    for (const side of [-1, 1])
      for (let j = 0; j <= 54; j++) {
        const m = new Match()
        for (let t = 0; t < 248; t++) {
          m.step({ move: t < j ? v(0.707, side * 0.707) : v(1), sprint })
          if (m.freeze || m.possession === 1 || m.setPiece) break
        }
        assert.equal(m.score[0], 0, JSON.stringify({ sprint, side, j }))
        if (j === 0)
          assert.ok(m.events.some((e) => ['stop', 'tackle', 'slide', 'shoulder'].includes(e.kind)))
      }
  const open = new Match()
  open.think = () => {}
  open.players.slice(1).forEach((p) => Object.assign(p, v(-9, 6 - p.id * 2)))
  for (let n = 0; n < 130; n++) open.step({ move: v(1), sprint: true })
  assert.equal(open.score[0], 1)
})
const trickKeys = (kind) => (kind === 'fakeShot' ? ['shoot', 'skill'] : [kind])
test('İki hücum yönünde dört çalım da seçilen tarafa çıkar ve temas aralarında top serbest kalır', () => {
  for (const kind of Object.keys(tricks))
    for (const attack of [1, -1])
      for (const side of [1, -1])
        for (const sprint of [true, false]) {
          const m = new Match()
          m.half = attack === 1 ? 1 : 2
          m.setup(0, v())
          m.think = () => {}
          m.players.slice(1).forEach((p) => Object.assign(p, v(-9 * attack, 6 - p.id * 2)))
          const p = m.players[0]
          for (let t = -18; t < tricks[kind].beats.length * 6; t++) {
            const b = m.ball
            const next = v(b.x + b.v.x / HZ, b.z + b.v.z / HZ)
            m.step({
              move: t === 0 ? v(0, side) : v(attack),
              sprint,
              press: t === 0 || t === 4 ? trickKeys(kind) : [],
            })
            if (t >= 0) {
              assert.equal(m.owner, 0)
              assert.equal(p.motion?.kind, kind)
              if (t % 6 !== 0) assert.ok(dist(b, next) < 1e-8)
              assert.ok(dist(p, b) < 0.79)
            }
          }
          assert.ok(p.z * side > 0.4 && p.stamina < 100)
          m.step({ move: v(), press: trickKeys(kind) })
          assert.equal(m.events.filter((e) => e.kind === kind).length, 1)
          assert.equal(p.motion, null)
        }
})
test('Ulaşılamayan topa çalım uygulanmaz, başlamış çalım müdahaleyi engellemez', () => {
  for (const kind of Object.keys(tricks)) {
    const m = new Match()
    m.ball.x = 0.35
    m.step({ move: v(), press: trickKeys(kind) })
    assert.ok(!m.players[0].motion && !m.events.some((e) => e.kind === kind))
    const duel = new Match()
    duel.step({ move: v(1), press: trickKeys(kind) })
    const b = duel.ball
    Object.assign(duel.players[3], v(b.x + 0.31, b.z))
    b.v = v(3)
    duel.step({ move: v(1) })
    assert.equal(duel.players[0].motion, null)
    assert.equal(duel.owner, -1)
    assert.equal(duel.events.at(-1).kind, 'stop')
  }
})

test('Şut çalımı dolan gücü tüketir, eski tuş bırakıldığında şut çıkmaz', () => {
  for (const combo of [['shoot', 'skill'], ['skill', 'shoot'], ['skill']]) {
    const m = new Match()
    if (combo.length === 1) {
      for (let t = 0; t < 12; t++) m.step({ move: v(1), press: t === 2 ? ['shoot'] : [] })
      assert.ok(m.charge)
    }
    m.step({ move: v(0, -1), press: combo })
    assert.equal(m.charge, null)
    for (let n = 0; n < 44; n++) m.step({ move: v(), release: n === 3 ? ['shoot'] : [] })
    assert.equal(m.events.filter((e) => e.kind === 'fakeShot').length, 1)
    assert.ok(!m.events.some((e) => e.kind === 'skill' || e.kind === 'shoot'))
    assert.equal(m.stats.shots, 0)
  }
})
test('Her çalımdan her adımda pas veya şuta geçiş tek temas üretir', () => {
  for (const kind of Object.keys(tricks))
    for (let delay = 1; delay <= tricks[kind].beats.length * 6; delay++) {
      for (const action of ['shoot', 'pass', 'through', 'cross']) {
        const m = new Match()
        m.think = () => {}
        m.players.slice(1).forEach((p) => Object.assign(p, v(-9, 6 - p.id * 2)))
        for (let t = -16; t <= delay + 20; t++) {
          m.step({
            move: t === 0 ? v(0, 1) : v(1),
            sprint: true,
            press: t === 0 ? trickKeys(kind) : t === delay ? [action] : [],
            release: t === 0 && kind === 'fakeShot' ? ['shoot'] : t === delay + 4 ? [action] : [],
          })
        }
        assert.equal(m.events.filter((e) => e.kind === kind).length, 1)
        assert.equal(
          m.events.filter((e) => e.id === 0 && e.kind === action).length,
          1,
          [kind, delay, action].join('/'),
        )
        assert.equal(m.stats.passes + m.stats.shots, 1)
      }
    }
})
test('Top saklama savunmayı geciktirir, yön vermeden bekleyince rakip yandan ulaşır', () => {
  const tackleAt = []
  for (const held of [false, true]) {
    const m = new Match()
    let warning = 0
    for (let t = 0; t < 220 && m.owner === 0; t++) {
      m.step({ move: t < 60 ? v(1) : v(), press: t === 60 && held ? ['shoulder'] : [] })
      if (m.shielding && m.exposed && !warning) warning = m.tick
      if (held && t === 96) {
        assert.equal(m.shielding, true)
        assert.equal(m.exposed, false)
        assert.ok(m.players[0].stamina < 100)
        assert.ok(m.frames.some((f) => f.players[0].guard === 1))
      }
    }
    const tackle = m.events.find((e) => e.kind === 'tackle')
    assert.ok(tackle)
    if (held) assert.ok(warning > 0 && warning < tackle.tick)
    tackleAt.push(tackle.tick)
    assert.ok(!m.shielding)
    assert.ok(!m.events.some((e) => e.id === 0 && e.kind === 'shoulder'))
  }
  assert.ok(tackleAt[1] - tackleAt[0] >= 15)
})
test('Saklama sırasında top kısa dokunuşlar arasında serbestçe yuvarlanır, R bırakılınca depar başlar', () => {
  const m = new Match()
  m.think = () => {}
  const me = m.players[0]
  for (let t = 0; t < 65; t++) {
    const before = m.ball.x,
      velocity = m.ball.v.x
    m.step({
      move: v(1),
      sprint: true,
      press: t === 0 ? ['shoulder'] : [],
      release: t === 42 ? ['shoulder'] : [],
    })
    if (t < 42) {
      assert.ok(me.v.x < 2.1 && dist(me, m.ball) < 0.58)
      if (t % 6 !== 0) assert.ok(Math.abs(m.ball.x - before - velocity / HZ) < 1e-8)
    }
  }
  assert.ok(!m.shielding && me.v.x > 6 && me.guard === 0)
  assert.equal(m.owner, 0)
})
test('Saklamadan pas, orta ve şuta tek komutla çıkılır, basılı R rakibe müdahale üretmez', () => {
  for (const action of ['pass', 'cross', 'shoot']) {
    const m = new Match()
    for (let t = 0; t < 140; t++) {
      m.step({
        move: t < 60 ? v(1) : v(),
        press: t === 60 ? ['shoulder'] : t === 90 ? [action] : [],
        release: t === 94 ? [action] : [],
      })
      if (t === 90) assert.equal(m.shielding, false)
    }
    assert.equal(m.events.filter((e) => e.id === 0 && e.kind === action).length, 1)
    assert.ok(!m.events.some((e) => !e.id && ['shoulder', 'miss'].includes(e.kind)))
  }
})
test('Uzak top, biten dayanıklılık ve yeni santra saklamayı sonlandırır', () => {
  const m = new Match()
  m.step({ move: v(), press: ['shoulder'] })
  m.ball.x = 2
  m.ball.v = v(1)
  m.step()
  assert.ok(!m.shielding && m.ball.x > 2 && m.owner === -1)
  m.setup(0, v())
  m.players[0].stamina = 3.1
  for (let i = 0; i < 20; i++) m.step({ move: v(), press: i === 0 ? ['shoulder'] : [] })
  assert.ok(!m.shielding && m.events.some((e) => e.kind === 'hint'))
  m.players[0].stamina = 90
  m.step({ move: v(), press: ['shoulder'] })
  assert.ok(m.shielding)
  m.setup(1, v())
  assert.ok(!m.shielding && m.players[0].guard === 0)
})

function returnPass(action, when, { sprint = false, cancel = false, assist = true } = {}) {
  const m = new Match()
  for (let t = 0; t < 90; t++) {
    const press =
      t === 0 || t === 40 ? ['pass'] : t === when ? [action] : cancel && t === 70 ? ['skill'] : []
    m.step({
      move: t >= 12 ? v(1) : v(),
      sprint,
      press,
      release: t === when + 3 ? [action] : [],
      assist: t < when || assist,
    })
  }
  return m
}
test('Asya’nın yerden pasında 30 farklı erken basış tek temasta bir şut veya bir pas üretir', () => {
  for (const action of ['shoot', 'pass']) {
    for (let t = 47; t <= 76; t++) {
      const m = returnPass(action, t)
      const reception = m.events.find((e) => e.kind === 'complete' && e.id === 1 && e.other === 0)
      assert.ok(reception && reception.tick >= t + 1)
      const kicks = m.events.filter(
        (e) => e.id === 0 && e.tick >= t + 1 && ['shoot', 'pass', 'receive', 'call'].includes(e.kind),
      )
      assert.deepEqual(
        kicks.map((e) => [e.kind, e.tick]),
        [[action, reception.tick]],
      )
      assert.equal(m.stats.shots, Number(action === 'shoot'))
      assert.equal(m.stats.passes, 1 + Number(action === 'pass'))
      assert.ok(!m.pending?.direct && !m.charge && !m.pressing)
      if (t === 60) {
        const frame = m.frames.find((f) => f.players[0].kick?.direct)
        assert.ok(frame && frame.tick < reception.tick && frame.players[0].kick.at > frame.tick)
      }
    }
  }
})
test('Rakip pası kestiğinde şut, tek pas ve baskı sonraki pozisyona taşınmaz', () => {
  for (const action of ['shoot', 'pass']) {
    const m = returnPass(action, 60, { sprint: true })
    assert.ok(m.events.some((e) => e.kind === 'intercept' && e.id === 1))
    assert.ok(!m.pending?.direct && !m.pressing && !m.charge)
    for (let n = 0; n < 180; n++) m.step()
    assert.ok(
      !m.events.some((e) => e.tick > 60 && e.id === 0 && ['pass', 'shoot', 'tackle'].includes(e.kind)),
    )
  }
})
test('E gelişine vuruşu iptal eder, serbest hedeflemede tek pas yönü korunur', () => {
  const m = returnPass('shoot', 60, { cancel: true })
  assert.equal(m.stats.shots, 0)
  assert.equal(m.owner, 0)
  assert.ok(!m.marking && !m.preparation)
  assert.ok(m.events.some((e) => e.kind === 'receive' && e.id === 0))
  const free = returnPass('pass', 60, { assist: false })
  assert.ok(free.events.some((e) => e.kind === 'pass' && e.id === 0 && e.other === -1 && e.tick > 60))
  const before = free.frames.find((f) => f.players[0].kick?.direct)
  assert.deepEqual(before.players[0].kick.dir, v(1))
})

test('Altı hareketin hazırlık, tek temas ve toparlanma anları önizlemede korunur', () => {
  for (const kind of Object.keys(techniques)) {
    const { frames, events } = demonstrate(kind)
    const motion = frames[10].players[0].motion
    assert.equal(motion.kind, kind)
    assert.ok(motion.start < motion.at && motion.at < motion.end)
    const touches = events.filter((e) => e.kind === kind)
    assert.equal(touches.length, 1)
    assert.equal(touches[0].tick, motion.at)
    assert.equal(frames.at(-1).players[0].motion, null)
    if (kind === 'shoulder') {
      assert.equal(frames[motion.at - 1].players[3].motion.kind, 'stagger')
      assert.equal(frames[motion.at - 1].ball.x, frames[motion.at - 2].ball.x)
    }
  }
})
test('Asya orta açar, Space yüksekliğe göre kafa veya vole, F + Space röveşata üretir', () => {
  for (const kind of ['bicycle', 'header', 'volley']) {
    const m = new Match()
    for (let j = 0; j < 100; j++)
      m.step({
        move: j >= 12 && j < 42 ? v(1) : v(),
        press:
          j === 0
            ? ['pass']
            : j === 24 || (j === 34 && kind === 'volley')
              ? ['cross']
              : j === 58 && kind === 'bicycle'
                ? ['slide']
                : j === 60
                  ? ['shoot']
                  : [],
        release: j === 62 ? ['shoot', 'slide'] : [],
      })
    assert.ok(m.events.some((e) => e.kind === 'cross' && e.id === 1 && e.other === 0))
    assert.equal(m.events.filter((e) => e.kind === kind && e.id === 0).length, 1)
    assert.equal(m.stats.shots, 1)
    assert.equal(m.events.filter((e) => e.kind === 'complete' && e.id === 1).length, 1)
    assert.ok(m.frames.some((f) => f.players[0].motion?.kind === kind))
  }
})
test('Boşa kayma topu hareket ettirmez ve kalkana kadar yeni müdahale başlatmaz', () => {
  const m = new Match()
  m.think = () => {}
  m.setup(1, v())
  m.restart = 0
  m.step({ move: v(1), press: ['slide'] })
  const motion = m.players[0].motion
  assert.ok(motion)
  while (m.tick < motion.end - 1) m.step({ move: v(), press: ['cross'] })
  assert.equal(m.events.filter((e) => e.kind === 'miss').length, 1)
  assert.equal(m.players[0].kick, null)
  assert.equal(m.owner, 5)
  assert.deepEqual(m.ball.v, v())
  m.step({ move: v(), press: ['cross'] })
  assert.equal(m.players[0].kick.kind, 'tackle')
})
test('Yürüyüş, koşu ve deparda şut yüklerken hız korunur, tam güçte tek vuruş çıkar', () => {
  for (const speed of [0.3, 0.45, 0.75, 1, 1.52]) {
    for (let start = 5; start < 45; start += 3)
      for (const hold of [0, 5, 12, 24, 39, 40, 45]) {
        const m = new Match()
        m.think = () => {}
        m.players.slice(1).forEach((p) => Object.assign(p, v(-9, 6 - p.id * 2)))
        const expected = speed * 4.65
        for (let t = 0; t < start + hold + 18; t++) {
          m.step({
            move: v(Math.min(speed, 1)),
            sprint: speed > 1,
            press: t === start ? ['shoot'] : [],
            release: t === start + hold ? ['shoot'] : [],
          })
          if (t >= start + 15 && t < start + Math.min(hold, 40))
            assert.ok(m.players[0].v.x >= expected - 0.01)
          if (m.events.at(-1)?.kind === 'shoot' && m.events.at(-1).tick === m.tick)
            assert.ok(m.players[0].v.x > 0.1)
        }
        const shots = m.events.filter((e) => e.id === 0 && e.kind === 'shoot')
        assert.equal(shots.length, 1, JSON.stringify({ speed, start, hold }))
        assert.ok(shots[0].tick <= start + Math.min(hold, 40) + 9)
      }
  }
})
test('Yürüyüşte, koşuda ve deparda orta yüklerken ve vururken adım kesilmez', () => {
  for (const pace of [0.3, 0.65, 1, 1.52])
    for (const side of [1, -1])
      for (const hold of [0, 8, 18, 45]) {
        const m = new Match()
        m.half = side === 1 ? 1 : 2
        m.setup(0, v())
        m.think = () => {}
        m.players.slice(1).forEach((p) => Object.assign(p, v(-9 * side, 6 - p.id * 2)))
        const me = m.players[0]
        const move = v(side * Math.min(pace, 1))
        for (let t = -24; t <= hold + 12; t++) {
          m.step({
            move,
            sprint: pace > 1,
            press: t === 0 ? ['cross'] : [],
            release: t === hold ? ['cross'] : [],
          })
          if (t < 0) continue
          if (t < hold) {
            assert.equal(m.charge?.kind, 'cross')
            assert.ok(me.v.x * side >= pace * 4.65 - 0.01)
          } else if (me.kick || m.lastStrike === m.tick) {
            assert.ok(me.v.x * side > pace * 4.65 * 0.5, JSON.stringify({ pace, side, hold, t }))
          }
          if (m.lastStrike === m.tick) {
            assert.ok(t >= hold)
            assert.equal(m.ball.vy > 3, hold > 12)
          }
        }
        assert.equal(m.events.filter((e) => e.kind === 'cross' && !e.id).length, 1)
        assert.equal(m.stats.shots, 0)
      }
})
test('Top yanda kalınca kısa pas, ara pas, şut ve ortada oyuncu adımını kesmez', () => {
  for (const kind of ['pass', 'through', 'shoot', 'cross'])
    for (const pace of [0.2, 0.3, 1, 1.52])
      for (const side of [-1, 1])
        for (const timing of [14, 21, 30]) {
          const m = new Match()
          m.think = () => {}
          const me = m.players[0]
          const charged = kind === 'shoot' || kind === 'cross'
          const move = v(0, side * Math.min(1, pace))
          const label = [kind, pace, side, timing].join('/')
          for (let t = 0; t <= timing + 15; t++) {
            m.step({
              move,
              sprint: pace > 1,
              press: t === timing - (charged ? 12 : 0) ? [kind] : [],
              release: t === timing ? [kind] : [],
            })
            if (me.kick || m.lastStrike === m.tick)
              assert.ok(me.v.z * side >= pace * 4.65 * 0.8, label)
          }
          assert.equal(m.events.filter((e) => e.kind === kind && e.id === 0).length, 1, label)
        }
})
test('Hava topunda F ve R tek başına vuruş yapmaz, eşzamanlı şut her iki sırada da çalışır', () => {
  for (const press of [['slide'], ['shoulder'], ['shoot', 'slide'], ['slide', 'shoot']]) {
    const m = new Match()
    m.owner = -1
    m.restart = 0
    m.think = () => {}
    Object.assign(m.ball, { y: 1.92, vy: 0.6, x: -0.33 })
    for (let j = 0; j < 33; j++) m.step({ move: v(), press: j === 0 ? press : [] })
    assert.equal(m.events.filter((e) => e.kind === 'bicycle').length, press.length === 2 ? 1 : 0)
    assert.equal(m.stats.shots, press.length === 2 ? 1 : 0)
    assert.equal(m.pressing, false)
  }
})
test('Zikzakta kısa dokunuşlar ve açık alanda daha uzun depar dokunuşu', () => {
  const peaks = []
  for (const sprint of [false, true])
    for (const period of [10, 18, 28, 40]) {
      const m = new Match()
      m.think = () => {}
      m.players.slice(1).forEach((p) => Object.assign(p, v(-9, 6 - p.id * 2)))
      let peak = 0
      for (let t = 0; t < 96; t++) {
        const z = Math.floor(t / period) % 2 ? -1 : 1
        m.step({ move: v(Math.SQRT1_2, z * Math.SQRT1_2), sprint })
        assert.equal(m.owner, 0)
        peak = Math.max(peak, dist(m.ball, m.players[0]))
      }
      assert.ok(peak < 0.78)
      if (period === 40) peaks.push(peak)
    }
  assert.ok(peaks[1] > peaks[0] + 0.08)
})
test('Sert sekme hafif sekmeye göre daha fazla yatay hız kaybeder', () => {
  const rebound = (vy) => {
    const m = new Match()
    Object.assign(m.ball, { y: R + 0.01, vy, v: v(9) })
    m.physics()
    assert.equal(m.ball.bounces, 1)
    assert.ok(m.ball.vy > 0 && m.ball.vy < Math.abs(vy))
    return m.ball.v.x
  }
  assert.ok(rebound(-5) < rebound(-1.1))
})
test('Uzak omuz ve erişilemeyen hava topu için temas veya şut yok', () => {
  const m = new Match()
  m.setup(1, v())
  m.restart = 0
  m.input({ move: v(), press: ['shoulder'] })
  assert.equal(m.players[0].motion, null)
  m.owner = -1
  Object.assign(m.ball, { x: 8, y: 1.9, vy: 0 })
  m.input({ move: v(), press: ['slide', 'shoulder'] })
  assert.equal(m.players[0].kick, null)
  assert.equal(m.stats.shots, 0)
  assert.deepEqual(m.ball.v, v())
})
test('Hazırlıktan sonra yön değiştiren hava topuna uzaktan kuvvet verilmez', () => {
  const m = new Match()
  m.owner = -1
  m.restart = 0
  m.think = () => {}
  Object.assign(m.ball, { y: 1.9, vy: 0, v: v() })
  m.step({ move: v(), press: ['shoot'] })
  const at = m.players[0].kick.at
  m.ball.v = v(0, 7)
  while (m.tick < at) m.step()
  assert.equal(m.stats.shots, 0)
  assert.equal(m.ball.v.x, 0)
  assert.equal(m.events.at(-1).kind, 'miss')
})

test('3 + 3, sabit oyuncu ve maç saatleri', () => {
  const m = new Match()
  assert.deepEqual(
    m.players.map((p) => p.name),
    ['Sen', 'Asya', 'Rüzgâr', 'Ekin', 'Poyraz', 'Duru'],
  )
  assert.equal(m.time, 90)
  for (let n = 0; n < 16000 && m.phase !== 'end'; n++) {
    if (m.phase === 'break') {
      assert.equal(m.tick, HALF)
      m.step()
      assert.equal(m.tick, HALF)
      m.nextHalf()
      assert.equal(m.side, -1)
      assert.equal(m.time, 90)
    }
    m.step({ move: v(m.side, 0), press: n % 107 === 0 ? ['pass'] : [] })
    assert.equal(m.players[0].id, 0)
    for (const p of m.players) assert.ok(Math.abs(p.x) <= 11.8 && Math.abs(p.z) <= 7.8)
    assert.ok(m.ball.y >= R)
  }
  assert.equal(m.phase, 'end')
  assert.equal(m.tick, HALF * 2)
  assert.equal(new Set(m.frames.map((f) => Math.ceil(f.tick / 4))).size, HALF / 2)
  assert.ok(m.frames.every((f, i) => !i || f.tick > m.frames[i - 1].tick))
  for (const e of m.events.filter((e) => e.loss || e.kind === 'out' || e.kind === 'goal')) {
    assert.ok(m.frames.some((f) => f.tick === e.tick))
  }
  assert.equal(m.score[0] + m.score[1], m.events.filter((e) => e.kind === 'goal').length)
  assert.ok(m.events.some((e) => e.kind === 'shoot' && e.id > 2))
  assert.ok(m.events.some((e) => e.kind === 'tackle'))
  const saved = JSON.stringify(m.score)
  m.step()
  assert.equal(JSON.stringify(m.score), saved)
})
test('K04 gözlem hesabı ve tekrarların elenmesi', () => {
  assert.equal(observation([80, 80, 70, 60, 90]), 76)
  const m = new Match()
  assert.equal(m.rating().total, 50)
  m.sample(0, true)
  m.sample(0, false)
  assert.deepEqual(m.opportunities, [1, 0, 0, 0, 0])
})
test('Santrada farklı yön ve güçlerde şut hattı kapanır, açık kale golü korunur', () => {
  for (const assist of [true, false])
    for (const aim of [-1, 0, 1])
      for (const delay of [0, 8, 16, 24, 32]) {
        for (let power = 0; power <= 40; power++) {
          const m = new Match()
          for (let j = 0; j < delay + power + 94; j++) {
            m.step({
              move: j < delay ? v() : assist ? v(0, aim) : v(1, aim * 0.1),
              assist,
              press: j === delay ? ['shoot'] : [],
              release: j === delay + power ? ['shoot'] : [],
            })
            if (['block', 'receive', 'goal', 'post', 'out'].includes(m.events.at(-1)?.kind)) break
          }
          const e = m.events.at(-1)
          assert.ok(
            ['block', 'receive'].includes(e.kind) && e.id === 3,
            JSON.stringify({ assist, aim, delay, power, e }),
          )
          assert.deepEqual(m.score, [0, 0])
        }
      }
  const open = new Match()
  Object.assign(open.players[3], v(9, 5))
  for (let j = 0; j < 100; j++)
    open.step({ move: v(), press: j === 0 ? ['shoot'] : [], release: j === 40 ? ['shoot'] : [] })
  assert.deepEqual(open.score, [1, 0])
})
test('İki devrede iki kanattan taç ve kornerde savunma yerleşir, saat ve top bekler', () => {
  for (const half of [1, 2])
    for (const side of [-1, 1])
      for (const team of [0, 1])
        for (const corner of [true, false]) {
          const m = new Match()
          m.half = half
          const d = team ? -m.side : m.side
          Object.assign(
            m.ball,
            corner
              ? { x: 12 * d, z: 4 * side, v: v(13 * d) }
              : { x: 2 * d, z: 8 * side, v: v(0, 12 * side) },
            { last: team ? 0 : 3 },
          )
          m.physics()
          assert.equal(m.setPiece.kind, corner ? 'Korner' : 'Taç')
          assert.equal(m.possession, team)
          while (m.freeze) m.step()
          const me = m.players[0],
            start = v(me.x, me.z),
            ball = structuredClone(m.ball)
          const defenders = m.players.filter((p) => p.team !== team)
          for (let t = 0; t < SETUP_TICKS; t++) {
            m.step({ move: t < 18 ? v(-d) : v(), press: team && t === 1 ? ['cross'] : [] })
            assert.deepEqual(m.ball, ball)
            assert.equal(m.tick, 0)
            assert.ok(defenders.every((p) => dist(p, m.ball) >= 1.99))
          }
          if (team) assert.ok(dist(me, start) > 1)
          else assert.equal(dist(me, start), 0)
          if (corner) {
            assert.ok(defenders.some((p) => p.x * d > 10 && p.z * side < 0))
            assert.ok(defenders.some((p) => p.x * d > 10.8 && p.z * side > 0))
          } else assert.ok(defenders.some((p) => dist(p, m.ball) < 4))
          const kind = corner ? 'cross' : 'pass'
          for (let j = 0; j < 34; j++)
            m.step({
              move: v(),
              press: !team && !j ? [kind] : [],
              release: !team && j === 18 ? [kind] : [],
            })
          assert.equal(m.setPiece, null)
          assert.equal(
            m.events.filter((e) => ['cross', 'pass'].includes(e.kind) && e.id === (team ? 5 : 0)).length,
            1,
          )
          assert.ok(dist(ball, m.ball) > 0.2)
        }
})
test('K05 top kaptırınca basılı şut müdahaleye dönmez', () => {
  const m = new Match()
  m.step({ move: v(), press: ['shoot'] })
  m.owner = 4
  m.possession = 1
  Object.assign(m.ball, { x: 4.8, z: -4.1 })
  m.step({ move: v(), release: ['shoot'] })
  assert.equal(m.players[0].kick, null)
  assert.equal(m.pressing, false)
})
test('K06 standart 10 m pas, sürtünme ve falso', () => {
  const m = new Match()
  m.step({ move: v(), press: ['pass'], assist: false })
  while (!m.events.some((e) => e.kind === 'pass') && m.tick < 14) m.step()
  let t = 1
  while (m.ball.x < 10 && t < 120) {
    m.physics()
    t++
  }
  assert.ok(t / HZ >= 1 && t / HZ <= 1.4)
  assert.equal(m.ball.z, 0)
  const path = (spin) => {
    const n = new Match()
    Object.assign(n.ball, { v: v(8), spin, y: 1.3, vy: 2 })
    for (let j = 0; j < 50; j++) n.physics()
    assert.ok(n.ball.bounces > 0)
    return n.ball.z
  }
  assert.equal(path(2), -path(-2))
})
function playAt(fps, seconds, step) {
  const clock = new MatchClock()
  let ticks = 0
  for (let frame = 0; frame < fps * seconds; frame++) {
    const elapsed = (frame + 1) / fps - frame / fps
    const steps = clock.advance(elapsed)
    for (let n = 0; n < steps; n++) step(ticks++)
  }
  assert.equal(ticks, HZ * seconds)
}
test('K06 aynı girdiler 30/60/120 çizimde iki devre boyunca aynı skoru ve temas sırasını üretir', () => {
  const seconds = 300
  const inputs = Array.from({ length: seconds * HZ }, (_, n) => ({
    move: v(Math.sin(n / 44), Math.cos(n / 105)),
    sprint: n % 310 < 80,
    press: n % 87 === 0 ? ['pass'] : n % 235 === 0 ? ['shoot'] : [],
    release: n % 235 === 24 ? ['shoot'] : [],
  }))
  const simulate = (fps) => {
    const m = new Match()
    playAt(fps, seconds, (n) => {
      if (m.phase === 'break') m.nextHalf()
      m.step(inputs[n])
    })
    assert.equal(m.phase, 'end')
    assert.ok(m.events.some((e) => e.kind === 'goal'))
    return { ball: m.ball, events: m.events, score: m.score, stats: m.stats }
  }
  const ref = simulate(60)
  assert.deepEqual(ref, simulate(30))
  assert.deepEqual(ref, simulate(120))
})
test('K06 çarpışmasız beş saniyelik uçuşta son konum farkı en fazla 5 cm', () => {
  const flight = (fps) => {
    const m = new Match()
    m.owner = -1
    Object.assign(m.ball, { x: -7, y: 1, v: v(3, 0.2), vy: 25, spin: 1.3 })
    playAt(fps, 5, () => m.physics())
    assert.equal(m.ball.bounces, 0)
    assert.equal(m.events.length, 0)
    return m.ball
  }
  const ref = flight(60)
  for (const fps of [30, 120]) {
    const b = flight(fps)
    assert.ok(Math.hypot(dist(b, ref), b.y - ref.y) <= 0.05)
  }
})
test('K07 iki tık, koşu, çağrı, duvar pası ve değişen savunma', () => {
  const m = new Match()
  for (let j = 0; j < 110; j++)
    m.step({ move: j > 10 ? v(1) : v(), press: j === 0 || j === 40 ? ['pass'] : [] })
  assert.equal(m.stats.completed, 1)
  assert.equal(m.stats.runs, 1)
  assert.equal(m.owner, 0)
  assert.ok(m.events.some((e) => e.kind === 'cue'))
  assert.ok(m.events.some((e) => e.kind === 'complete' && e.id === 1 && e.other === 0))
  const n = new Match(),
    p = n.players[1]
  Object.assign(p, v(-3, 0))
  Object.assign(n.players[0], v(3, 0))
  Object.assign(n.players[2], v(1, 4))
  Object.assign(n.players[4], v(0, 0))
  assert.equal(n.choose(p, v(1)).id, 2)
  Object.assign(n.players[4], v(-1, 2))
  assert.equal(n.choose(p, v(1)).id, 0)
})
test('K08 hazırlık sırasında kaybedilen topa kuvvet yok', () => {
  const m = new Match()
  m.step({ move: v(), press: ['shoot'], release: ['shoot'] })
  assert.ok(m.players[0].kick)
  Object.assign(m.ball, { x: 3, z: 2 })
  for (let j = 0; j < 16; j++) m.step()
  assert.equal(m.stats.shots, 0)
  assert.equal(m.ball.v.x, 0)
  assert.equal(m.players[0].foot.contact, undefined)
  assert.ok(m.events.some((e) => e.kind === 'miss'))
})
test('Normal koşuda ve deparda 46 farklı anda pas, şut ve orta tek temas üretir', () => {
  for (const sprint of [false, true])
    for (const kind of ['pass', 'shoot', 'cross']) {
      for (let t = 15; t <= 60; t++) {
        const m = new Match()
        for (let j = 0; j < t + 18; j++)
          m.step({
            move: v(1),
            sprint,
            press: j === t - (kind === 'pass' ? 0 : 12) ? [kind] : [],
            release: j === t ? [kind] : [],
          })
        const hits = m.events.filter((e) => e.id === 0 && e.kind === kind)
        assert.equal(hits.length, 1, [sprint, kind, t].join('/'))
      }
    }
})
test('Rakipsiz 51 farklı anda duruş, dik dönüş ve ters dönüşte top kontrolü', () => {
  for (const sprint of [false, true])
    for (const move of [v(), v(0, 1), v(-1)]) {
      for (let t = 15; t <= 65; t++) {
        const m = new Match()
        m.players.slice(1).forEach((p) => Object.assign(p, v(-9, p.id * 2 - 6)))
        m.think = () => {}
        for (let j = 0; j < t; j++) m.step({ sprint, move: v(1) })
        for (let j = 0; j < 43; j++) {
          m.step({ move })
          assert.equal(m.owner, 0, JSON.stringify({ sprint, move, t, j }))
        }
        if (!move.x && !move.z) assert.deepEqual(m.ball.v, v())
      }
    }
})
test('Vuruşa hazırlanmak topu yavaşlatmaz, yön yardımı seçilen köşeyi izler', () => {
  const m = new Match()
  m.ball.v = v(4, 1)
  m.wind(m.players[0], 'pass', v(1))
  assert.deepEqual(m.ball.v, v(4, 1))
  for (const side of [-1, 1]) {
    const n = new Match()
    const move = v(0, side)
    n.step({ move, press: ['shoot'] })
    assert.equal(Math.sign(n.preview(move, true).point.z), side)
    n.step({ move, release: ['shoot'] })
    for (let j = 0; j < 14; j++) n.step()
    assert.equal(Math.sign(n.ball.v.z), side)
    assert.equal(n.players[0].z, 0)
  }
})
test('Asya çağrı gelse de kapalı duvar pasını zorlamaz', () => {
  for (const blocked of [true, false]) {
    const m = new Match(),
      [me, asya, rüzgâr] = m.players
    Object.assign(asya, v(-3))
    Object.assign(me, v(3))
    Object.assign(rüzgâr, v(1, 4))
    Object.assign(m.players[4], v(0, blocked ? 0 : -3))
    Object.assign(m.ball, v(-2.55))
    m.owner = 1
    m.cue = 120
    m.tick = 40
    me.call = 110
    m.think(asya)
    assert.equal(asya.kick?.target === 0, !blocked)
  }
})
test('Baskı rakibin pası boyunca sürer, top kazanılınca şuta dönüşmez', () => {
  const m = new Match()
  m.setup(1, v())
  const [me, , , ekin, , duru] = m.players
  m.tick = 60
  m.input({ move: v(), press: ['shoot'] })
  m.wind(duru, 'pass', v(1), 0.5, ekin.id)
  m.tick = duru.kick.at
  m.strike(duru)
  assert.ok(m.pressing)
  Object.assign(m.ball, v(ekin.x - 0.3, ekin.z))
  m.control()
  assert.equal(m.owner, ekin.id)
  assert.ok(m.pressing)
  Object.assign(me, v(ekin.x - 1, ekin.z))
  m.tick += 16
  m.input({ move: v() })
  assert.equal(me.kick.kind, 'tackle')
  m.tick = me.kick.at
  m.strike(me)
  assert.equal(m.pressing, false)
  m.input({ move: v(), release: ['shoot'] })
  assert.equal(me.kick, null)
  assert.equal(m.charge, null)
})
test('Gol çizgisi anı korunur ve santrada ilk yeni pas kaybolmaz', () => {
  const m = new Match()
  Object.assign(m.ball, { x: -12, v: v(-20), last: 3 })
  m.physics()
  assert.ok(m.heldFrame.ball.x <= -12 - R)
  assert.deepEqual(m.score, [0, 1])
  m.step({ move: v(), press: ['shoot'] })
  assert.equal(m.charge, null)
  while (m.heldFrame) m.step()
  assert.equal(m.tick, 0)
  m.step({ move: v(), press: ['pass'] })
  assert.equal(m.players[0].kick.kind, 'pass')
  assert.deepEqual(m.score, [0, 1])
})
test('Sert şut bacakta seker, oyuncu topu anında sahiplenemez', () => {
  const m = new Match()
  m.owner = -1
  Object.assign(m.players[0], v(-3))
  Object.assign(m.players[3], v(0.34, 0))
  Object.assign(m.ball, { v: v(19), last: 0 })
  m.control()
  assert.equal(m.events.at(-1).kind, 'block')
  assert.ok(m.ball.v.x < 0)
  assert.equal(m.ball.last, 3)
  m.control()
  assert.equal(m.events.length, 1)
  assert.equal(m.owner, -1)
})
test('Şut tek itki verir, basış süresi gücü değiştirir', () => {
  function shoot(n) {
    const m = new Match()
    m.step({ move: v(), press: ['shoot'] })
    for (let i = 0; i < n; i++) m.step()
    m.step({ move: v(), release: ['shoot'] })
    for (let i = 0; i < 14; i++) m.step()
    assert.equal(m.stats.shots, 1)
    assert.equal(m.events.filter((e) => e.kind === 'shoot').length, 1)
    return m.ball.v.x
  }
  assert.ok(shoot(36) > shoot(4))
})
test('Çizgiyi tümüyle geçme, sanal üst sınır ve tek gol', () => {
  const m = new Match()
  m.ball.x = 12 + R - 0.01
  m.physics()
  assert.equal(m.score[0], 0)
  m.ball.v = v(20)
  m.physics()
  m.physics()
  assert.equal(m.score[0], 1)
  const n = new Match()
  Object.assign(n.ball, { x: 11.95, v: v(20), y: 1.17 })
  n.physics()
  assert.equal(n.score[0], 0)
  assert.equal(n.events.at(-1).text, 'Aut')
})
test('Taş çarpışması, korner ve ayakla taç', () => {
  for (const [x, z, vx, vz, kind] of [
    [11.5, 1.65, 50, 0, 'Taştan döndü'],
    [11.98, 3, 12, 0, 'Korner'],
    [0, -8, 0, -10, 'Taç'],
  ]) {
    const m = new Match()
    Object.assign(m.ball, { x, z, v: v(vx, vz), last: 4 })
    m.physics()
    assert.equal(m.events.at(-1).text, kind)
    assert.deepEqual(m.score, [0, 0])
  }
})
test('Serbest top yüksek hızda bağımsız ilerler ve yönlü kabul çalışır', () => {
  const m = new Match()
  m.owner = -1
  Object.assign(m.ball, { x: -0.18, v: v(4) })
  m.step({ move: v(0, 1) })
  assert.equal(m.owner, 0)
  assert.ok(m.ball.v.z > 0)
  const start = dist(m.ball, m.players[0])
  for (let i = 0; i < 17; i++) m.step({ move: v(0, 1), sprint: true })
  assert.ok(dist(m.ball, m.players[0]) > start)
})
