import { collectShirt } from './tailor.ts'
import type { Career } from './career.ts'

// Metres, north is -Z. A facade's z is its front doorstep, not its centre.
// The same plan drives collisions, wayfinding, the paper map and the street.
export const limits = { west: -44, east: 44, north: -44, quay: 4.62 }
export function onLand(x: number, z: number) {
  return (
    x >= limits.west &&
    x <= limits.east &&
    z >= limits.north &&
    (z <= limits.quay || (z <= 8.19 && Math.abs(x + 3) <= 1.02))
  )
}
export type Point = { x: number; z: number }
export type Pair = [string, string]
export const roads: number[][][] = [
  [
    [-45, 0],
    [-31, 0],
    [-19, -1],
    [0, 0],
    [17, 0],
    [21, -2],
    [32, -2],
    [41, 0],
  ],
  [
    [-41, -13],
    [-23, -13],
    [-18, -12],
    [0, -12],
  ],
  [
    [17, -12],
    [29, -12],
    [42, -13],
  ],
  [
    [-42, -23],
    [-29, -23],
    [-19, -24],
    [2, -23],
    [17, -23],
    [31, -23],
    [42, -24],
  ],
  [
    [-41, -34],
    [-30, -34],
    [-23, -33],
    [-9, -34],
    [7, -34],
    [17, -33],
    [32, -34],
    [42, -34],
  ],
  [
    [-41, 0],
    [-42, -9],
    [-41, -21],
    [-42, -31],
    [-41, -42],
  ],
  [
    [-31, 0],
    [-31, -20],
    [-29, -23],
    [-29, -33],
  ],
  [
    [-19, -1],
    [-18, -12],
    [-19, -24],
    [-20, -33],
    [-20, -42],
  ],
  [
    [1, -12],
    [1, -23],
    [-2, -34],
    [-3, -43],
  ],
  [
    [17.9, 0],
    [18, -12],
    [17, -23],
    [17, -33],
    [19, -42],
  ],
  [
    [32, -2],
    [31, -12],
    [31, -24],
    [32, -34],
    [30, -42],
  ],
  [
    [42, 0],
    [42, -41],
  ],
]
function block(x: number, z: number, w: number, d: number) {
  return { x, z, w, d, id: '', y: 0 }
}
function facade(id: string, x: number, z: number, w = 6, levels = 1, d = 4.3) {
  return { id, x, z, w, d, levels }
}
export const oldStreet = [
  facade('home', 0, -4.414, 6.49),
  facade('house1', -6.9, -4.882, 6.97, 2),
  facade('house2', -13.24, -4.514, 5.84),
  facade('house3', 13.12, -4.59, 6.66, 2),
]
export const houses = [
  facade('diner', -25, -5, 7.5),
  facade('house4', -36, -5, 6.7, 2),
  facade('bikes', -36, -16),
  facade('tailor', -25, -16, 7, 2),
  facade('radio', -10, -16, 8),
  facade('house5', -3.2, -16, 5),
  facade('wood', 24, -16, 8),
  facade('lab', 36.5, -16, 6.8, 2),
  facade('house6', -36, -26, 6),
  facade('boots', -24.5, -27, 6.4),
  facade('school', -10, -27, 10, 2),
  facade('club', 8, -27, 9),
  facade('gym', 24, -27, 7),
  facade('clinic', 36.5, -27, 7.5, 2),
  facade('house7', -12, -37, 6.5),
  facade('house8', -5.6, -37, 5.5, 2),
  facade('house9', 6, -37, 6.6, 2),
  facade('house10', 13, -37, 6.8),
  facade('house11', 25, -37, 7),
  facade('house12', 36, -37, 6.7),
]
export const crops = [-38, -34.8, -31.6, -28.4, -25.2].map((x) => block(x, -38.9, 2, 5.8))
export const groves = [
  [-42, 3],
  [-33, 3],
  [-22, 3],
  [-15, 3.5],
  [-12, -3],
  [13.7, 3.4],
  [18, 3.2],
  [35, 3.4],
  [-40, -4],
  [-33, -10],
  [-26, -10.5],
  [-21, -10],
  [-14, -10.4],
  [-4, -10],
  [21, -6.5],
  [23, -8],
  [25, -7],
  [27, -9],
  [29, -6],
  [35, -6],
  [39, -7.5],
  [36, -10],
  [-39, -17],
  [-33, -18],
  [-21, -18],
  [-16, -16],
  [-14.5, -20],
  [-7, -21.4],
  [3, -19.7],
  [5, -20.2],
  [11, -20.1],
  [13, -19.6],
  [20, -17],
  [28.8, -20],
  [40.3, -17],
  [-37, -31.3],
  [-32, -29],
  [-27, -32],
  [-16.4, -28],
  [-3, -28],
  [2, -30],
  [14.2, -29],
  [19.5, -29],
  [29, -29],
  [40.9, -30],
  [-22.8, -39],
  [-17, -39],
  [1, -39],
  [20.9, -41],
  [30, -37],
]
export const lamps = [
  [-16, 1.8],
  [-29, 2.3],
  [16, 1.9],
  [-16, -14],
  [-28, -11],
  [20, -10],
  [32.9, -14],
  [-21, -22],
  [3, -25],
  [19, -21],
  [40, -22],
  [-18, -35],
  [14, -35],
  [34, -32],
]
export const shelter = block(-36, 2.94, 4.8, 1.8)
export const tower = block(39, 1.3, 2.9, 2.9)
export const net = block(26, 1.55, 0.12, 4.5)
export const shades = [
  [20.1, 2.9],
  [32.3, 2.7],
  [34, 0.5],
]
export const stalls = [
  [-27.5, -3.6],
  [-22.5, -3.6],
  [-12.7, -14.7],
  [-7.3, -14.7],
]
export const solids = [
  ...[...oldStreet, ...houses].map((o) => block(o.x, o.z - o.d / 2, o.w, o.d)),
  block(8, -11.04, 9.4, 13.19),
  block(5, -4.49, 3.25, 0.5),
  block(9.65, -4.49, 0.45, 0.5),
  ...crops,
  ...groves.map(([x, z]) => block(x, z, 0.58, 0.58)),
  ...lamps.map(([x, z]) => block(x, z, 0.24, 0.24)),
  ...shades.map(([x, z]) => block(x, z, 0.24, 0.24)),
  ...stalls.map(([x, z]) => block(x, z, 1.54, 1.16)),
  shelter,
  tower,
  net,
]
function place(id: string, name: Pair, label: Pair, from: number, to: number, x?: number, z?: number) {
  const house = houses.find((h) => h.id === id)
  const spot = {
    id,
    x: x ?? house!.x,
    z: z ?? house!.z + 0.15,
    w: id === 'light' ? 0.28 : 1.25,
    d: 0.26,
    y: house ? 2.93 : 1.75,
  }
  return { id, name, label, from, to, spot }
}
export const venues = [
  place(
    'farm',
    ['Bostan', 'Garden'],
    ['Feriha ile domates topla', 'Pick tomatoes with Feriha'],
    420,
    960,
    -31.6,
    -35.85,
  ),
  place('school', ['Okul', 'School'], ['Derya ile konuş', 'Talk to Derya'], 510, 870),
  place('club', ['Tesisler', 'Club'], ['Leyla Hoca ile konuş', 'Talk to Coach Leyla'], 480, 1200),
  place('gym', ['Spor salonu', 'Gym'], ['Bülent ile esne', 'Stretch with Bülent'], 420, 1260),
  place('clinic', ['Hastane', 'Hospital'], ['Gaye’ye görün', 'See Gaye'], 540, 1020),
  place('boots', ['Kramponcu', 'Boot shop'], ['Ulaş ile konuş', 'Talk to Ulaş'], 600, 1140),
  place('bikes', ['Bisikletçi', 'Cycles'], ['İpek ile konuş', 'Talk to İpek'], 540, 1080),
  place('tailor', ['Terzi', 'Tailor'], ['Terziye gir', 'Enter tailor’s shop'], 600, 1080),
  place('radio', ['Radyo Kahvesi', 'Radio café'], ['Maç yayınını dinle', 'Listen to the radio'], 480, 1200),
  place('wood', ['Marangoz', 'Carpenter'], ['Musa’ya yardım et', 'Help Musa'], 540, 1080),
  place('lab', ['Laboratuvar', 'Lab'], ['Nadir ile konuş', 'Talk to Nadir'], 600, 1080),
  place('diner', ['Lokanta', 'Diner'], ['Lokantaya gir', 'Enter diner'], 480, 1260),
  place('bus', ['Durak', 'Bus stop'], ['Tarifeye bak', 'Check timetable'], 0, 1440, -36, 1.88),
  place('beach', ['Plaj', 'Beach'], ['Nil ile konuş', 'Talk to Nil'], 480, 1080, 23, 1.5),
  place('light', ['Fener', 'Lighthouse'], ['Fener defterini oku', 'Read the logbook'], 0, 1440, 37.28, 1.38),
]
// The door over the market opens onto the back lane. Flats sharing a
// building have a single entrance. Store only stable addresses in the plan.
const households: [string, string, number][][] = [
  [
    ['Hande', 'diner', 0],
    ['Selma', 'tailor', 0],
  ],
  [['İpek', 'bikes', 0]],
  [
    ['Nil', 'beach', 0],
    ['Baran', 'beach', 1],
  ],
  [
    ['Veli', 'bus', 1],
    ['Deniz', 'sell', 1],
  ],
  [['Kemal', 'radio', 1]],
  [['Feriha', 'farm', 0]],
  [['Ulaş', 'boots', 1]],
  [
    ['Derya', 'school', 0],
    ['Asya', 'asya', 0],
  ],
  [['Leyla', 'club', 0]],
  [['Bülent', 'gym', 1]],
  [['Musa', 'wood', 1]],
  [
    ['Gaye', 'clinic', 0],
    ['Nadir', 'lab', 1],
  ],
]
export const homes = households.map((family, i) => {
  const id = 'house' + (i + 1)
  const h = [...oldStreet, ...houses].find((o) => o.id === id)!
  const names = family.map((a) => a[0]).join(' · ')
  const spot = { id, x: h.x, z: i === 0 ? h.z - h.d - 0.12 : h.z + 0.16, w: 1.1, d: 0.25, y: 1.38 }
  return { id, spot, names, family, name: [names + ' · Ev', names + ' · Home'] as Pair }
})
export const hours = (m: number) =>
  String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0')
export const isOpen = (v: (typeof venues)[number], minute: number) => minute >= v.from && minute < v.to
export function district({ x, z }: Point): Pair {
  if (z < -32) return x < -20 ? ['Feriha’nın Bostanı', 'Feriha’s garden'] : ['Çamlıtepe', 'Pine Hill']
  if (z < -21)
    return x < -18
      ? ['Ustalar Sokağı', 'Craftsmen’s Lane']
      : x < 17
        ? ['Okul Yolu', 'School Road']
        : ['Sağlık Caddesi', 'Health Avenue']
  if (z < -9)
    return x < -18 ? ['Çarşı', 'Bazaar'] : x < 17 ? ['Kahve Sokağı', 'Café Lane'] : ['Atölyeler', 'Workshops']
  if (x < -16) return ['Durak Yolu', 'Bus Road']
  if (x > 17) return x < 35 ? ['Kumluk Plajı', 'Sandy Beach'] : ['Fener Burnu', 'Lighthouse Point']
  return z > 4.62 ? ['İskele', 'Pier'] : ['Yelburnu Meydanı', 'Yelburnu Square']
}

export function visit(c: Career, v: (typeof venues)[number]): Pair {
  if (!isOpen(v, c.minute))
    return ['Kapalı · ', 'Closed · '].map((t) => t + hours(v.from) + ' – ' + hours(v.to)) as Pair
  const w = c.walk!,
    id = v.id
  w.yaw = Math.atan2(v.spot.x - w.x, v.spot.z - w.z)
  const daily = (w.visits ??= [])
  if (daily.includes(id))
    return ['Bugünlük bu kadar. Yarın yine uğra.', 'That’s it for today. Come back tomorrow.']
  const last = c.history.at(-1)
  switch (id) {
    case 'farm':
      c.tomatoes += 2
      daily.push(id)
      return ['Feriha · İkisi de dalında kızardı. +2 domates', 'Feriha · Both vine-ripened. +2 tomatoes']
    case 'diner':
      return ['Hande içeride. Çorba masada servis edilir.', 'Hande is inside. Soup is served at the table.']
    case 'gym':
      c.energy = Math.min(100, c.energy + 10)
      daily.push(id)
      return ['Bülent · Bacaklar açıldı. Enerji ' + c.energy, 'Bülent · Legs warmed up. Energy ' + c.energy]
    case 'wood':
      c.money += 10
      daily.push(id)
      return ['Musa · Tahtaları dizdin, sağ ol. +10 akçe', 'Musa · Thanks for stacking the planks. +10 coins']
    case 'clinic':
      c.load = Math.max(0, c.load - 15)
      daily.push(id)
      return ['Gaye · Kaslarına buz koyduk. Yük ' + c.load, 'Gaye · We iced your muscles. Load ' + c.load]
    case 'radio':
      return last
        ? (['Kemal · Son maç   ', 'Kemal · Last match   '].map(
            (t) => t + 'YEL ' + last.score.join(' – ') + ' TAŞ',
          ) as Pair)
        : [
            'Kemal · Yelburnu’ndan canlı yayında bugün 17.30’da maç var.',
            'Kemal · Live from Yelburnu, kick-off is at 17.30.',
          ]
    case 'club':
      return c.invited
        ? ['Leyla · Davetiyen hazır. Seni denemeye bekliyoruz!', 'Leyla · Your trial invitation is ready!']
        : [
            'Leyla · İlk maçta 75 alırsan denemeye çağırırım.',
            'Leyla · Score 75 in your first game to earn a trial.',
          ]
    case 'lab':
      return [
        'Nadir · Sektirme rekorun ' + c.juggleBest + '. Ritmi bozmadan dene.',
        'Nadir · Your juggling record is ' + c.juggleBest + '. Keep a steady rhythm.',
      ]
    case 'school':
      return [
        'Derya · Yaz okulunda son zil 14.30’da. Sonra hepimiz sahaya!',
        'Derya · Summer school ends at 14.30. See you at the pitch!',
      ]
    case 'boots':
      if (c.restoration === 'asked' || c.restoration === 'found') return collectShirt(c)
      if (c.restoration === 'stitched')
        return [
          'Ulaş · Selma o sarı şeridi tutturmuş. Eskiden de güneşte böyle parlardı.',
          'Ulaş · Selma got the gold stripe right. It used to shine just like that.',
        ]
      return [
        'Ulaş · Pas gelirken çıkmak istediğin yöne dön.',
        'Ulaş · Turn toward your next run as the pass arrives.',
      ]
    case 'tailor':
      return ['Selma içeride, dikiş makinesinin başında.', 'Selma is at the sewing machine inside.']
    case 'bikes':
      return [
        'İpek · Bostana gitmek için bu sokağın sonundan sağa sap.',
        'İpek · For the garden, turn right at the end of this street.',
      ]
    case 'beach':
      return [
        'Nil · Baran sabahtan beri file başında. Maça kadar buradayız!',
        'Nil · Baran’s been at the net all morning. We’ll be here until kick-off!',
      ]
    case 'light':
      return [
        'Sabah vardiyası · İki balıkçı teknesi iskeleye döndü.',
        'Morning watch · Two fishing boats returned to the pier.',
      ]
    default:
      return [
        'Veli · Son minibüs 17.00’de. Saha sahil yolunda.',
        'Veli · Last bus at 17.00. Take the coast road to the pitch.',
      ]
  }
}
