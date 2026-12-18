import type { Career } from './career.ts'
import type { Prop } from './life.ts'
import { venues, isOpen, type Pair } from './town.ts'

export const restaurant = venues.find((v) => v.id === 'diner')!
export const diningSeats = [-1, 1].map((side) => ({
  id: 'soup',
  x: side * 1.98,
  z: 1.22,
  w: 0.55,
  d: 0.6,
  y: 1.13,
}))
export const diningRoom: Prop[] = [
  // The whole service aisle behind Hande is reserved for the kitchen.
  { id: '', x: 0, z: -2.28, w: 11.68, d: 2.44, y: 0 },
  { id: 'hande', x: -1.1, z: -1.32, w: 2.08, d: 0.54, y: 1.92 },
  { id: 'pack', x: 1.48, z: -1.32, w: 1.6, d: 0.54, y: 1.25 },
  { id: 'recipe', x: 4.38, z: -1.35, w: 1.43, d: 0.6, y: 1.32 },
  { id: 'exitDiner', x: 0, z: 3.25, w: 1.75, d: 0.14, y: 0.22 },
  ...diningSeats,
  ...[-1, 1].flatMap((side) => [
    { id: '', x: side * 3.31, z: 1.22, w: 1.79, d: 1.58, y: 0 },
    { id: '', x: side * 4.64, z: 1.22, w: 0.61, d: 0.63, y: 0 },
    { id: '', x: side * 5.28, z: 2.94, w: 0.83, d: 0.9, y: 0 },
  ]),
]

export const hasParcel = (c: Career) => c.lunch?.packed === true
export const hasNote = (c: Career) => !!c.lunch?.firstShare && c.day > c.lunch.firstShare
export const servedToday = (c: Career) => c.walk?.visits?.includes('pack') ?? false

export function dine(c: Career, id: string) {
  const w = c.walk
  if (!w || c.page !== 'diner') return false
  if (id === 'recipe') return true
  if (!isOpen(restaurant, c.minute)) return false
  if (id === 'hande') return true
  if (id === 'soup') {
    if (c.money < 15 || c.food >= 100) return false
    c.money -= 15
    c.food = Math.min(100, c.food + 35)
    return true
  }
  if (id !== 'pack' || hasParcel(c) || servedToday(c) || c.tomatoes < 1 || c.fish < 1) return false
  c.tomatoes--
  c.fish--
  w.visits ??= []
  w.visits.push('pack')
  c.lunch = { packed: true, firstShare: c.lunch?.firstShare ?? 0 }
  return true
}

export function shareLunch(c: Career) {
  if (c.page !== 'square' || !c.lunch?.packed) return false
  c.lunch.packed = false
  c.lunch.firstShare ||= c.day
  c.food = Math.min(100, c.food + 20)
  return true
}

export function handeLine(c: Career): Pair {
  if (hasParcel(c))
    return [
      'Hande · Paketi sıkı sardım. Meydanda Asya’yla bölüşür müsün?',
      'Hande · Wrapped it tight. Share it with Asya in the square?',
    ]
  if (servedToday(c))
    return [
      'Hande · Bugünkü ekmek bitti. Asya kabuğunu beğendi mi?',
      'Hande · We’re out of bread for today. Did Asya like the crust?',
    ]
  if (hasNote(c))
    return [
      'Hande · Asya erkenden uğradı. Sağdaki deftere sana bir not bıraktı.',
      'Hande · Asya stopped by early. She left you a note in the book on the right.',
    ]
  if (!c.fish)
    return [
      'Hande · Yola dayanacak bir sandviç deniyorum. İskelede bir kefal tutup getirir misin?',
      'Hande · I’m testing a sandwich for the road. Catch me a mullet at the pier?',
    ]
  if (!c.tomatoes)
    return [
      'Hande · Kefal tamam. Feriha’nın bostanından bir de domates gerek.',
      'Hande · We have the fish. Bring a tomato from Feriha’s garden.',
    ]
  return [
    'Hande · Malzemen hazır. Sağdaki tahtada ekmeği beraber dolduralım.',
    'Hande · You have everything! Let’s fill the bread at the board on the right.',
  ]
}
