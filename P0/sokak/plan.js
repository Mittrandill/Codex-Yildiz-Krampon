import { roadDistance } from './roads.js'
import { vineyard, vines, houses, entranceDistance, upperBlocked, upperStops } from './quarter.js'
// Local metres. +s points towards the sea and -x runs towards the school.
// Rectangles are [west, east, uphill, downhill]. All paths share these edges.
export const streets = [
  [9, 39, 90.6, 95.92],
  [34, 39, 93, 144],
  [22, 39, 141, 145],
]
export const yards = [
  vineyard,
  [-109, -70, 5, 28.8],
  [-105, -65, 36, 60.87],
  [-110, -12, 92, 103],
  [17, 30, 142, 155],
  [-132, -122, 88.4, 92.6],
]
// Buildings facing across a road. dir denotes the sign of the facing direction along s.
export const lots = [
  ['school', -44, 5.5, 1, 'YELBURNU ORTAOKULU', 'school'],
  ['house9', -15, 5.5, 1, '', 'villa'],
  ['house8', -15, 16.4, -1, '', 'cottage'],
  ['house4', -15, 30.1, 1, '', 'cottage'],
  ['house7', -50.4, 16.4, -1, '', 'villa'],
  ['house10', -38.2, 16.4, -1, '', 'cottage'],
  ['house11', -51, 41.8, 1, '', 'cottage'],
  ['house12', -37.8, 41.8, 1, '', 'villa'],
  ['tailor', -40, 55, -1, 'SELMA TERZİ', 'tailor'],
  ['boots', -51.6, 55, -1, 'ULAŞ KRAMPON', 'boots'],
  ['market', -21.79, 43.9, 1, 'YELBURNU BAKKALI', 'grocer'],
  ['bikes', -21.79, 55, -1, 'İPEK BİSİKLET', 'bikes'],
  ['gym', -75.3, 66.45, 1, 'SPOR SALONU', 'gym'],
  ['club', -95, 66.45, 1, 'YELBURNU BELEDİYESİ', 'club'],
  ['clinic', -45, 84.85, 1, 'YELBURNU HASTANESİ', 'clinic'],
  ['lab', -74.9, 84.85, 1, 'KIYI LABORATUVARI', 'lab'],
  ['wood', -94, 77.04, -1, 'MUSA MARANGOZ', 'wood'],
  ['hut', -19.4, 85.5, 1, 'BALIKÇI KULÜBESİ', 'hut'],
].map(([id, x, s, dir, name, kind]) => ({ id, x, s, dir, name, kind }))
export const eastLane = [
  ['house1', 3.44, 'konak'],
  ['house2', 19.42, 'ev'],
  ['house3', 28.21, 'konak'],
  ['diner', 42.42, 'lokanta', 'HANDE LOKANTASI'],
  ['radio', 56.62, 'kahve', 'RADYO KAHVESİ'],
  ['house5', 66, 'konak'],
  ['house6', 77, 'ev'],
  ['sell', 97.54, 'kahve', 'DENİZ BALIK'],
]
export const seaFront = [
  ['bakery', 45, 'kahve', 'TAŞ FIRIN'],
  ['flats', 55, 'konak', 'Sahil Apartmanı'],
]
export const stops = [
  ...upperStops,
  ...houses.map((h) => [h.id, ...h.point(0, 1.75), h.id]),
  ['farm', -86, 14, 'Feriha’nın Bostanı'],
  ['bus', -69, 10, 'Otobüs Durağı'],
  ['pitch', -85, 49.5, 'İki Taş Sahası'],
  ['beach', -62, 101, 'Kumluk Plajı'],
  ['cave', -129, 90.5, 'Gece Mağarası'],
  ['light', 23, 144, 'Fener Burnu'],
  ['grove', -105, 72, 'Zeytinlik'],
  ['pier', 6.5, 98, 'İskele'],
  ['water', -1.2, 49, 'Çeşme Meydanı'],
  ['home', 0, 0, 'Evimiz'],
]
export const paths = [
  ...streets,
  ...yards,
  // Porticoes and recessed shop doors.
  ...lots.map(({ x, s, dir }) => [
    x - 0.91,
    x + 0.91,
    s + (dir > 0 ? 0.89 : -5.4),
    s + (dir > 0 ? 5.4 : -0.89),
  ]),
]
export const shore = (x) => 110 + 1.8 * Math.sin(0.113 * x) + 0.81 * Math.sin(0.428 * x)
export const isBeach = (x, s) => x >= -111 && x <= -12 && s >= 94 && s < shore(x) - 0.67
export const inside = (x, s, [l, r, a, b], m = 0) => x >= l - m && x <= r + m && s >= a - m && s <= b + m
export const farmBeds = Array.from({ length: 6 }, (_, i) => [-104 + i * 5, -101 + i * 5, 17.3, 27.3])
export const courts = [
  [-86.6, -81.6, 97, 102.65],
  [-40, -35, 98, 103],
  [-30, -25, 97, 102],
]
export const volleyball = { west: -67.35, east: -57.35, s: 99.24 }
export const seats = [-103, -89, -71, -55, -36, -24]
export const palms = [-108, -92, -78, -51, -32, -22]
// Coordinates locate the post. The arrow tip points along the road on both faces.
export const signposts = [
  { x: -25.79, s: 7.33, labels: ['Çınaraltı', 'Pazar'], yaw: Math.PI / 2, arrow: 1 },
  { x: -56.7, s: 6.63, labels: ['Pazar', 'Değirmen'], yaw: Math.PI / 2, arrow: 1 },
  { x: -38.28, s: -28.98, labels: ['Değirmen'], arrow: -1 },
  { x: -0.34, s: 7.36, labels: ['Okul', 'Bostan'], arrow: -1 },
  { x: -9.83, s: 53.14, labels: ['Çarşı', 'Saha'], arrow: -1 },
  { x: -3.23, s: 87.07, labels: ['Plaj', 'Mağara'], arrow: -1 },
  { x: 16.38, s: 90.16, labels: ['Fener'], arrow: 1 },
  { x: -65.44, s: 53.42, labels: ['İki Taş Sahası'], yaw: Math.PI / 2 },
  { x: -73.42, s: 16.43, labels: ['Feriha’nın Bostanı'] },
  { x: -68.28, s: 94.32, labels: ['Kumluk Plajı'] },
  { x: -118.7, s: 86.991, labels: ['Gece Mağarası'], yaw: Math.PI / 2 },
]
export const obstructions = [
  ...signposts.map(({ x, s }) => [x - 0.36, x + 0.36, s - 0.36, s + 0.36]),
  [-105.2, -64.8, 36, 36.63],
  ...[-101.87, -68.13].flatMap((x) => [47.4, 51.6].map((s) => [x - 0.469, x + 0.469, s - 0.457, s + 0.457])),
  ...seats.map((x) => [x - 1.36, x + 1.36, 93.7, 94.84]),
  ...palms.map((x) => [x - 0.56, x + 0.56, 94.73, 95.86]),
  ...farmBeds,
  ...vines.flatMap((row) =>
    row
      .slice(1)
      .map(({ x, s }, i) => [
        Math.min(x, row[i].x) - 0.48,
        Math.max(x, row[i].x) + 0.48,
        row[i].s - 0.43,
        s + 0.43,
      ]),
  ),
  ...courts,
  [20.03, 25.97, 145.71, 152],
  ...[volleyball.west, volleyball.east].map((x) => [
    x - 0.34,
    x + 0.34,
    volleyball.s - 0.34,
    volleyball.s + 0.34,
  ]),
]
export function covered(x, s, margin = 0) {
  return (
    (roadDistance(x, s) <= margin ||
      paths.some((r) => inside(x, s, r, margin)) ||
      isBeach(x, s) ||
      entranceDistance(x, s) <= margin) &&
    (s >= 0 || !upperBlocked(x, s, margin)) &&
    !obstructions.some((r) => inside(x, s, r, -margin))
  )
}
export function location(x, s) {
  if (inside(x, s, vineyard)) return 'Üzüm Bağı'
  if (s < 7.9 && x < -12) {
    if (x < -80 && s < -36) return 'Yel Değirmeni'
    if (x < -75 || (s < -34 && x < -62)) return 'Bağ Yolu'
    if (s < -14 && s > -30 && x < -48) return 'Üretici Pazarı'
    if (s < -13 && s > -31 && x >= -46) return 'Çınaraltı'
    return 'Yukarı Mahalle'
  }
  if (s > 136) return 'Fener Burnu'
  if (x > 15) return 'Mendirek'
  if (x < -115 && s > 82) return 'Gece Mağarası'
  if (x < -11 && s >= 94) return 'Kumluk Plajı'
  if (x < -71 && s < 32) return 'Feriha’nın Bostanı'
  if (x < -65 && s > 34 && s < 64) return 'İki Taş Sahası'
  if (x < -101 && s <= 82 && s > 63) return 'Zeytinlik'
  if (x < -66 && s <= 82 && s > 63) return 'Tesisler'
  if (x < -65 && s < 18) return 'Otobüs Durağı'
  if (x < -12 && s > 81) return 'Kordon'
  if (x < -13 && s > 62) return 'Ustalar Sokağı'
  if (x < -26 && s > 37) return 'Çarşı'
  if (x < -13 && s > 37) return 'Pazar Geçidi'
  if (x < -10 && s < 18) return 'Okul Yolu'
  if (x < -12) return 'Çamlıtepe'
}
export const ease = (a, b, t) => {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
export const pierHeight = (s) => 1.13 + 1.77 * ease(124, 141, s)
