export const HZ = 60,
  R = 0.13,
  GOAL = 1.65,
  HALF = 90 * HZ,
  FOLLOW_TICKS = 12

// Keep fractional steps between paints, including the half-step at 120 Hz.
export class MatchClock {
  private debt = 0
  advance(seconds: number) {
    this.debt += clamp(seconds, 0, 0.25) * HZ
    const steps = Math.floor(this.debt + 1e-8)
    this.debt -= steps
    return steps
  }
  reset() {
    this.debt = 0
  }
}
const ROLL_DECEL = 2.15
export type V = { x: number; z: number }
type Trick = 'skill' | 'roll' | 'roulette' | 'fakeShot'
export type Action =
  'pass' | 'through' | 'shoot' | 'cross' | Exclude<Trick, 'fakeShot'> | 'slide' | 'shoulder'
// Each six-tick beat sets the runner's forward and sideways pace and the next boot contact offset.
export const tricks = {
  skill: {
    label: 'Makas',
    cost: 6,
    beats: [
      [3, -1.9, 0.39, 0.14],
      [2, -0.4, 0.38, 0.22],
      [3.7, 4.6, 0.34, 0.34],
      [5, 3.8, 0.43, 0.26],
      [5, 2.4, 0.48, 0.1],
    ],
  },
  roll: {
    label: 'Taban çekişi',
    cost: 5,
    beats: [
      [1, 1, 0.32, 0.24],
      [0.2, 4.4, 0.21, 0.43],
      [1.1, 4.8, 0.25, 0.36],
      [3, 3.1, 0.36, 0.18],
    ],
  },
  roulette: {
    label: 'Rulet',
    cost: 10,
    beats: [
      [1.5, 0, 0.31, -0.08],
      [-1, 1.6, -0.12, 0.29],
      [0.1, 3, -0.32, 0.15],
      [1, 3.9, -0.12, 0.34],
      [3.6, 3.2, 0.29, 0.33],
      [4.8, 2, 0.43, 0.1],
    ],
  },
  fakeShot: {
    label: 'Şut çalımı',
    cost: 7,
    beats: [
      [2.6, 0, 0.4, -0.05],
      [0.55, 0, 0.36, -0.04],
      [1.1, 4.8, 0.22, 0.42],
      [3.5, 4.5, 0.29, 0.38],
      [4.8, 2.6, 0.45, 0.18],
    ],
  },
}
const isTrick = (kind: string): kind is Trick => Object.hasOwn(tricks, kind)
const isPass = (kind: string) => kind === 'pass' || kind === 'through' || kind === 'cross'
type Aerial = 'header' | 'volley' | 'bicycle'
type Technique = 'slide' | 'tackle' | 'shoulder' | Aerial
const aerialReach = { header: 0.51, volley: 0.7, bicycle: 0.19 }
const isAerial = (kind: string | undefined): kind is Aerial =>
  kind === 'header' || kind === 'volley' || kind === 'bicycle'
type Contact = V & { y: number }
type Motion = {
  kind: Technique | 'stagger' | Trick
  axes?: { forward: V; across: V }
  start: number
  at: number
  end: number
  side: number
  height: number
  yaw?: number
  contact?: Contact
}
export const techniques = {
  tackle: { label: 'Ayakta müdahale', prepare: 5, recover: 12 },
  slide: { label: 'Kayarak müdahale', prepare: 11, recover: 39 },
  shoulder: { label: 'Omuz mücadelesi', prepare: 7, recover: 14 },
  header: { label: 'Kafa vuruşu', prepare: 12, recover: 18 },
  bicycle: { label: 'Röveşata', prepare: 20, recover: 46 },
  volley: { label: 'Vole', prepare: 10, recover: 17 },
}
export type Input = { move: V; sprint?: boolean; press?: Action[]; release?: Action[]; assist?: boolean }
type RestartKind = 'Taç' | 'Korner' | 'Aut'
export const SETUP_TICKS = 96
type Kick = {
  direct?: boolean
  aimPoint?: V
  runUp?: V
  kind: Action | Technique
  dir: V
  power: number
  at: number
  start: number
  target: number
}
type Player = V & {
  id: number
  name: string
  team: number
  v: V
  face: V
  aim: V
  step: number
  stamina: number
  guard: number
  kick: Kick | null
  motion: Motion | null
  lock: number
  follow: number
  foot: V & { contact?: Contact & { face: V } }
  nextTouch: number
  action: string
  call: number
  sprint: boolean
}
export type Frame = {
  tick: number
  half: number
  owner: number
  ball: V & { y: number }
  players: (V &
    Pick<Player, 'face' | 'step' | 'v' | 'kick' | 'follow' | 'foot' | 'action' | 'motion' | 'guard'>)[]
}
export type Event = {
  tick: number
  kind: string
  id: number
  other: number
  text: string
  direct?: boolean
  loss?: {
    cause: 'pass' | 'carry' | 'windup'
    rival: number
    target: number
    decision: number
    since: number
  }
}
// Keep the usual contact timing on a straight pass. Stretch the leg for a
// glancing pass only when the next simulation step would take it farther away.
function withinReach(offset: V, relative: V, reach: number) {
  const d = len(offset)
  return d < 0.66 || (d < reach && len(add(offset, relative, 1 / HZ)) >= d)
}
const names = ['Sen', 'Asya', 'Rüzgâr', 'Ekin', 'Poyraz', 'Duru']
export const v = (x = 0, z = 0) => ({ x, z })
const pos = (p: V) => v(p.x, p.z)
const add = (p: V, q: V, k = 1) => v(p.x + q.x * k, p.z + q.z * k)
const sub = (p: V, q: V) => add(p, q, -1)
const len = (p: V) => Math.hypot(p.x, p.z)
const dot = (a: V, b: V) => a.x * b.x + a.z * b.z
const unit = (a: V, fallback = v()) => (len(a) > 0.0001 ? mul(a, 1 / len(a)) : fallback)
const mul = (p: V, k: number) => v(p.x * k, p.z * k)
const turnToward = (from: V, to: V, limit: number) => {
  const turn = Math.atan2(from.x * to.z - from.z * to.x, dot(from, to))
  const angle = Math.atan2(from.z, from.x) + clamp(turn, -limit, limit)
  return v(Math.cos(angle), Math.sin(angle))
}
export const dist = (a: V, b: V) => len(sub(a, b))
export const clamp = (n: number, l: number, h: number) => Math.max(l, Math.min(h, n))
const pitch = (p: V) => v(clamp(p.x, -11.8, 11.8), clamp(p.z, -7.8, 7.8))
const nearest = (from: V, ps: Player[]) => ps.reduce((a, b) => (dist(from, a) < dist(from, b) ? a : b))
const gap = (a: V, b: V, p: V) => {
  const d = sub(b, a)
  return dist(p, add(a, d, clamp(dot(sub(p, a), d) / (dot(d, d) || 1), 0, 1)))
}
const screened = (defender: V, carrier: V, ball: V) =>
  dot(sub(ball, carrier), sub(defender, carrier)) < 0 && gap(defender, ball, carrier) < 0.29
const newBall = () => ({ x: 0, z: 0, y: R, v: v(), vy: 0, spin: 0, last: -1, bounces: 0 })
// A self-contained slow-motion example, using real input and contact rules.
export function demonstrate(kind: Technique | 'shield' | Trick) {
  const m = new Match()
  const [me, , , rival] = m.players
  m.restart = 0
  m.think = () => {}
  m.players.slice(1).forEach((p) => Object.assign(p, v(-9, 6 - p.id * 2)))
  const frames: Frame[] = []
  if (isTrick(kind)) {
    for (let t = 0; t < 16 + tricks[kind].beats.length * 6; t++) {
      const fake = kind === 'fakeShot'
      m.step({
        move: t === 8 ? v(0, 1) : v(1),
        press: t === 8 ? [fake ? 'skill' : kind] : fake && t === 4 ? ['shoot'] : [],
        release: fake && t === 10 ? ['shoot'] : [],
      })
      frames.push(m.snapshot())
    }
    return { frames, events: m.events }
  }
  if (kind === 'shield') {
    Object.assign(rival, v(1.68, -0.43))
    for (let t = 0; t < 68; t++) {
      rival.aim = dist(rival, me) > 0.76 ? unit(sub(me, rival)) : v()
      m.step({
        move: t >= 49 ? v(-1) : v(),
        press: t === 8 ? ['shoulder'] : [],
        release: t === 49 ? ['shoulder'] : [],
      })
      frames.push(m.snapshot())
    }
    return { frames, events: m.events }
  }
  const air = isAerial(kind)
  Object.assign(me, v(air ? -4 : 2))
  m.owner = air ? -1 : rival.id
  m.possession = air ? 0 : 1
  if (air) {
    const n = techniques[kind].prepare + 10
    const h = kind === 'header' ? 1.89 : kind === 'volley' ? 0.94 : 1.77
    const x = me.x + aerialReach[kind]
    Object.assign(m.ball, {
      x,
      z: (-n * 3) / HZ,
      y: h - (0.4 * n) / HZ + (4.905 * n * (n + 1)) / HZ ** 2,
      vy: 0.4,
      v: v(0, 3),
      last: 1,
    })
  } else if (kind === 'shoulder') {
    Object.assign(rival, v(2, 0.72), { face: v(1) })
    Object.assign(m.ball, v(2.47, 0.72), { last: rival.id })
  } else {
    const x = kind === 'slide' ? 3.64 : 2.78
    Object.assign(rival, v(x + 0.47, -0.18))
    Object.assign(m.ball, v(x, 0), { last: rival.id })
  }
  const keys: Action[] = air
    ? kind === 'bicycle'
      ? ['slide', 'shoot']
      : ['shoot']
    : [kind === 'tackle' ? 'cross' : kind]
  for (let t = 0; t < 96; t++) {
    m.step({ move: v(), press: t === 10 ? keys : [] })
    if (m.freeze) break
    frames.push(m.snapshot())
    const motion = frames[10]?.players[0].motion
    if (motion && m.tick >= motion.end + 9) break
  }
  return { frames, events: m.events }
}
export function observation(scores: number[]) {
  return [30, 25, 20, 15, 10].reduce((sum, w, i) => sum + scores[i] * w, 0) / 100
}

// Assess a short pass from the recorded possession only. The defender who
// eventually won the ball may have been somewhere else at decision time.
export function reviewLoss(frames: Frame[], event: Event) {
  const loss = event.loss
  if (!loss) return null
  let decision: Frame | undefined
  for (const f of frames) {
    if (f.tick < loss.since || f.tick >= loss.decision || f.owner !== 0) continue
    const me = f.players[0]
    if (me.kick || dist(me, f.ball) > 0.78 || f.ball.y > 0.52) continue
    if (!decision || Math.abs(f.tick - loss.decision + 24) < Math.abs(decision.tick - loss.decision + 24))
      decision = f
  }
  let mate = -1
  if (decision) {
    const { players, ball } = decision
    let best = 0.9
    for (const id of [1, 2]) {
      const target = players[id]
      const distance = dist(ball, target)
      if (id === loss.target || distance < 2 || distance > 10) continue
      const clearance = Math.min(
        ...players.slice(3).map((p) => Math.min(gap(ball, target, p), gap(ball, target, add(p, p.v, 0.14)))),
      )
      if (clearance > best) {
        best = clearance
        mate = id
      }
    }
  }
  return { tick: decision?.tick ?? event.tick, mate, rival: loss.rival }
}

export class Match {
  recoveryRate = 1
  players: Player[] = names.map((name, id) => ({
    id,
    name,
    team: +(id > 2),
    ...v(),
    v: v(),
    face: v(),
    aim: v(),
    step: 0,
    stamina: 100,
    guard: 0,
    kick: null,
    motion: null,
    lock: 0,
    follow: 0,
    foot: v(),
    nextTouch: 0,
    action: '',
    call: 0,
    sprint: false,
  }))
  ball = newBall()
  score = [0, 0]
  half = 1
  tick = 0
  phase: 'live' | 'break' | 'end' = 'live'
  owner = 0
  possession = 0
  since = 0
  freeze = 0
  stoppedFrame: Frame | null = null
  restart = 0
  setPiece: { kind: RestartKind; remaining: number; targets: V[] } | null = null
  takingRestart = false
  cue = 0
  lastCue = -900
  suggested = 0
  charge: { kind: Action; start: number; moving: boolean } | null = null
  modifier = false
  airShot: { until: number; overhead: boolean; dir: V; target?: V } | null = null
  lowCross = false
  pressing = false
  marking = false
  shielding = false
  trickReady = 0
  private guardFacing: V | null = null
  events: Event[] = []
  frames: Frame[] = []
  stats = { passes: 0, completed: 0, shots: 0, recoveries: 0, runs: 0, assists: 0 }
  pending: { from: number; to: number; direct?: Kick } | null = null
  assist = -1
  lastPass = -1
  lastStrike = -100
  lastRun = -200
  lastChallenge = [-100, -100]
  crossCall = 0
  opportunities = [0, 0, 0, 0, 0]
  successes = [0, 0, 0, 0, 0]
  lastSample = [-180, -180, -180, -180, -180]
  sample(category: number, ok: boolean) {
    if (this.tick - this.lastSample[category] < 75) return
    this.opportunities[category]++
    if (ok) this.successes[category]++
    this.lastSample[category] = this.tick
  }
  rating() {
    const scores = this.opportunities.map((n, i) => (n ? (this.successes[i] * 100) / n : 50))
    return { scores, total: observation(scores) }
  }
  constructor() {
    this.setup(0, v())
  }
  get side() {
    return this.half === 1 ? 1 : -1
  }
  get heldFrame() {
    return this.setPiece || this.freeze > 27 ? this.stoppedFrame : null
  }
  dir(p: Player) {
    return (p.team ? -1 : 1) * this.side
  }
  get time() {
    return Math.ceil((HALF * this.half - this.tick) / 60)
  }
  log(kind: string, id: number, text: string, other = -1, direct = false) {
    const event: Event = { kind, id, tick: this.tick, text, other, ...(direct && { direct }) }
    this.events.push(event)
    return event
  }
  // Capture the attacker's intent before a successful challenge cancels the kick.
  private lossAt(rival: number): Event['loss'] {
    const since = this.since
    if (this.pending?.from === 0)
      return { cause: 'pass', rival, target: this.pending.to, decision: this.lastStrike, since }
    if (this.owner !== 0) return
    const preparing = this.charge ?? this.players[0].kick
    const decision = preparing?.start ?? this.tick
    return { cause: preparing ? 'windup' : 'carry', rival, target: -1, decision, since }
  }
  setup(team: number, spot: V) {
    this.setPiece = null
    this.takingRestart = false
    const s = this.side
    const initial = [
      [-0.52, 0],
      [-4.6, -4],
      [-5.8, 4],
      [8.8, 0],
      [4.8, -4.1],
      [3.4, 3.8],
    ]
    const taker = team ? 5 : 0
    for (const p of this.players) {
      const d = this.dir(p)
      let [x, z] = initial[p.id]
      if (team) {
        if (!p.id) x = -3.2
        if (p.id === 5) {
          x = 0.52
          z = 0
        }
      }
      p.x = x * s
      p.z = z
      p.face = v(d)
      p.v = v()
      p.aim = v()
      p.kick = null
      p.motion = null
      p.lock = p.follow = p.call = 0
      p.nextTouch = 0
      p.guard = 0
      p.sprint = false
    }
    this.ball = { ...newBall(), ...spot, last: taker }
    this.owner = taker
    this.possession = team
    this.since = this.tick
    this.pending = null
    this.assist = -1
    this.charge = null
    this.marking = this.pressing = false
    this.shielding = false
    this.trickReady = 0
    this.cue = this.suggested = 0
    this.crossCall = 0
    this.lowCross = false
    this.modifier = false
    this.airShot = null
    this.lastChallenge = [-100, -100]
    this.restart = this.tick + (team ? 30 : 81)
  }
  placeRestart(team: number, spot: V, kind: RestartKind) {
    this.setup(team, spot)
    const taker = this.players[this.owner]
    const d = this.dir(taker),
      side = Math.sign(spot.z) || 1
    // Lay out the near option, far option, passing lane, marker and cover
    // in attacking coordinates, then mirror both axes for the actual touchline.
    const at = (x: number, z: number) => v(d * x, side * z)
    const x = spot.x * d
    const near = clamp(x + 3.5, -8, 9.3),
      back = clamp(x - 3, -10, 6.5)
    const slots =
      kind === 'Korner'
        ? [at(8.5, 4.4), at(9.4, -1.65), at(10.2, 5.15), at(10.35, -0.85), at(11.1, 1.55)]
        : kind === 'Taç'
          ? [
              at(near, 4.1),
              at(back, 1.1),
              at(clamp(x + 1, -10, 10.6), 5.4),
              at(near + 1.05, 3.35),
              at(clamp(x + 5.6, -6, 10.6), 0),
            ]
          : [at(-5, 4.5), at(-4, -4.1), at(-6, 0), at(-3, 3), at(-1, -2.9)]
    const order = team ? [4, 3, 0, 1, 2] : [1, 2, 5, 4, 3]
    const targets = this.players.map(() => v())
    // Leave the ball on the field side of the standing foot.
    targets[taker.id] =
      kind === 'Taç' ? at(x - 0.42, 7.8) : kind === 'Korner' ? at(11.8, 7.8) : at(x - 0.48, 0)
    for (const [i, id] of order.entries()) targets[id] = slots[i]
    for (const p of this.players) {
      const target = targets[p.id]
      const start =
        p === taker || p.id === 0 ? target : pitch(add(target, v(-d, 0), p.team === team ? 1.15 : 0.75))
      Object.assign(p, start)
      p.face = unit(sub(p === taker ? slots[0] : spot, p))
    }
    this.setPiece = { kind, remaining: SETUP_TICKS, targets }
    this.restart = this.tick
    this.freeze = 21
  }
  positionForRestart(i: Input) {
    const play = this.setPiece!
    const taker = this.players[this.owner]
    const quick = taker.id === 0 && !!i.press?.length
    if (!quick && play.remaining > 0) {
      play.remaining--
      if (taker.id !== 0) {
        if (i.press?.includes('shoot')) this.pressing = true
        if (i.release?.includes('shoot')) this.pressing = false
      }
      for (const p of this.players) {
        if (p === taker) continue
        const delta = sub(play.targets[p.id], p)
        p.aim =
          p.id === 0
            ? this.pressing
              ? unit(sub(this.ball, p))
              : i.move
            : mul(unit(delta), Math.min(0.45, len(delta) * 1.25))
        p.sprint = p.id === 0 && !!i.sprint
        this.move(p)
        if (len(p.v) < 0.25) p.face = unit(sub(this.ball, p))
      }
      this.separate()
      this.keepDistance()
      return true
    }
    if (taker.id !== 0) {
      const target = this.choose(taker, unit(mul(this.ball, -1)))
      const cross = play.kind === 'Korner' && (dist(taker, target) > 6 || this.lane(taker, target) < 1.1)
      this.wind(taker, cross ? 'cross' : 'pass', sub(target, taker), cross ? 0.45 : 0.5, target.id)
    }
    this.lastCue = this.tick
    this.takingRestart = true
    this.setPiece = null
    return false
  }
  keepDistance() {
    for (const p of this.players) {
      if (p.team === this.possession || dist(p, this.ball) >= 2) continue
      const away = unit(sub(p, this.ball), unit(mul(this.ball, -1)))
      const position = pitch(add(this.ball, away, 2))
      Object.assign(
        p,
        dist(position, this.ball) >= 1.99 ? position : add(this.ball, unit(mul(this.ball, -1)), 2),
      )
    }
  }
  nextHalf() {
    if (this.phase !== 'break') return
    this.phase = 'live'
    this.half = 2
    this.freeze = 0
    this.stoppedFrame = null
    this.setup(1, v())
    this.lastCue = -900
    this.players.forEach((p) => (p.stamina = 100))
  }
  lane(a: Player, b: V) {
    return Math.min(...this.players.filter((o) => o.team !== a.team).map((o) => gap(a, b, add(o, o.v, 0.14))))
  }
  passSpeed(point: V, origin: V = this.ball) {
    return clamp(7.3 + dist(point, origin) * 0.5, 8.8, 15)
  }
  passPoint(mate: Player, through = false, origin: V = this.ball) {
    const start = through ? add(mate, v(this.dir(mate) * 2.4)) : mate
    let point = pitch(start)
    // Iterate to the meeting point with rolling resistance, only before contact.
    for (let n = 0; n < 4; n++) {
      const speed = this.passSpeed(point, origin)
      const arrivalSpeed = Math.sqrt(Math.max(0, speed ** 2 - 2 * ROLL_DECEL * dist(point, origin)))
      const seconds = Math.min(1.15, (speed - arrivalSpeed) / ROLL_DECEL)
      point = pitch(add(start, mate.v, seconds * (mate.id === 0 ? 1 : 0.73)))
    }
    return point
  }
  shotPoint(move: V) {
    const goalX = 12 * this.side
    if (Math.abs(move.z) > 0.15) return v(goalX, clamp(move.z * 1.16, -1.16, 1.16))
    // With a neutral stick, favour the open side when the centre is screened.
    const me = this.players[0]
    const middle = v(goalX)
    // At full pace, choosing a corner needs an explicit sideways aim.
    if (len(me.v) > 5) return middle
    if (this.lane(me, middle) > 0.86) return middle
    const top = v(goalX, -1.02),
      bottom = v(goalX, 1.02)
    return this.lane(me, top) > this.lane(me, bottom) ? top : bottom
  }
  preview(move: V, assist: boolean) {
    const me = this.players[0]
    const direct = this.pending?.direct
    if (direct) {
      const mate = this.players[direct.target]
      const point = mate ? this.passPoint(mate, false, me) : (direct.aimPoint ?? add(me, direct.dir, 3))
      return { point, kind: direct.kind, mate, blocked: this.lane(me, point) < 0.66 }
    }
    if (this.owner !== 0 || this.heldFrame || me.kick) return null
    const dir = unit(move, this.setPiece || this.takingRestart ? unit(mul(this.ball, -1)) : v(this.side))
    const kind = this.charge?.kind ?? 'pass'
    const mate = assist && kind !== 'shoot' ? this.choose(me, dir) : null
    const point = !assist ? add(this.ball, dir, 3) : mate ? this.passPoint(mate) : this.shotPoint(move)
    const high = this.charge && kind === 'cross' && this.tick - this.charge.start > 12
    return { point, kind, mate, blocked: !high && this.lane(me, point) < 0.66 }
  }
  choose(p: Player, dir: V) {
    const value = (q: Player) =>
      dot(dir, unit(sub(q, p))) * 3 +
      Math.min(2, this.lane(p, q)) * 0.55 +
      this.dir(p) * (q.x - p.x) * 0.085 -
      dist(p, q) * 0.04 +
      (q.call > this.tick ? 0.95 : 0) +
      (q.id === 1 && this.cue > this.tick ? 0.65 : 0)
    return this.players.filter((q) => q.team === p.team && q !== p).sort((a, b) => value(b) - value(a))[0]
  }
  get airborne() {
    return this.owner < 0 && (this.ball.y > 0.34 || this.ball.vy > 3)
  }
  get exposed() {
    return this.players.some(
      (q) => q.team === 1 && dist(q, this.ball) < 1.15 && !screened(q, this.players[0], this.ball),
    )
  }
  get incoming() {
    const b = this.ball,
      me = this.players[0]
    return (
      this.owner < 0 &&
      this.possession === 0 &&
      this.pending?.to === 0 &&
      this.pending.from === b.last &&
      b.y <= R + 0.02 &&
      Math.abs(b.vy) < 0.1 &&
      !me.kick &&
      me.lock <= this.tick &&
      dot(sub(me, b), b.v) > 0
    )
  }
  // Estimate when to swing the leg. Only control() may resolve the actual first touch.
  private approachTime() {
    const me = this.players[0],
      b = this.ball
    const speed = len(b.v),
      dir = unit(b.v)
    let distance = 0
    for (let n = 0; n <= 42; n++) {
      const rollingSpeed = Math.max(0, speed - (ROLL_DECEL * n) / HZ)
      const offset = sub(add(b, dir, distance), add(me, me.v, (n + 1) / HZ))
      if (withinReach(offset, sub(mul(dir, rollingSpeed), me.v), 0.8)) return n
      distance += rollingSpeed / HZ
    }
    return 42
  }
  get preparation() {
    const kick = this.pending?.direct
    if (!kick) return null
    const lead = kick.kind === 'shoot' ? 9 : 6
    const at = Math.max(this.tick + 1, kick.at)
    if (at - this.tick > lead) return null
    return { ...kick, start: Math.max(kick.start, at - lead), at }
  }
  // Predict a contact from the same gravity and drag as physics(). Never move the ball here.
  aerialWindow(p: Player, kind: Aerial) {
    if (!this.airborne || p.lock > this.tick || p.kick) return null
    const b = this.ball,
      overhead = kind === 'bicycle',
      delay = techniques[kind].prepare
    let best = null,
      cost = Infinity
    for (let n = delay - 4; n <= delay + 10; n++) {
      const y = b.y + (b.vy * n) / HZ - (9.81 * n * (n + 1)) / (2 * HZ * HZ)
      if (
        kind === 'volley'
          ? y < 0.34 || y >= 1.46
          : y < (overhead ? 1.12 : 1.46) || y > (overhead ? 1.94 : 2.14)
      )
        continue
      const point = add(b, b.v, (1 - 0.999 ** n) / (0.001 * HZ))
      const gap = dist(p, point)
      if (gap > n * 0.061 + 0.65) continue
      const score =
        gap +
        Math.abs(y - (overhead ? 1.56 : kind === 'volley' ? 0.9 : 1.79)) * 0.45 +
        Math.abs(n - delay) * 0.025
      if (score < cost) {
        best = { n, y, point, score }
        cost = score
      }
    }
    return best
  }
  airFinish(p: Player): 'volley' | 'header' | null {
    const high = this.aerialWindow(p, 'header')
    const low = this.aerialWindow(p, 'volley')
    if (!high && !low) return null
    return high && (!low || high.score <= low.score) ? 'header' : 'volley'
  }
  wind(p: Player, kind: Kick['kind'], dir: V, power = 0.5, target = -1, aimPoint?: V) {
    if (p.lock > this.tick || p.kick) return
    const clip = techniques[kind as Technique]
    const movingKick =
      p.id === 0 && !this.takingRestart && (isPass(kind) || kind === 'shoot') && len(p.v) > 0.25
    const runUp = movingKick ? p.v : undefined
    let delay = clip?.prepare ?? 7
    if (kind === 'shoot') delay = len(p.v) > 1 ? 8 : 14
    if (kind === 'cross') delay = runUp ? 8 : 11
    // Accept the next command immediately, but let the ball drop into
    // kicking height before contact. Use the same discrete gravity as physics().
    if (this.owner === p.id && p.action === 'cushion' && (isPass(kind) || kind === 'shoot')) {
      const b = this.ball
      while (b.y + (b.vy * delay) / HZ - (9.81 * delay * (delay + 1)) / (2 * HZ * HZ) > 0.49) delay++
    }
    if (clip) {
      let height = this.ball.y
      const yaw = Math.atan2(p.face.x, p.face.z)
      let side = 1
      if (isAerial(kind)) {
        const hit = this.aerialWindow(p, kind)
        if (!hit) {
          if (!p.id) this.log('hint', 0, 'Topun düşeceği yere yaklaş')
          return
        }
        delay = hit.n
        height = hit.y
        if (aimPoint) dir = sub(aimPoint, hit.point)
        const axis = unit(dir, p.face)
        p.face = kind === 'bicycle' ? mul(axis, -1) : axis
        if (kind === 'volley') side = Math.sign(this.ball.v.z * axis.x - this.ball.v.x * axis.z) || 1
      } else if (kind === 'shoulder') {
        const carrier = this.players[this.owner]
        if (!carrier || carrier.team === p.team || dist(p, carrier) > 1.35) {
          if (!p.id) this.log('hint', 0, 'Rakibin yanına yaklaş')
          return
        }
        target = carrier.id
        p.face = unit(carrier.v, carrier.face)
        const diff = sub(carrier, p)
        side = Math.sign(diff.x * p.face.z - diff.z * p.face.x) || 1
      } else p.face = unit(dir, p.face)
      p.motion = {
        kind: kind as Technique,
        start: this.tick,
        at: this.tick + delay,
        end: this.tick + delay + clip.recover,
        side,
        height,
        yaw,
      }
    }
    p.kick = {
      kind,
      runUp,
      dir: unit(dir, p.face),
      power,
      start: this.tick,
      at: this.tick + delay,
      target,
      aimPoint,
    }
  }
  private startTrick(p: Player, kind: Trick, move: V) {
    if (this.takingRestart || p.kick || this.charge || p.motion || p.lock > this.tick) return
    const b = this.ball
    const trick = tricks[kind]
    if (this.tick < this.trickReady || p.stamina < trick.cost) {
      this.log('hint', 0, this.tick < this.trickReady ? 'Önce dengeni bul' : 'Çalım için dinlen')
      return
    }
    if (dist(p, b) > 0.78 || b.y > 0.3) {
      this.log('hint', 0, 'Top ayağına yaklaşınca dene')
      return
    }
    const rival = nearest(
      p,
      this.players.filter((q) => q.team !== p.team),
    )
    const side =
      Math.abs(move.z) > 0.18
        ? Math.sign(move.z)
        : Math.abs(p.z) > 5
          ? -Math.sign(p.z)
          : rival.z >= p.z
            ? -1
            : 1
    const forward = v(Math.abs(p.face.x) > 0.55 ? Math.sign(p.face.x) : this.side)
    const end = this.tick + trick.beats.length * 6
    p.motion = {
      kind,
      start: this.tick,
      at: this.tick + 12,
      end,
      side: -forward.x * side,
      height: b.y,
      axes: { forward, across: v(0, side) },
    }
    this.shielding = false
    p.stamina -= trick.cost
    this.trickReady = end + 15
    this.log(kind, 0, trick.label)
  }
  input(i: Input) {
    const p = this.players[0],
      d = this.side,
      move = i.move,
      b = this.ball
    p.aim = move
    p.sprint = !!i.sprint
    const dir = unit(move, this.takingRestart ? unit(mul(b, -1)) : v(d))
    const incoming = this.pending
    // Resolve the chord before either key can trigger a step-over or a shot on release.
    const fakeShot =
      this.owner === 0 &&
      !this.takingRestart &&
      i.press?.includes('skill') &&
      (this.charge?.kind === 'shoot' || i.press.includes('shoot'))
    if (fakeShot) {
      this.charge = null
      this.startTrick(p, 'fakeShot', move)
    }
    if (incoming?.direct && !this.incoming) delete incoming.direct
    if (i.press?.includes('slide')) this.modifier = true
    for (const a of i.press || []) {
      if (fakeShot && (a === 'skill' || a === 'shoot')) continue
      if (incoming?.direct && a === 'skill') {
        delete incoming.direct
        continue
      }
      if (isTrick(a) && this.owner === 0) {
        this.startTrick(p, a, move)
        continue
      }
      if (a === 'roll' || a === 'roulette') continue
      if (p.motion?.axes && (isPass(a) || a === 'shoot')) {
        p.motion = null
        p.nextTouch = this.tick
      }
      if (incoming && this.incoming && (a === 'shoot' || a === 'pass')) {
        const aimPoint = a === 'shoot' && i.assist !== false ? this.shotPoint(move) : undefined
        incoming.direct = {
          kind: a,
          direct: true,
          dir: aimPoint ? unit(sub(aimPoint, p), dir) : dir,
          aimPoint,
          power: 0.46,
          start: this.tick,
          at: this.tick,
          target: a === 'pass' && i.assist !== false ? this.choose(p, dir).id : -1,
        }
        p.call = 0
        continue
      }
      if (a === 'shoot' && this.airborne) {
        this.airShot = {
          until: this.tick + 15,
          overhead: this.modifier,
          dir,
          target: i.assist === false ? undefined : this.shotPoint(move),
        }
        continue
      }
      if (a === 'slide' || a === 'shoulder') {
        if (
          a === 'shoulder' &&
          this.owner === 0 &&
          !this.takingRestart &&
          !p.motion &&
          !p.kick &&
          !this.charge &&
          p.stamina > 3
        ) {
          this.shielding = true
          this.guardFacing = null
          p.nextTouch = this.tick
          continue
        }
        if (this.takingRestart || this.tick < this.restart) continue
        if (!this.airborne && this.possession === 1) {
          this.wind(p, a, len(move) > 0.2 ? dir : sub(b, p))
        }
        continue
      }
      if (this.owner === 0) {
        if (a === 'shoot' || a === 'cross')
          this.charge = {
            kind: a,
            start: this.tick,
            moving: !this.takingRestart && (len(p.v) > 0.25 || (a === 'cross' && len(move) > 0.1)),
          }
        else this.wind(p, a, dir, 0.5, i.assist === false ? -1 : this.choose(p, dir).id)
      } else if (this.possession === 0) {
        if (a === 'pass' || a === 'shoot') {
          p.call = this.tick + 88
          this.log('call', 0, 'Pas istedin')
        }
        if (a === 'through') this.suggested = this.tick + 130
        if (a === 'cross') {
          this.lowCross = this.crossCall > this.tick + 96
          this.crossCall = this.tick + 120
          p.call = this.crossCall
          this.log('call', 0, this.lowCross ? 'Alçak orta istedin' : 'Orta istedin')
        }
        if (a === 'skill') this.marking = true
      } else {
        if (a === 'shoot') this.pressing = true
        if (a === 'cross' && !this.takingRestart && this.tick >= this.restart)
          this.wind(p, 'tackle', sub(b, p))
        if (a === 'skill') this.marking = true
        if (a === 'pass' || a === 'through') this.suggested = this.tick + 90
      }
    }
    if (this.airShot) {
      const request = this.airShot
      if (!this.airborne || p.kick || request.until < this.tick) {
        if (!p.kick && this.owner !== 0) this.log('hint', 0, 'Topa biraz daha yaklaş')
        this.airShot = null
      } else {
        const kind = request.overhead ? 'bicycle' : this.airFinish(p)
        if (kind && this.aerialWindow(p, kind)) {
          this.wind(p, kind, request.dir, 0.5, -1, request.target)
          this.airShot = null
        }
      }
    }
    const release = i.release || []
    if (release.includes('shoulder') || p.kick || this.charge || this.owner !== 0) this.shielding = false
    if (release.includes('slide')) this.modifier = false
    // Crosses stay on the button until release, even at full power.
    const fullShot =
      this.charge?.kind === 'shoot' && this.charge.moving && this.tick - this.charge.start >= 40
    for (const a of fullShot ? [...release, 'shoot' as const] : release) {
      if (a === 'shoot') this.pressing = false
      if (a === 'skill') this.marking = false
      if (this.charge?.kind !== a) continue
      const power = clamp((this.tick - this.charge.start) / 40, 0, 1)
      this.charge = null
      if (this.owner !== 0) continue
      if (a === 'shoot') {
        const target = this.shotPoint(move)
        this.wind(
          p,
          a,
          i.assist === false ? dir : sub(target, b),
          power,
          -1,
          i.assist === false ? undefined : target,
        )
      } else this.wind(p, a, dir, power, i.assist === false ? -1 : this.choose(p, dir).id)
    }
    if (this.pressing && this.possession === 1) {
      p.aim = unit(sub(b, p))
      p.sprint = true
      const carrier = this.players[this.owner]
      if (
        carrier &&
        this.tick - this.since >= 15 &&
        this.tick >= this.restart &&
        dist(p, b) < 0.89 &&
        dist(p, b) < dist(p, carrier) + 0.06 &&
        b.y < 0.44 &&
        this.tick - this.lastChallenge[0] > 68
      )
        this.wind(p, 'tackle', sub(b, p))
    }
    // Stationary kicks and set pieces use the stick for aiming.
    if (this.charge && !this.charge.moving && this.owner === 0) {
      p.aim = v()
      p.sprint = false
    }
    if (this.marking && this.owner !== 0) {
      p.aim = mul(move, 0.62)
      p.face = unit(sub(b, p), p.face)
    }
    if (this.shielding) {
      p.sprint = false
      p.aim = mul(move, 0.43)
    }
    if (incoming?.direct) {
      incoming.direct.at = this.tick + this.approachTime()
    }
  }
  think(p: Player) {
    const b = this.ball,
      d = this.dir(p),
      friends = this.players.filter((q) => q.team === p.team)
    const rivals = this.players.filter((q) => q.team !== p.team)
    const holder = this.players[this.owner],
      free = this.owner < 0
    const next = pitch(add(b, b.v, 0.17))
    // A visible backswing gives the same cue for a real shot and a feint.
    const swing =
      holder?.kick?.kind === 'shoot'
        ? holder.kick
        : holder?.motion?.kind === 'fakeShot'
          ? holder.motion
          : null
    if (
      holder &&
      holder.team !== p.team &&
      swing &&
      this.tick - swing.start >= 5 &&
      this.tick < swing.at &&
      !p.kick &&
      !p.motion &&
      p.lock <= this.tick &&
      dist(p, b) > 1.05 &&
      dist(p, b) < 3.6 &&
      dot(sub(p, b), holder.face) > 0 &&
      dot(p.face, unit(sub(holder, p))) > 0 &&
      gap(b, add(b, holder.face, 3.6), p) < 1.2
    ) {
      const intercept = add(b, holder.face, Math.max(0.8, dot(sub(p, b), holder.face) - 0.4))
      p.aim = unit(sub(intercept, p))
      p.sprint = false
      return
    }
    const finish = p.id === this.pending?.to && p.x * d > 2 ? this.airFinish(p) : null
    if (finish) {
      this.wind(p, finish, v(d), 0.5, -1, v(12 * d, -Math.sign(p.z) * 0.75))
      return
    }
    // Read the flight after the reaction delay. Brake before crossing the lane.
    if (free && this.possession !== p.team && b.v.x * d < -8 && (p.x - b.x) * d < 0) {
      const offset = b.z + (b.v.z * (p.x - b.x)) / b.v.x - p.z
      if (Math.abs(offset) < 2.2) {
        p.sprint = true
        const speed = Math.min(6.3, Math.sqrt(2 * 34 * Math.abs(offset)), Math.abs(offset) * HZ)
        p.aim = this.tick - this.lastStrike < 8 ? v() : v(0, (Math.sign(offset) * speed) / 6.3)
        return
      }
    }
    // Keep a covering player between the attacker and the stones.
    const chasers = friends.filter((q) => q.id !== 0 || (dist(q, b) < 1.2 && len(q.v) > 1))
    const cover = nearest(v(-12 * d), chasers)
    const carrying = holder && holder.team !== p.team && len(holder.v) > 5
    const chase =
      !free &&
      this.possession !== p.team &&
      chasers.length >= 2 &&
      b.x * d > (carrying ? -9 : -6.5) &&
      dist(cover, next) > (carrying ? 1.05 : 1.55)
        ? nearest(
            next,
            chasers.filter((q) => q !== cover),
          )
        : nearest(next, chasers)
    const marker = nearest(p, rivals)
    const danger = dist(p, marker)
    const laneZ = [0, -4.2, 4.2, 0, -4.4, 4.4][p.id]
    let goal = v(11 * d, laneZ * 0.15)
    let pace = 1
    p.sprint = false
    if (holder === p) {
      const duration = this.tick - this.since
      const atGoal = 12 - d * p.x
      const shot = v(12 * d, (p.z > 0 ? -1 : 1) * (0.75 + 0.55 * Math.sin(this.tick * 0.14)))
      const me = this.players[0]
      const wall =
        p.id === 1 &&
        this.cue > this.tick &&
        dist(p, me) > 1.55 &&
        this.lane(p, me) > 0.74 &&
        (me.call > this.tick || dot(me.v, v(d)) > 1.2)
      const options = friends
        .filter((q) => q !== p)
        .map((q) => {
          const point = this.passPoint(q)
          const lane = this.lane(p, point)
          const space = dist(point, nearest(point, rivals))
          const value =
            Math.min(2.4, lane) +
            Math.min(3, space) * 0.32 +
            (q.x - p.x) * d * 0.12 +
            (q.call > this.tick ? 1.1 : 0) -
            Math.abs(dist(p, q) - 5) * 0.09
          return { q, lane, value }
        })
        .sort((a, b) => b.value - a.value)
      const receiver = wall ? me : options[0].q
      const lane = options[0].lane
      const called = receiver.call > this.tick
      if (duration > (wall ? 8 : 13) && dist(p, b) < 0.75 && !p.kick && p.lock <= this.tick) {
        if (p.team === 0 && this.crossCall > this.tick && dist(p, me) > 2.5 && dist(p, me) < 12) {
          this.wind(p, 'cross', sub(me, b), 1, 0)
        } else if (wall) this.wind(p, 'pass', sub(me, b), 0.5, 0)
        else if (
          atGoal < 6.7 &&
          Math.abs(p.z) < 4.7 &&
          (this.lane(p, shot) > 0.58 || danger < 1.2 || atGoal < 2)
        ) {
          this.wind(p, 'shoot', sub(shot, b), 0.48 + 0.17 * Math.sin(this.tick))
        } else if (
          lane > 0.74 &&
          ((danger < 2.35 && duration > 22) ||
            called ||
            duration > 94 ||
            (this.cue > this.tick && p.id === 1 && duration > 29))
        ) {
          this.wind(p, 'pass', sub(receiver, p), 0.5, receiver.id)
        }
      }
      if (!p.kick && danger < 3 && (marker.x - p.x) * d > -0.3) {
        const side = Math.abs(p.z) > 5.1 ? -Math.sign(p.z) : p.z >= marker.z ? 1 : -1
        goal = v(p.x + d * 1.65, p.z + side * 2.3)
      }
      if (atGoal < 2.2) goal = v(10 * d, 0)
    } else if (
      free &&
      (this.pending?.to === p.id ||
        (chase === p &&
          (this.possession !== p.team || !this.pending || this.pending.to < 0 || dist(p, b) < 1.25)))
    ) {
      goal = next
      p.sprint = true
    } else if (this.possession === p.team) {
      let forward = p.id === 3 ? -4.7 : p.id === 2 && p !== chase ? -1.2 : 3.1
      if (this.suggested > this.tick && p.team === 0) forward += 3
      goal = v(clamp(b.x + forward * d, -9.9, 9.9), laneZ + b.z * 0.24)
      if (p.id === 1 && this.cue > this.tick) {
        goal = v(clamp(b.x + 4 * d, -10, 10), -3.4)
        p.sprint = true
      }
      if (p.id === 3) goal = v(clamp(b.x - 5 * d, -8, 8), -b.z * 0.4)
    } else if (chase === p && !free) {
      const separation = dist(p, b)
      const recovering = this.tick - this.lastChallenge[p.team] < 84
      const reading = this.tick - this.since < (carrying ? 22 : this.owner === 0 ? 49 : 30)
      // Jockey on the goal side until a touch exposes the ball.
      goal = recovering || reading ? add(next, v(-1.32 * d)) : next
      if (carrying && !recovering && separation > 1.35) {
        const lead = clamp((separation - 1.1) / 9, 0.12, 0.48)
        goal = pitch(add(b, holder.v, lead))
        goal.x -= d * 0.45
      }
      if (!reading && !recovering && holder && dist(p, holder) < 1.45 && screened(p, holder, b)) {
        // Step around the carrier on the shorter side instead of pushing into their back.
        const outward = unit(sub(p, holder))
        const side = v(-outward.z, outward.x)
        goal = add(holder, side, dot(side, sub(b, holder)) >= 0 ? 0.97 : -0.97)
        pace = 0.54
      }
      p.sprint = separation > (carrying ? 1.55 : 3.1) && !recovering
      if (
        !reading &&
        !recovering &&
        this.tick > this.restart &&
        holder &&
        len(holder.v) > 2 &&
        dist(p, holder) < 0.9 &&
        Math.abs(dot(holder.face, sub(p, holder))) < 0.35 &&
        dot(holder.face, p.face) > 0.4
      ) {
        this.wind(p, 'shoulder', holder.face)
      } else if (
        !reading &&
        !recovering &&
        this.tick > this.restart &&
        holder &&
        holder.team !== p.team &&
        p.x * d < -6 &&
        separation > 1.18 &&
        separation < 1.63 &&
        dot(b.v, unit(sub(p, b))) > 2.5 &&
        dist(p, holder) > separation &&
        b.y < 0.4
      ) {
        this.wind(p, 'slide', sub(b, p))
      } else if (
        separation < 0.86 &&
        this.tick > this.restart &&
        !reading &&
        !recovering &&
        holder &&
        dist(p, holder) > separation - 0.04
      )
        this.wind(p, 'tackle', sub(b, p))
    } else {
      const back = p === cover || p.team === 0
      const threat = nearest(
        v(-12 * d, 0),
        rivals.filter((o) => o !== holder),
      )
      goal = back
        ? v(clamp(b.x - 4.35 * d, -10.6, 10.6), clamp(b.z * 0.28, -2.3, 2.3))
        : v((threat.x + b.x) * 0.5 - 1.25 * d, (threat.z + b.z) * 0.5 + laneZ * 0.28)
      if (p === cover && holder && b.x * d < -1.7 && (carrying || len(holder.v) > 2 || b.x * d < -5)) {
        const depth = clamp((12 + b.x * d) * 0.42, 1.1, 3.6)
        goal = v((depth - 12) * d, clamp((b.z * depth) / Math.max(1, 12 + b.x * d), -1.52, 1.52))
        p.sprint = dist(goal, p) > 1.25
      }
      if (this.suggested > this.tick && p.team === 0) goal = v(b.x - 1.7 * d, b.z * 0.7)
    }
    const delta = sub(pitch(goal), p)
    p.aim = mul(unit(delta), Math.min(pace, len(delta) * 1.6))
  }
  move(p: Player) {
    if (p.motion && this.tick >= p.motion.end) p.motion = null
    const motion = p.motion
    const sprint = p.sprint && p.stamina > 3 && len(p.aim) > 0.4 && !p.kick && !motion?.axes
    const shielding = !p.id && this.shielding
    p.guard = clamp(p.guard + (shielding ? 0.15 : -0.2), 0, 1)
    const recovery = p.id === 0 ? 0.145 * this.recoveryRate : 0.145
    p.stamina = clamp(p.stamina + (shielding ? -0.24 : sprint ? -0.32 : recovery), 0, 100)
    const speed = p.id ? (this.owner === p.id ? 3.68 : 4.15) : 4.65
    let desired = mul(p.aim, speed * (sprint ? 1.52 : 1) * (p.lock > this.tick ? 0.65 : 1))
    if (motion?.axes && isTrick(motion.kind)) {
      const { forward, across } = motion.axes
      const elapsed = this.tick - motion.start
      const [along, lateral] = tricks[motion.kind].beats[Math.floor(elapsed / 6)]
      desired = add(mul(forward, along), across, lateral)
      p.face = turnToward(p.face, elapsed < 12 ? forward : unit(desired), 0.23)
    } else if (motion?.kind === 'slide') {
      const t = this.tick - motion.at
      desired = mul(p.face, clamp(4.9 - t * 0.25, 0, 6.1))
    } else if (motion && isAerial(motion.kind)) {
      const n = motion.at - this.tick
      if (n >= 0 && p.kick) {
        const to = add(this.ball, this.ball.v, (1 - 0.999 ** n) / (0.001 * HZ))
        const root = add(to, p.kick.dir, -aerialReach[motion.kind])
        const delta = sub(root, p)
        desired = mul(unit(delta), Math.min(4.25, (len(delta) * HZ) / (n + 1)))
      } else desired = motion.kind === 'bicycle' ? v() : mul(desired, 0.32)
    } else if (motion?.kind === 'shoulder' && p.kick) {
      const rival = this.players[p.kick.target]
      desired = add(rival.v, unit(sub(rival, p)), 1.35)
    } else if (motion?.kind === 'stagger') {
      desired = mul(p.v, 0.89)
    } else if (p.kick && p.kick.kind !== 'tackle') {
      // Plant for the moving ball. A wind-up steers the runner, never the ball.
      const remaining = (p.kick.at - this.tick + 1) / HZ
      const ballSpeed = len(this.ball.v)
      const rolling = Math.min(remaining - 1 / HZ, ballSpeed / ROLL_DECEL)
      const travel = (ballSpeed - 0.5 * ROLL_DECEL * rolling) * rolling
      const arrival = add(this.ball, unit(this.ball.v), travel)
      const approach = sub(arrival, p)
      const carry = p.kick.kind === 'shoot' ? Math.max(0, dot(p.v, unit(approach))) * 0.8 : 0
      const stride = clamp((len(approach) - 0.42) / remaining, carry, speed * 1.61)
      desired = mul(unit(approach), stride)
      // Keep the original approach pace even when the ball is beside the boot.
      const runUp = p.kick.runUp
      if (runUp) {
        const forward = unit(runUp)
        const extra = Math.max(0, len(runUp) * 0.85 - dot(desired, forward))
        desired = add(desired, forward, extra)
      }
      const target = this.players[p.kick.target]
      const facing = target ? unit(sub(target, p), p.face) : p.kick.dir
      p.face = turnToward(p.face, facing, runUp && isPass(p.kick.kind) ? 0.12 : 0.28)
    } else if (p.kick) desired = mul(desired, 0.38)
    const delta = sub(desired, p.v)
    const braking = dot(p.v, delta) < 0
    p.v = add(p.v, unit(delta), Math.min(len(delta), braking ? 0.78 : 0.52))
    if (shielding) {
      const rival = nearest(
        p,
        this.players.filter((q) => q.team !== p.team),
      )
      const range = dist(p, rival)
      // Plant against close pressure. To track a defender who circles, the player must step.
      if (range > 1.5 || len(p.aim) > 0.08) this.guardFacing = null
      else if (range < 1.25) this.guardFacing ??= unit(sub(p, rival), p.face)
      const safe =
        this.guardFacing ?? (range < 3.4 ? add(unit(sub(p, rival)), p.aim, 1.2) : unit(p.aim, p.face))
      p.face = turnToward(p.face, safe, 0.15)
    } else if (len(p.v) > 0.25 && !p.kick && !motion && (p.id || !this.marking)) p.face = unit(p.v)
    p.step += len(p.v) * 0.068
    Object.assign(p, pitch(add(p, p.v, 1 / HZ)))
  }
  strike(p: Player) {
    const k = p.kick!,
      b = this.ball
    p.kick = null
    p.follow = this.tick + FOLLOW_TICKS
    p.action = k.kind
    p.foot = sub(b, p)
    p.lock = this.tick + 13
    const slide = k.kind === 'slide'
    const tackle = k.kind === 'tackle' || slide
    const aerial = isAerial(k.kind) ? k.kind : null
    if (p.motion && k.kind !== 'tackle') p.lock = p.motion.end
    if (k.kind === 'shoulder') {
      const rival = this.players[k.target],
        offset = sub(rival, p)
      if (
        this.owner !== rival.id ||
        dist(p, rival) > 0.81 ||
        Math.abs(dot(p.face, offset)) > 0.47 ||
        dist(rival, b) > 1
      ) {
        if (!p.id) this.log('hint', 0, 'Omuz için yan yana gel')
        return
      }
      const loss = this.lossAt(p.id)
      const away = unit(offset)
      rival.v = add(rival.v, away, 2.35)
      rival.motion = {
        kind: 'stagger',
        start: this.tick,
        at: this.tick + 4,
        end: this.tick + 17,
        side: Math.sign(away.x * rival.face.z - away.z * rival.face.x) || 1,
        height: 0,
      }
      rival.lock = this.tick + 12
      rival.kick = null
      // A shielded ball stays with the carrier. An exposed ball rolls free without a kick.
      this.charge = null
      if (dot(sub(b, rival), away) < 0.14) {
        this.owner = -1
      }
      this.lastChallenge[p.team] = this.tick
      const event = this.log('shoulder', p.id, 'Omuz mücadelesi', rival.id)
      if (loss && this.owner < 0) event.loss = loss
      return
    }
    if (tackle && this.possession === p.team) {
      p.follow = p.lock = 0
      if (slide) p.lock = p.motion!.end
      return
    }
    const hit = aerial
      ? this.owner < 0 &&
        Math.abs(b.y - p.motion!.height) < 0.2 &&
        dist(b, add(p, k.dir, aerialReach[aerial])) < 0.34
      : tackle
        ? b.y <= (slide ? 0.35 : 0.52) &&
          (this.owner < 0 || !screened(p, this.players[this.owner], b)) &&
          dist(p, b) <= (slide ? 1.06 : 1.02) &&
          dot(sub(b, p), p.face) >= -0.04 &&
          Math.abs((b.x - p.x) * p.face.z - (b.z - p.z) * p.face.x) < 0.48
        : dist(p, b) <= 0.83 && b.y <= 0.52 && this.owner === p.id
    if (!hit) {
      if (!p.id) this.sample(tackle ? 3 : 2, false)
      this.log('miss', p.id, p.id ? 'Iska' : 'Temastan önce top açıldı')
      return
    }
    let dir = k.dir,
      speed = 9.5,
      lift = 0
    const mate = this.players[k.target]
    if (mate) {
      const goal = this.passPoint(mate, k.kind === 'through')
      dir = unit(sub(goal, b), dir)
      speed = this.passSpeed(goal)
    }
    if (aerial) {
      const from = this.pending?.from
      if (from !== undefined && this.players[from].team === p.team && from !== p.id) {
        this.log('complete', from, 'Pas hedefine ulaştı', p.id)
        if (!from) {
          this.stats.completed++
          this.sample(2, true)
        }
        this.assist = from
        this.lastPass = this.tick
      } else if (this.possession !== p.team) this.assist = -1
      speed = k.kind === 'header' ? 12.5 : k.kind === 'volley' ? 16.8 : 18
      const flight = clamp(
        Math.abs(12 * this.dir(p) - b.x) / (Math.max(0.5, Math.abs(dir.x)) * speed),
        0.14,
        1.1,
      )
      lift = clamp((0.42 - b.y) / flight + 4.905 * flight, -5, 2)
      if (!p.id) this.stats.shots++
    } else if (k.kind === 'shoot') {
      if (k.aimPoint) dir = unit(sub(k.aimPoint, b), dir)
      const near = dist(
        p,
        nearest(
          p,
          this.players.filter((o) => o.team !== p.team),
        ),
      )
      const error =
        Math.max(0, 1.75 - near) * 0.115 +
        Math.max(0, 1 - dot(p.face, dir)) * 0.038 +
        Math.max(0, b.y - 0.2) * 0.16
      dir = unit(add(dir, v(-dir.z, dir.x), Math.sin(this.tick * 1.7) * error))
      speed = 13 + 13 * k.power
      lift = 0.92 + 2 * k.power
      if (!p.id) this.stats.shots++
    }
    if (k.kind === 'cross') {
      lift = k.power > 0.32 ? 3.5 + k.power * 2 : 0.5
      if (mate && !this.takingRestart && k.power > 0.65) {
        const low = mate.id === 0 && this.lowCross && this.crossCall > this.tick
        lift = low ? 4.32 : 5.95
        const point = pitch(add(mate, mate.v, 0.45))
        dir = unit(sub(point, b), dir)
        speed = clamp(dist(b, point) * (low ? 2.1 : 1.55), 4, 19)
      }
      if (mate?.id === 0) this.crossCall = 0
      if (this.takingRestart && mate && lift > 1) {
        // Match horizontal travel to the descent of a floated set piece.
        const flight = (2 * lift) / 9.81
        speed = clamp((dist(b, mate) * 1.03) / flight, 4, 16)
      }
    }
    const loss = tackle ? this.lossAt(p.id) : undefined
    if (tackle) {
      const old = this.players[this.owner]
      if (old && old !== p) {
        old.lock = this.tick + 31
        old.kick = null
      }
      this.lastChallenge[p.team] = this.tick
      const side = old && old.z >= p.z ? -1 : 1
      dir = unit(v(this.dir(p), side * 0.65))
      speed = slide ? 6.1 : 2.85
      p.lock = slide ? p.motion!.end : this.tick + 7
    }
    b.v = mul(dir, speed)
    b.vy = lift
    b.spin = 0
    b.last = p.id
    this.owner = -1
    this.lastStrike = this.tick
    this.takingRestart = false
    this.restart = Math.min(this.restart, this.tick)
    this.possession = p.team
    this.charge = null
    if (p.team === 0) this.pressing = false
    else this.cue = 0
    const pass = isPass(k.kind)
    this.pending = pass ? { from: p.id, to: k.target } : null
    if (!p.id) {
      if (pass) {
        this.stats.passes++
        this.sample(0, mate ? this.lane(p, mate) > 0.62 : dot(dir, v(this.side)) > 0)
      }
      if (k.kind === 'shoot' || aerial) {
        const z = b.z + (dir.z * (12 * this.side - b.x)) / dir.x
        this.sample(
          0,
          dir.x * this.side > 0.25 && Math.abs(z) < GOAL && this.lane(p, v(12 * this.side, z)) > 0.5,
        )
        this.sample(2, dir.x * this.side > 0.25 && Math.abs(z) + R < GOAL)
      }
      if (tackle) this.sample(3, true)
    }
    if (tackle) this.assist = -1
    const event = this.log(
      k.kind,
      p.id,
      k.direct
        ? pass
          ? 'Tek pas'
          : 'Gelişine şut'
        : (techniques[k.kind as Technique]?.label ??
            (pass ? 'Pas' : k.kind === 'shoot' ? 'Şut' : 'Teknik dokunuş')),
      k.target,
      k.direct,
    )
    if (loss) event.loss = loss
  }
  control() {
    const b = this.ball
    const driven = this.owner < 0 && !this.pending && len(b.v) > 14
    const current = this.players[this.owner]
    const high = !driven && b.y > 0.49
    if (driven && b.y > 0.83) return
    if (high && (b.y > 1.96 || b.vy > 0.75)) return
    // A cushioned ball still has to drop to the boots. Follow the receiver's
    // momentum over the few frames of descent, without another reception.
    if (current?.action === 'cushion' && b.y > R && dist(current, b) <= 1.02) {
      const target = add(current, unit(current.aim, current.face), 0.35)
      b.v = add(current.v, sub(target, b), 5)
      return
    }
    // A dribble into an opposing boot can be stopped even during tackle preparation.
    if (current && b.y <= 0.32 && len(b.v) > 1) {
      const defender = nearest(
        b,
        this.players.filter((q) => q.team !== current.team),
      )
      if (
        dist(defender, b) < 0.34 &&
        dot(sub(b.v, defender.v), sub(defender, b)) > 0 &&
        defender.lock <= this.tick &&
        !screened(defender, current, b)
      ) {
        const loss = this.lossAt(defender.id)
        const normal = unit(sub(b, defender), mul(unit(b.v), -1))
        // Cushion a rolling ball at the boot. A hard shot still uses the faster block below.
        b.v = mul(add(b.v, normal, -2 * Math.min(0, dot(b.v, normal))), 0.21)
        b.vy = 0.45
        b.spin = 0
        b.last = defender.id
        this.owner = -1
        this.possession = defender.team
        this.since = this.tick
        if (!defender.id) this.sample(3, true)
        if (defender.team === 0) this.pressing = false
        else this.cue = 0
        this.assist = -1
        this.charge = null
        current.kick = defender.kick = null
        current.lock = Math.max(current.lock, this.tick + 13)
        defender.action = 'block'
        defender.foot = sub(b, defender)
        defender.follow = defender.lock = this.tick + 6
        const event = this.log('stop', defender.id, 'Topu kesti', current.id)
        if (loss) event.loss = loss
        return
      }
    }
    if (current && dist(current, b) > 1.02) {
      this.owner = -1
      this.charge = null
    }
    // A planted leg blocks a drive. For passes distinguish boot, thigh and
    // torso reach, leaving queued aerial finishes in charge of their contact.
    const eligible = this.players.filter((p) => {
      if (p.kick || p.lock > this.tick) return false
      if (high && ((!p.id && this.airShot) || p.motion)) return false
      if (driven) return dist(p, b) < 0.41
      if (high) {
        if (p.id && this.pending && this.pending.to !== p.id) return false
        return dist(p, b) < (b.y < 1.04 ? 0.68 : 0.49)
      }
      const reach = !p.id ? 0.8 : this.pending?.to === p.id ? 0.73 : 0.66
      return withinReach(sub(b, p), sub(b.v, p.v), reach)
    })
    const p = current && this.owner >= 0 ? current : eligible.length ? nearest(b, eligible) : null
    if (!p) return
    if (this.owner < 0) {
      if (driven) {
        if (dot(b.v, sub(p, b)) <= 0) return
        // A driven shot rebounds off a planted leg and needs a second touch to collect.
        const normal = unit(sub(b, p))
        b.v = mul(add(b.v, normal, -2 * dot(b.v, normal)), 0.31)
        b.vy = 0.9
        b.last = p.id
        p.action = 'block'
        p.foot = sub(b, p)
        p.follow = p.lock = this.tick + 12
        this.assist = -1
        if (!p.id && this.possession === 1) this.sample(3, true)
        this.log('block', p.id, 'Şut bloklandı')
        return
      }
      const direct = !p.id ? this.pending?.direct : undefined
      if (this.pending) {
        const from = this.pending.from
        if (!from) this.sample(2, p.team === 0 && p.id !== 0)
        if (from !== p.id && this.players[from].team === p.team) {
          this.log('complete', from, 'Pas hedefine ulaştı', p.id)
          this.assist = from
          this.lastPass = this.tick
          if (!from) this.stats.completed++
        } else if (from !== p.id) {
          const event = this.log('intercept', from, 'Rakip pas hattına girdi', p.id)
          if (!from) event.loss = this.lossAt(p.id)
        }
        this.pending = null
      }
      if (this.possession !== p.team) {
        this.assist = -1
        this.log('recover', p.id, 'Pas yolunu kapattın')
        if (!p.id) {
          this.stats.recoveries++
          this.sample(3, true)
        }
      } else if (!p.id && b.last === 0 && ['tackle', 'slide'].includes(p.action)) this.stats.recoveries++
      this.owner = p.id
      this.possession = p.team
      this.since = this.tick
      if (p.team === 0) this.pressing = false
      else this.cue = 0
      this.charge = null
      if (direct) {
        // Redirect on the ordinary reception radius without first damping the incoming ball.
        p.kick = direct
        this.strike(p)
        return
      }
      this.log('receive', p.id, high ? 'Havadan kontrol' : 'İlk kontrol')
      const arriving = len(b.v)
      b.v = mul(unit(p.aim, p.face), len(p.v) * 0.82)
      if (!p.id) {
        // Cushion the pass towards the requested exit side, never pull the ball from a distance.
        const running = len(p.aim) > 0.1
        const exit = unit(p.aim, p.face)
        const stride = running ? (p.sprint ? 0.54 : 0.37) : 0.29
        const offset = sub(add(p, exit, stride), b)
        const correction = mul(unit(offset), Math.min(len(offset) * 4, 0.65 + arriving * 0.08))
        b.v = add(p.v, correction)
      }
      b.vy = high ? -4 : 0
      b.spin = 0
      b.last = p.id
      p.foot = sub(b, p)
      p.action = high ? 'cushion' : 'touch'
      p.follow = this.tick + (high ? 15 : 6)
      p.nextTouch = this.tick + 3
      if (!p.id || high) return
    }
    if (p.kick || dist(p, b) > 0.78) return
    const moving = len(p.aim) > 0.1
    const direction = unit(p.aim, p.face)
    if (p.id === 0) {
      // Time the next instep touch to the stride. A change of direction can bring it forward.
      const offset = sub(b, p),
        speed = len(p.v),
        running = p.sprint && p.stamina > 3
      const forward = dot(offset, direction)
      const lateral = sub(offset, mul(direction, forward))
      const cut = moving && len(b.v) > 0.3 && dot(direction, unit(b.v)) < 0.9
      const step = running ? 15 : Math.round(9 + Math.min(1, speed / 4.65) * 3)
      if (p.motion?.axes && isTrick(p.motion.kind)) {
        const elapsed = this.tick - p.motion.start
        if (elapsed % 6 !== 0 || b.y > 0.3) return
        const [along, lateral, lead, side] = tricks[p.motion.kind].beats[elapsed / 6]
        const { forward, across } = p.motion.axes
        const pace = add(mul(forward, along), across, lateral)
        const reach = add(mul(forward, lead), across, side)
        const stride = add(mul(p.v, 0.45), pace, 0.55)
        const velocity = add(stride, sub(reach, offset), HZ / 6)
        b.v = mul(unit(velocity), Math.min(8, len(velocity) + (ROLL_DECEL * 2.5) / HZ))
      } else if (this.shielding) {
        if (this.tick < p.nextTouch) return
        // Roll around the boots in short arcs. Only the contact changes velocity.
        const arc = turnToward(unit(offset, p.face), p.face, 0.82)
        const seconds = 6 / HZ
        const drift = sub(mul(arc, 0.42), offset)
        if (!moving && len(drift) < 0.025 && len(b.v) < 0.04) return
        const desired = add(mul(p.aim, 4.65), drift, 1 / seconds)
        b.v =
          len(desired) < 0.2
            ? v()
            : mul(unit(desired), Math.min(5.1, len(desired) + ROLL_DECEL * seconds * 0.5))
      } else if (!moving) {
        if (
          len(b.v) < 0.03 ||
          (this.tick < p.nextTouch && p.action === 'touch' && this.tick - this.since < 3)
        )
          return
        b.v = v()
      } else {
        if (speed < 0.22) return
        if (
          !cut &&
          this.tick < p.nextTouch &&
          (this.tick < p.follow - 2 || (forward > 0.18 && len(lateral) < 0.31))
        )
          return
        // Lead the planted foot by a shorter distance on a turn or while walking.
        const lead = cut ? 0.32 : running ? 0.56 : 0.35 + 0.1 * Math.min(1, speed / 4.65)
        const seconds = step / HZ
        const pace = Math.min(
          len(p.aim) * 4.65 * (running ? 1.52 : 1),
          Math.max(0, dot(p.v, direction)) + 1.05,
        )
        const push = clamp(pace + (lead - forward) / seconds + 0.5 * ROLL_DECEL * seconds, 0.15, pace + 2.9)
        b.v = cut
          ? mul(direction, Math.min(2.2, speed))
          : add(mul(direction, push), lateral, -Math.min(6, 1 / seconds))
      }
      b.last = p.id
      b.spin = 0
      p.nextTouch = this.tick + (this.shielding ? 6 : cut || speed + 1 < len(p.aim) * 4.65 ? 5 : step)
      p.foot = offset
      p.action = 'touch'
      p.follow = this.tick + 6
      return
    }
    const turning = moving && len(b.v) > 0.5 && dot(direction, unit(b.v)) < 0.82
    // A stop or cut needs an actual cushioning touch before the ball rolls out of reach.
    if ((!moving && len(b.v) > 0.05) || turning) {
      b.v = moving ? mul(direction, Math.min(2.2, len(p.v))) : v()
      b.last = p.id
      p.foot = sub(b, p)
      p.action = 'touch'
      p.follow = this.tick + 5
      return
    }
    if (!moving) return
    // Discrete foot pushes. Between touches the ball rolls independently.
    const forward = dot(sub(b, p), p.face),
      speed = len(p.v)
    if (speed > 0.4 && (forward < 0.4 || dist(p, b) < 0.32) && this.tick >= p.follow - 2) {
      const offset = sub(b, p)
      const lateral = sub(offset, mul(direction, dot(direction, offset)))
      // Roll a ball received beside the boot out in front during acceleration.
      const lead = clamp((0.36 - dot(offset, direction)) * 7, 0, 3)
      const push = speed + (p.sprint && p.stamina > 3 ? 1.24 : 0.91) + lead
      b.v = add(mul(direction, push), lateral, -4)
      b.last = p.id
      p.foot = sub(b, p)
      p.action = 'touch'
      p.follow = this.tick + 6
    }
  }
  physics() {
    const b = this.ball,
      old = { ...b }
    const turn = b.spin * 0.0015
    b.v = add(b.v, v(-b.v.z, b.v.x), turn)
    b.spin *= 0.99
    Object.assign(b, add(b, b.v, 1 / HZ))
    b.vy -= 9.81 / HZ
    b.y += b.vy / HZ
    if (b.y <= R) {
      b.y = R
      if (b.vy < -0.8 && this.players[this.owner]?.action !== 'cushion') {
        const impact = -b.vy
        b.vy = impact * clamp(0.51 - 0.014 * impact, 0.37, 0.5)
        // The first hard landing loses more forward speed than the following skips.
        b.v = mul(b.v, 1 - clamp(impact * 0.014, 0.012, 0.12))
        b.spin *= 0.72
        b.bounces++
      } else b.vy = 0
      b.v = mul(unit(b.v), Math.max(0, len(b.v) - ROLL_DECEL / HZ))
    } else b.v = mul(b.v, 0.999)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const stone = v(12 * s, GOAL * t),
          delta = sub(b, old)
        const close = add(old, delta, clamp(dot(sub(stone, old), delta) / (dot(delta, delta) || 1), 0, 1))
        const n = unit(sub(close, stone), v(-s))
        if (b.y < 0.4 && dist(close, stone) < 0.29 && dot(b.v, n) < 0) {
          b.v = mul(add(b.v, n, -2 * dot(b.v, n)), 0.76)
          Object.assign(b, add(stone, n, 0.295))
          this.owner = -1
          this.pending = null
          this.log('post', b.last, 'Taştan döndü')
        }
      }
    const edge = Math.sign(b.x),
      team = +(edge !== this.side),
      last = this.players[b.last]?.team ?? 0
    if (Math.abs(b.x) >= 12 + R) {
      this.stoppedFrame = this.snapshot()
      const part = clamp(((12 + R) * edge - old.x) / (b.x - old.x || 1), 0, 1)
      const z = old.z + (b.z - old.z) * part,
        y = old.y + (b.y - old.y) * part
      if (Math.abs(z) + R <= GOAL && y + R <= 1) {
        this.score[team]++
        if (this.assist === 0 && team === 0 && last === 0 && b.last !== 0 && this.tick - this.lastPass < 240)
          this.stats.assists++
        this.log(
          'goal',
          b.last,
          'GOL!  ' + (this.players[b.last]?.name || '') + (team !== last ? ' · Kendi kalesine' : ''),
          team,
        )
        this.setup(1 - team, v())
        this.freeze = 100
      } else {
        const corner = team !== last
        this.logOut(b.last, corner ? 'Korner' : 'Aut')
        this.placeRestart(
          1 - last,
          corner ? v(edge * 11.53, (Math.sign(z) || 1) * 7.51) : v(edge * 10, 0),
          corner ? 'Korner' : 'Aut',
        )
      }
    } else if (Math.abs(b.z) >= 8 + R) {
      this.stoppedFrame = this.snapshot()
      if (b.last === 0) this.sample(2, false)
      this.logOut(b.last, 'Taç')
      this.placeRestart(1 - last, v(clamp(b.x, -11, 11), Math.sign(b.z) * 7.75), 'Taç')
    }
  }
  private logOut(last: number, kind: RestartKind) {
    const event = this.log('out', last, kind)
    const loss = this.lossAt(-1)
    if (loss && last === 0) event.loss = loss
  }
  separate() {
    for (const p of this.players) {
      for (const q of this.players.slice(0, p.id)) {
        const d = dist(p, q)
        if (d < 0.68) {
          const axis = unit(sub(p, q), v(1))
          Object.assign(p, pitch(add(p, axis, (0.68 - d) / 2)))
          Object.assign(q, pitch(add(q, axis, -(0.68 - d) / 2)))
        }
      }
    }
  }
  step(i: Input = { move: v() }) {
    if (this.phase !== 'live') return
    // Once the new formation is visible a fresh command can start the restart immediately.
    if (this.freeze && !this.heldFrame && i.press?.length) {
      this.freeze = 0
      this.stoppedFrame = null
    }
    if (this.freeze > 0) {
      this.freeze--
      if (!this.freeze) this.stoppedFrame = null
      return
    }
    const restarting = !!this.setPiece
    if (restarting && this.positionForRestart(i)) return
    const firstEvent = this.events.length
    this.tick++
    if (
      !restarting &&
      this.owner === 0 &&
      this.tick - this.lastCue > 450 &&
      this.players[1].x * this.side < 8
    ) {
      this.cue = this.tick + 112
      this.lastCue = this.tick
      this.log('cue', 1, 'İki tık · Asya koşuyor')
    }
    this.input(i)
    // A carried kick-off puts the ball in play as soon as it leaves the centre.
    if (this.tick < this.restart && len(this.ball) > 1.8) this.restart = this.tick
    if (this.takingRestart && !this.players[this.owner]?.kick && !this.charge) this.takingRestart = false
    const fastFlight = this.owner < 0 && Math.abs(this.ball.v.x) > 8
    for (const p of this.players.slice(1)) {
      if (this.takingRestart) p.aim = v()
      else if (
        (this.tick + p.id) % 8 === 0 ||
        this.since === this.tick - 1 ||
        (fastFlight && this.possession !== p.team)
      )
        this.think(p)
    }
    for (const p of this.players) {
      if (this.tick < this.restart && this.possession !== p.team) p.aim = v()
      this.move(p)
    }
    this.separate()
    if (this.takingRestart) this.keepDistance()
    for (const p of this.players) if (p.kick && this.tick >= p.kick.at) this.strike(p)
    let striker = this.lastStrike === this.tick ? this.players[this.ball.last] : null
    this.control()
    // A first-time pass or shot is struck inside control(), on reception.
    if (!striker && this.lastStrike === this.tick) striker = this.players[this.ball.last]
    this.physics()
    // Contact is rendered after the outgoing ball has advanced one step. Keep
    // that offset for recovery without changing earlier snapshots or ball physics.
    const motion = striker?.motion
    const impact = !this.stoppedFrame && (!motion || motion.at === this.tick) ? striker : null
    if (impact) {
      const contact = { ...sub(this.ball, impact), y: this.ball.y }
      if (motion) impact.motion = { ...motion, contact }
      else impact.foot = { ...impact.foot, contact: { ...contact, face: impact.face } }
    }
    if (this.owner !== 0 && this.players[0].motion?.axes) this.players[0].motion = null
    if (this.shielding && (this.owner !== 0 || this.players[0].motion || this.players[0].stamina <= 0)) {
      this.shielding = false
      if (this.players[0].stamina <= 0) this.log('hint', 0, 'Top saklamak için dinlen')
    }
    const me = this.players[0],
      holder = this.players[this.owner]
    if (
      holder &&
      holder.team === 0 &&
      holder !== me &&
      this.tick - this.lastRun > 150 &&
      len(me.v) > 3.3 &&
      me.v.x * this.side > 1 &&
      dist(me, holder) > 2 &&
      this.lane(holder, me) > 1.05
    ) {
      this.sample(1, true)
      this.lastRun = this.tick
      this.stats.runs++
      this.log('run', 0, 'Savunmanın gölgesinden çıktın')
    }
    if (this.tick % 150 === 0 && holder && this.tick > this.restart) {
      const gapToBall = dist(me, this.ball)
      if (holder.team === 0 && holder !== me && gapToBall > 2 && this.tick - this.lastRun > 150)
        this.sample(1, this.lane(holder, me) > 0.9 && len(me.v) > 1.1)
      if (holder.team === 1) {
        const between = (me.x - holder.x) * this.side < 0
        if (gapToBall < 5) this.sample(3, between || gapToBall < 1.3)
        this.sample(4, between || gapToBall < 3.5 || me.v.x * this.side < -1)
      } else if (holder !== me) this.sample(4, gapToBall > 1.5 && gapToBall < 12)
    }
    // Sample every four ticks. A strike and a line crossing can be only one
    // tick apart, so preserve both events even within a single sampling period.
    const loss = this.events.length > firstEvent && this.events.slice(firstEvent).some((e) => e.loss)
    const sample = this.tick % 4 === 0 && (this.frames.at(-1)?.tick ?? 0) <= this.tick - 4
    if (impact || loss || this.stoppedFrame || sample) this.frames.push(this.stoppedFrame ?? this.snapshot())
    if (this.tick >= HALF * this.half) this.phase = this.half === 1 ? 'break' : 'end'
  }
  snapshot(): Frame {
    return {
      tick: this.tick,
      half: this.half,
      owner: this.owner,
      ball: { ...pos(this.ball), y: this.ball.y },
      players: this.players.map((p) => ({
        ...pos(p),
        face: pos(p.face),
        step: p.step,
        guard: p.guard,
        v: pos(p.v),
        kick: p.kick ?? (p.id === 0 ? this.preparation : null),
        motion: p.motion,
        follow: p.follow,
        foot: p.foot,
        action: p.action,
      })),
    }
  }
}
