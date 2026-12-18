import { Match, clamp, v } from './match.ts'

export const looks = {
  skin: ['#f6bf91', '#d9915c', '#a65e39', '#6b392a'],
  hair: ['#30201c', '#6a3825', '#bd592e', '#ebbc5c'],
  eyes: ['#332120', '#355f4b', '#387395'],
  kit: ['#007784', '#087169', '#145381'],
}
export const starter = {
  name: 'Deniz', shirt: 'DENİZ', number: 10, gender: 0, foot: 0, style: 0,
  skin: 1, hair: 0, eyes: 0, cut: 0, face: 0, brows: 0, nose: 0, freckles: 0, band: 0, kit: 0,
}
export const patterns = ['classic', 'ferry', 'pine', 'heritage'] as const
export type Pattern = (typeof patterns)[number]
export type Profile = typeof starter & { pattern?: Pattern, casualKit?: number }
const segments = new Intl.Segmenter('tr', { granularity: 'grapheme' })
export const clean = (s: string) => s.normalize('NFC').trim().replace(/\s+/gu, ' ')
const letters = (s: string) => [...segments.segment(clean(s))].map((part) => part.segment)
export const shirtPrint = (s: string) => letters(s.toLocaleUpperCase('tr')).slice(0, 12).join('')
export function validName(s: string) {
  return typeof s === 'string' && letters(s).length <= 18 &&
    /^[\p{L}\p{M}\p{N} .’'-]+$/u.test(clean(s)) && /[\p{L}\p{N}]/u.test(s)
}
export function validProfile(p: Profile) {
  if (!p || !validName(p.name) || !validName(p.shirt)) return false
  if (p.casualKit !== undefined && (!Number.isInteger(p.casualKit) || !looks.kit[p.casualKit])) return false
  if (p.pattern !== undefined && !patterns.includes(p.pattern)) return false
  if (!Number.isInteger(p.number) || p.number < 1 || p.number > 99 || [7, 8].includes(p.number)) return false
  const counts = {
    gender: 2, foot: 2, style: 3, cut: 3, face: 2, brows: 2, nose: 2, freckles: 2, band: 3,
    skin: looks.skin.length, hair: looks.hair.length, eyes: looks.eyes.length, kit: looks.kit.length,
  }
  return Object.entries(counts).every(([key, n]) => {
    const value = p[key as keyof typeof counts]
    return Number.isInteger(value) && value >= 0 && value < n
  })
}

const places = ['window', 'breakfast', 'street', 'square', 'diner', 'tailor', 'pier', 'home', 'teams', 'match', 'evening', 'morning', 'finish'] as const
type Page = (typeof places)[number]
type Report = {
  day: number
  grade: number
  score: number[]
  passes: number
  runs: number
  recoveries: number
  goals: number
  toAsya: boolean
}
export type Walk = {
  visits?: string[]
  square?: import('./square.ts').Square
  day: number
  x: number
  z: number
  yaw: number
  ate: boolean
  filled: boolean
  touched: boolean
  night: boolean
}
export function createCareer(profile: Profile, id: string) {
  if (!validProfile(profile)) throw new Error('Invalid profile')
  return {
    version: 1, id, revision: 0, profile: { ...profile, name: clean(profile.name), shirt: clean(profile.shirt) },
    page: 'window' as Page, day: 1, minute: 480, energy: 70, food: 54, water: 70, load: 0,
    money: 60, fish: 0, tomatoes: 1, oranges: 0, juggleBest: 0, passes: 0, missed: 0, invited: false, history: [] as Report[],
    walk: null as Walk | null,
    restoration: null as 'asked' | 'found' | 'stitched' | null,
    lunch: null as { packed: boolean; firstShare: number } | null,
    fixture: null as string | null,
  }
}
export type Career = ReturnType<typeof createCareer>
const meter = (n: number) => clamp(n, 0, 100)
export function recovery(c: Career) {
  return (100 - (Math.min(c.water, c.food) < 25 ? 10 : 0) - (c.energy < 30 ? 10 : 0)) / 100
}
export function qualifies(history: { grade: number }[]) {
  return history[0]?.grade >= 75 ||
    (history.length >= 3 && history.slice(-3).reduce((s, m) => s + m.grade, 0) >= 195)
}
export function go(c: Career, page: Page, minute: number) {
  const hours = Math.floor((minute - 480) / 120) - Math.floor((c.minute - 480) / 120)
  c.food = meter(c.food - hours * 8)
  c.water = meter(c.water - hours * 10)
  c.page = page
  c.minute = minute
}
export function act(c: Career, action: string) {
  const at = c.page
  if (at === 'window' && action === 'touch') go(c, 'breakfast', 510)
  else if (at === 'breakfast' && (action === 'eat' || action === 'fill')) {
    if (action === 'eat') c.food = meter(c.food + 30)
    else c.water = meter(c.water + 25)
    go(c, c.day === 1 ? 'street' : 'square', c.day === 1 ? 540 : 600)
  } else if (at === 'street' && action === 'pass' && c.passes < 3) {
    c.passes++
  } else if (at === 'street' && action === 'leave') go(c, 'square', c.walk ? c.minute : 600)
  else if (at === 'square' && action === 'pier' && c.minute + 10 < 1020) go(c, 'pier', c.minute + 10)
  else if (at === 'pier' && action === 'catch' && c.minute + 20 <= 1020) {
    c.fish++
    go(c, 'pier', c.minute + 20)
  } else if ((at === 'pier' || at === 'square') && action === 'sell' && c.fish > 0 && c.minute < 1020) {
    c.fish--
    c.money += 30
  } else if ((at === 'pier' || at === 'home') && action === 'square') {
    go(c, 'square', c.minute + (c.walk ? 0 : at === 'pier' ? 10 : 5))
  } else if (at === 'square' && action === 'home' && c.minute < 1035) go(c, 'home', c.minute + 5)
  else if ((at === 'home' || at === 'evening') && action === 'cook' && c.fish && c.tomatoes &&
      (at === 'evening' || c.minute + 30 <= 1050)) {
    c.fish--
    c.tomatoes--
    go(c, at, c.minute + 20)
    c.food = meter(c.food + 45)
    c.energy = meter(c.energy + 8)
  } else if (at === 'square' && action === 'tomato' && c.minute < 960 && c.money >= 20) {
    c.money -= 20
    c.tomatoes++
  } else if (at === 'square' && action === 'water' && c.water < 100) c.water = meter(c.water + 25)
  else if (at === 'square' && action === 'wait' && c.minute + (c.walk ? 0 : 5) <= 1050) go(c, 'teams', 1050)
  else if (at === 'teams' && action === 'start') go(c, 'match', 1080)
  else if (at === 'square' && action === 'resume' && c.fixture) c.page = 'match'
  else if ((at === 'teams' && action === 'miss') || (at === 'match' && action === 'abandon')) {
    c.fixture = null
    c.missed++
    go(c, 'evening', 1230)
  } else if (at === 'evening' && action === 'sleep') {
    if (c.day === 7) c.page = 'finish'
    else {
      c.day++
      c.minute = 480
      c.page = 'morning'
      c.energy = meter(c.energy + 65)
      c.load = meter(c.load - 45)
    }
  } else if (at === 'morning' && action === 'up') go(c, 'breakfast', 510)
  else return false
  return true
}
export function newFixture(c: Career) {
  const m = new Match()
  m.recoveryRate = recovery(c)
  if (c.page === 'match' && c.fixture) {
    const state = JSON.parse(c.fixture)
    for (const key of Object.keys(m)) {
      if (Object.hasOwn(state, key)) Reflect.set(m, key, state[key])
    }
  }
  return m
}
// Preserve the simulation, including queued kicks, independently of the renderer.
// Keep recent replay frames within the browser's storage budget.
export function checkpoint(c: Career, m: Match) {
  if (c.page !== 'match' || m.phase === 'end') return false
  const fixture = JSON.stringify({ ...m, frames: m.frames.slice(-72) })
  if (fixture === c.fixture) return false
  c.fixture = fixture
  return true
}
export function recordMatch(c: Career, match: Match) {
  if (c.page !== 'match' || match.phase !== 'end' || c.history.at(-1)?.day === c.day) return false
  c.history.push({
    day: c.day, grade: match.rating().total, score: [...match.score], passes: match.stats.completed,
    runs: match.stats.runs, recoveries: match.stats.recoveries,
    goals: match.events.filter((e) => e.kind === 'goal' && e.id === 0 && e.other === 0).length,
    toAsya: match.events.some((e) => e.kind === 'complete' && e.id === 0 && e.other === 1),
  })
  c.invited ||= qualifies(c.history)
  c.fixture = null
  c.energy = meter(c.energy - 24)
  c.load = meter(c.load + 28)
  go(c, 'evening', 1230)
  return true
}

// The street uses the match's kicks, reception radii and rolling resistance.
export class Street extends Match {
  constructor() {
    super()
    this.restart = 0
    Object.assign(this.players[0], v(-2))
    Object.assign(this.players[1], v(2), { face: v(-1) })
    Object.assign(this.ball, v(-1.6))
  }
  override think() {}
  get ready() {
    return this.owner === 0 && !this.players[0].kick
  }
  practice(pass: boolean) {
    if (this.owner === 1 && !this.players[1].kick && this.tick - this.since > 7)
      this.wind(this.players[1], 'pass', v(-1), 0.5, 0)
    this.step({ move: v(), press: pass && this.ready ? ['pass'] : [] })
    return this.events.at(-1)?.kind === 'receive' && this.since === this.tick && this.owner === 0
  }
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>
const saveKey = (slot: number, copy: number) => 'yk.summer.' + slot + '.' + copy
function checksum(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}
function readCopy(store: StorageLike, slot: number, copy: number): Career | null {
  const raw = store.getItem(saveKey(slot, copy))
  if (!raw) return null
  try {
    const { body, check } = JSON.parse(raw)
    if (typeof body !== 'string' || checksum(body) !== check) return null
    const c = JSON.parse(body) as Career
    if (c.version !== 1 || !validProfile(c.profile) || !places.includes(c.page) ||
        !Number.isSafeInteger(c.revision) || !Array.isArray(c.history) || c.day < 1 || c.day > 7) return null
    return c
  } catch {
    return null
  }
}
export function loadSlot(store: StorageLike, slot: number) {
  const a = readCopy(store, slot, 0), b = readCopy(store, slot, 1)
  return !a || (b && b.revision > a.revision) ? b : a
}
export function saveSlot(store: StorageLike, slot: number, c: Career, existingOnly = false) {
  const existing = loadSlot(store, slot)
  // A tab left open before deletion must not re-create an erased career on autosave.
  if (!existing && existingOnly) return false
  if (existing && (existing.id !== c.id || existing.revision > c.revision)) return false
  const revision = c.revision + 1
  const body = JSON.stringify({ ...c, revision })
  store.setItem(saveKey(slot, revision % 2), JSON.stringify({ body, check: checksum(body) }))
  c.revision = revision
  return true
}

export function deleteSlot(store: StorageLike & Pick<Storage, 'removeItem'>, slot: number, expected: Career) {
  const current = loadSlot(store, slot)
  if (current && (current.id !== expected.id || current.revision !== expected.revision)) return false
  // Remove the backup first so an interrupted delete cannot roll back the save.
  const latest = (current?.revision ?? 0) % 2
  store.removeItem(saveKey(slot, 1 - latest))
  store.removeItem(saveKey(slot, latest))
  return true
}
