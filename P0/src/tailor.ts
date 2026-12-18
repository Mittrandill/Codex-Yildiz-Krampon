import { patterns, type Career, type Pattern } from './career.ts'
import type { Prop } from './life.ts'
import type { Pair } from './town.ts'

export const shirts: Record<Pattern, Pair> = {
  classic: ['Mahalle', 'Neighbourhood'],
  ferry: ['Sabah Vapuru', 'Morning Ferry'],
  pine: ['Çamlıtepe', 'Pine Hill'],
  heritage: ['İlk Belediye', 'Town Originals'],
}
export const standColor: Record<Pattern, number> = { classic: 0, ferry: 2, pine: 1, heritage: 0 }
export const tryOn = (c: Career, pattern: Pattern) => ({
  ...c.profile,
  casualKit: c.profile.casualKit ?? c.profile.kit,
  kit: standColor[pattern],
  pattern,
})
export const stands: (Prop & { id: Pattern })[] = [
  { id: 'ferry', x: -3.63, z: 1.36, w: 2.26, d: 0.84, y: 2.07 },
  { id: 'pine', x: 3.63, z: 1.36, w: 2.26, d: 0.84, y: 2.07 },
  { id: 'classic', x: 3.58, z: -2.43, w: 1.46, d: 1.14, y: 2.07 },
  { id: 'heritage', x: 0, z: -2.43, w: 2.14, d: 1.14, y: 2.07 },
]
export const atelier: Prop[] = [
  ...stands.map((s) => (s.id === 'heritage' ? { ...s, z: -2.17, d: 2.18 } : s)),
  { id: 'selma', x: -3.63, z: -2.43, w: 3.89, d: 2.64, y: 1.95 },
  { id: '', x: 0, z: -3.12, w: 11.68, d: 0.76, y: 0 },
  { id: '', x: 5.18, z: -2.39, w: 1, d: 1.4, y: 0 },
  ...[-1, 1].map((side) => ({ id: '', x: side * 5.38, z: 2.75, w: 0.76, d: 0.96, y: 0 })),
  { id: 'exitTailor', x: 0, z: 3.25, w: 1.75, d: 0.14, y: 0.22 },
]

export function askSelma(c: Career): Pair {
  c.restoration ??= 'asked'
  return selmaLine(c)
}

export function selmaLine(c: Career): Pair {
  if (c.restoration === 'stitched')
    return [
      'Selma · İlk formamızı ortadaki askıya astım. ' + c.profile.number + ' numara sana çok yakışacak.',
      'Selma · Our first shirt is on the middle stand. Number ' + c.profile.number + ' will suit you.',
    ]
  if (c.restoration === 'found')
    return [
      'Selma · O eski forma sende! Atölyede dikiş makinemin yanına getir.',
      'Selma · You found it! Bring it to my sewing machine at the shop.',
    ]
  return [
    'Selma · İlk belediye formasını yeniden dikelim mi? Kardeşim Ulaş’ta eskisi var. Kramponcuya uğra.',
    'Selma · Let’s remake our first town shirt. My brother Ulaş has the original at the boot shop.',
  ]
}

export function collectShirt(c: Career): Pair {
  if (c.restoration !== 'asked')
    return [
      'Ulaş · Eski forma sende. Selma terzide bekliyor.',
      'Ulaş · You have the old shirt. Selma is at the tailor’s shop.',
    ]
  c.restoration = 'found'
  return [
    'Ulaş · ' +
      (c.profile.foot ? 'Sol' : 'Sağ') +
      ' tekin dışı aşınmış. Al, eski formayı Selma’ya götür. Sarı şeridi unutmasın!',
    'Ulaş · Your ' +
      (c.profile.foot ? 'left' : 'right') +
      ' boot is worn. Take this old shirt to Selma. Remember the gold stripe!',
  ]
}

export function atTailor(c: Career, id: string) {
  if (c.page !== 'tailor') return false
  if (id === 'selma') {
    if (c.restoration === 'found') c.restoration = 'stitched'
    else askSelma(c)
    return true
  }
  return patterns.some((pattern) => pattern === id) && (id !== 'heritage' || c.restoration === 'stitched')
}

// The fitting itself lives only in the view. Persist just the confirmed design.
export function wear(c: Career, pattern: Pattern) {
  if (!patterns.includes(pattern) || !atTailor(c, pattern)) return false
  c.profile = tryOn(c, pattern)
  return true
}
