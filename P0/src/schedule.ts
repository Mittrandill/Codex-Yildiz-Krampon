import { homes, hours, venues, type Pair, type Point } from './town.ts'
import { directions, stops } from './routes.ts'
import { canStand, gait } from './life.ts'

const pace = 0.65 // metres per in-game minute
const workers = homes.flatMap((home) =>
  home.family.map(([name, id, gender]) => {
    const job = venues.find((v) => v.id === id)
    const desk = stops.find((t) => t.prop.id === id)!
    const from = id === 'bus' ? 480 : (job?.from ?? 420)
    const to = id === 'sell' ? 1020 : id === 'bus' ? 1020 : (job?.to ?? 1320)
    return { name, gender, id, home, desk, from, to }
  }),
)

function journey(w: (typeof workers)[number]) {
  const { home, desk, id, name } = w
  const start = { x: home.spot.x, z: home.spot.z + (home.id === 'house1' ? -0.64 : 0.64) }
  const shift =
    id === 'beach'
      ? name === 'Nil'
        ? -0.91
        : 6
      : id === 'bus'
        ? 1.26
        : id === 'sell' || id === 'asya'
          ? 0
          : 1.04
  const post = {
    x: desk.prop.x + shift,
    z:
      desk.prop.z +
      (id === 'beach' ? 0.05 : id === 'bus' || id === 'sell' ? -0.62 : id === 'asya' ? 0.91 : 0.57),
  }
  if (!canStand(true, post.x, post.z)) post.x = desk.prop.x - 1.04
  const trip = directions({ ...post, id: '', w: 0, d: 0, y: 0 })(start)
  const last = trip.path[trip.path.length - 1]
  const length = trip.metres + Math.hypot(last.x - post.x, last.z - post.z)
  const path = [...trip.path, post]
  return { path, duration: length / pace }
}

export const citizens = workers.map((w) => {
  let route: ReturnType<typeof journey>
  function locate(t: number) {
    route ??= journey(w)
    const { path, duration } = route
    if (t < w.from - duration || t >= w.to + duration) return { state: 'home' as const }
    if (t >= w.from && t < w.to) return { state: 'work' as const, point: path[path.length - 1] }
    const back = t >= w.to
    let d = (duration - (back ? t - w.to : w.from - t)) * pace
    for (let j = 1; j < path.length; j++) {
      const a = path[j - 1],
        b = path[j],
        dx = b.x - a.x,
        dz = b.z - a.z,
        length = Math.hypot(dx, dz)
      if (length > 0 && d <= length) {
        const sign = back ? -1 : 1
        return {
          state: 'walk' as const,
          point: {
            x: a.x + (d * dx) / length,
            z: a.z + (d * dz) / length,
            face: { x: (sign * dx) / length, z: (sign * dz) / length },
            speed: pace * 2,
          },
        }
      }
      d -= length
    }
    return { state: 'walk' as const, point: path[path.length - 1] as Point }
  }
  return { ...w, locate }
})

// A knock is a short visit on the doorstep. The usual commute takes
// precedence if this resident has to leave while the visitor is still here.
export function knock(id: string, minute: number, visitor: Point) {
  const person = citizens.find((p) => p.home.id === id && p.locate(minute).state === 'home')
  if (!person) return
  return { person, side: visitor.x < person.home.spot.x ? 1 : -1, elapsed: 0 }
}

export function doorstep(reply: NonNullable<ReturnType<typeof knock>>, visitor: Point) {
  const { person, side, elapsed } = reply
  const door = person.home.spot
  const t = elapsed - 0.23
  if (t < 0 || t >= 7) return
  const progress = Math.min(1, t / 0.64, (7 - t) / 0.64)
  const sign = door.id === 'house1' ? -1 : 1
  const x = door.x + side * (0.38 + 0.57 * progress),
    z = door.z + sign * (0.16 + 0.72 * progress)
  const reverse = t > 6.36 ? -1 : 1
  const moving = progress < 1
  const dx = moving ? side * 0.57 * reverse : visitor.x - x
  const dz = moving ? sign * 0.72 * reverse : visitor.z - z
  const length = Math.hypot(dx, dz) || 1
  return {
    x,
    z,
    face: { x: dx / length, z: dz / length },
    speed: moving ? 1.43 : 0,
    step: (reverse === 1 ? progress : 2 - progress) * 0.92 * gait,
    wave: Math.max(0, Math.min(1, (t - 0.64) * 3.5, (2.54 - t) * 3.5)),
  }
}

export function address(id: string, minute: number): Pair {
  const occupants = citizens.filter((w) => w.home.id === id)
  return [0, 1].map((i) =>
    occupants
      .map((w) => {
        const state = w.locate(minute).state
        const where =
          state === 'home'
            ? ['Evde', 'Home']
            : state === 'walk'
              ? ['Yolda', 'On the way']
              : w.id === 'asya'
                ? ['Meydan', 'Square']
                : w.desk.name
        return w.name + ' · ' + where[i]
      })
      .join('  /  '),
  ) as Pair
}

export function passerby(p: Point, minute: number) {
  let nearest,
    range = 1.45
  for (const person of citizens) {
    if (person.id === 'asya') continue
    const loc = person.locate(minute)
    if (loc.state !== 'walk') continue
    const d = Math.hypot(p.x - loc.point.x, p.z - loc.point.z)
    if (d >= range) continue
    range = d
    const message: Pair =
      minute >= person.to
        ? ['Mesai bitti, eve dönüyorum.', 'My shift is over. I’m heading home.']
        : [
            person.desk.name[0] + ' yolundayım. Mesaim ' + hours(person.from) + ' gibi başlıyor.',
            'On my way to ' + person.desk.name[1] + '. See you there at ' + hours(person.from) + '.',
          ]
    nearest = { name: person.name, message, point: loc.point }
  }
  return nearest
}
