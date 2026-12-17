import { HZ, clamp, dist, type V } from './match.ts'
import { type Career } from './career.ts'
import { outside } from './life.ts'
import { playBall, plaza, freeAt } from './square.ts'

type Touch = 'foot' | 'knee' | 'head'
type Contact = Touch | 'lift'
const heights = { lift: 0.31, foot: 0.4, knee: 0.73, head: 1.776 }
const levels: Touch[] = ['head', 'knee', 'foot']
const gravity = 11.7
const floor = 0.172
const dt = 1 / HZ

// The chain lasts only while the ball is in play. The high score belongs to the save slot.
export class KeepUps {
  score = 0
  active = false
  held = false
  charge = 0
  height = floor
  vertical = 0
  cooldown = 0
  missed = 0
  last: Contact | null = null
  pending: { kind: Contact; delay: number; power: number } | null = null
  poseTime = 0
  result = 0
  record = false
  private vx = 0
  private vz = 0
  private apex = floor
  private lead(kind: Contact) {
    const delta = Math.max(0, this.height - heights[kind])
    return (this.vertical + Math.sqrt(this.vertical ** 2 + 2 * gravity * delta)) / gravity
  }
  window(c: Career, grace = 0) {
    const ball = c.walk?.square?.ball
    if (
      !this.active ||
      this.pending ||
      this.cooldown > 0 ||
      this.missed > 0 ||
      this.vertical >= -0.18 ||
      !ball ||
      dist(ball, c.walk!) > 0.89
    )
      return
    return levels.find(
      (k) => this.apex >= heights[k] && this.height >= heights[k] - 0.052 && this.lead(k) <= 0.22 + grace,
    )
  }
  press(c: Career) {
    if (!outside(c) || this.pending || this.held) return false
    const w = c.walk!,
      s = plaza(w)
    if (!s.ball) playBall(c)
    if (!s.ball || s.ball.state !== 'feet' || dist(w, s.ball) > 0.9) return false
    this.held = true
    this.charge = 0
    if (!this.active) {
      this.result = 0
      this.score = 0
      this.record = false
      this.last = null
    }
    return true
  }
  release(c: Career) {
    if (!this.held) return
    this.held = false
    if (!this.active) {
      this.active = true
      this.pending = { kind: 'lift', delay: 0.28, power: this.charge }
      this.height = floor
      return
    }
    const kind = this.window(c, 0.065)
    if (!kind) {
      this.missed = 0.18
      return
    }
    this.pending = { kind, delay: this.lead(kind), power: this.charge }
  }
  cancel() {
    this.held = this.active = false
    this.vertical = this.vx = this.vz = this.result = this.missed = this.poseTime = this.cooldown = 0
    this.height = floor
    this.pending = null
    this.last = null
  }
  private touch(c: Career, b: V, kind: Contact, power: number) {
    this.height = heights[kind]
    const apex =
      kind === 'head' ? 2.22 + power * 0.84 : kind === 'knee' ? 1.23 + 1.35 * power : 0.69 + 1.76 * power
    this.apex = apex
    this.vertical = Math.sqrt(2 * gravity * (apex - this.height))
    this.cooldown = 0.1
    this.poseTime = 0.264
    this.last = kind
    const next = levels.find((k) => apex >= heights[k]) ?? 'foot'
    const flight = (this.vertical + Math.sqrt(2 * gravity * (apex - heights[next]))) / gravity
    const w = c.walk!,
      reach = next === 'head' ? 0.091 : next === 'knee' ? 0.298 : 0.42
    this.vx = (w.x + reach * Math.sin(w.yaw) - b.x) / flight
    this.vz = (w.z + reach * Math.cos(w.yaw) - b.z) / flight
    if (kind === 'lift') return 'lift'
    this.score++
    if (this.score > (c.juggleBest ?? 0)) {
      c.juggleBest = this.score
      this.record = true
      return 'record'
    }
    return 'touch'
  }
  step(c: Career) {
    this.result = Math.max(0, this.result - dt)
    this.missed = Math.max(0, this.missed - dt)
    this.cooldown = Math.max(0, this.cooldown - dt)
    this.poseTime = Math.max(0, this.poseTime - dt)
    if (this.held) this.charge = Math.min(1, this.charge + dt / 0.45)
    if (!this.active) return
    const w = c.walk!,
      b = w.square?.ball
    if (!b || !outside(c)) {
      this.cancel()
      return
    }
    if (this.pending?.kind === 'lift') {
      const t = clamp(1 - this.pending.delay / 0.28, 0, 1)
      this.height = floor + (heights.lift - floor) * t * t
    } else {
      this.height += this.vertical * dt - 0.5 * gravity * dt * dt
      this.vertical -= gravity * dt
      const x = b.x + this.vx * dt,
        z = b.z + this.vz * dt
      if (freeAt(x, z)) {
        b.x = x
        b.z = z
      }
      b.spinX += this.vertical * dt * 1.7
    }
    if (this.pending && (this.pending.delay -= dt) <= 1e-7) {
      const { kind, power } = this.pending
      this.pending = null
      if (dist(b, w) <= 0.89) return this.touch(c, b, kind, power)
      this.missed = 0.18
    }
    if (this.height <= floor && !this.pending) {
      if (dist(w, b) > 0.78) {
        b.state = 'loose'
        b.ticks = 0
      }
      this.cancel()
      this.result = 3
      return 'drop'
    }
  }
}
