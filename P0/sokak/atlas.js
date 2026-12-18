import { roads, courts as commons } from './roads.js'
import { houses, stalls, mill, tree as plane, vines } from './quarter.js'
import { center, width } from './route.js'
import { coastEdge, cottages } from './bluff.js'
import { streets, lots, eastLane, seaFront, shore, palms, courts, volleyball } from './plan.js'
import { rand } from './art.js'

let cached, compactChart
function chart(compact = false) {
  const paper = document.createElement('canvas')
  paper.width = 1400
  paper.height = 1596
  const c = paper.getContext('2d'),
    r = rand(7)
  c.translate(1037, 1132)
  c.scale(7, -7)
  const dot = (x, s, r, color) => {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, s, r, 0, 2 * Math.PI)
    c.fill()
  }
  const water = c.createLinearGradient(0, 78, 22, 165)
  water.addColorStop(0, '#347f85')
  water.addColorStop(0.45, '#429f9c')
  water.addColorStop(1, '#327589')
  c.fillStyle = water
  c.fillRect(-150, -70, 203, 239)
  const outline = new Path2D()
  outline.moveTo(-152, -69)
  for (let x = -151; x < -10; x++) outline.lineTo(x, shore(x))
  outline.lineTo(-8, 101)
  outline.lineTo(14.9, 101)
  outline.lineTo(14.9, 90)
  for (let s = 89; s >= -69; s--) outline.lineTo(s < -12 ? -8 + Math.sin(s * 0.26) : coastEdge(s) - 0.92, s)
  outline.closePath()
  const cape = new Path2D()
  cape.ellipse(24.4, 149, 10.85, 7.34, 0, 0, Math.PI * 2)
  cape.moveTo(42.14, 149)
  cape.ellipse(34, 149, 8.14, 4.64, 0, 0, Math.PI * 2)
  c.lineJoin = 'round'
  for (const shape of [outline, cape]) {
    for (const [n, col] of [
      [17, '#5cbbb75a'],
      [9, '#61c5b58e'],
      [4, '#84d2bb'],
      [1.42, '#fef1c9'],
    ]) {
      c.lineWidth = n
      c.strokeStyle = col
      c.stroke(shape)
    }
  }
  c.lineWidth = 0.28
  c.strokeStyle = '#fff5cb5e'
  for (let i = 0; i < 360; i++) {
    const x = r(-149, 50),
      s = r(-18, 164)
    c.beginPath()
    c.moveTo(x, s)
    c.quadraticCurveTo(x + 1, s + 0.61, x + 2, s)
    c.quadraticCurveTo(x + 2.8, s + 0.56, x + 4, s)
    c.stroke()
  }
  c.fillStyle = '#f5d793'
  c.fill(outline)
  c.fillStyle = '#a8b77a'
  c.fill(cape)
  c.fillStyle = '#a8be78'
  c.beginPath()
  c.moveTo(-152, -69)
  c.lineTo(-152, 96)
  c.lineTo(-8, 96)
  c.lineTo(10, 95)
  for (let s = 90; s >= -69; s--) c.lineTo(s < -12 ? -9.6 + Math.sin(s * 0.26) : coastEdge(s) - 2.41, s)
  c.closePath()
  c.fill()
  // Ochre contours and terraced vines distinguish the ridge from the coast.
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? '#b5c274' : '#a8bb69'
    c.beginPath()
    c.moveTo(-151, -66)
    c.lineTo(-151, 2 - i * 8)
    c.bezierCurveTo(-99, 3 - i * 9, -62, -13 - i * 7, -11, -24 - i * 7)
    c.lineTo(-11, -66)
    c.fill()
  }
  const tree = (x, s, v) => {
    dot(x - 0.38, s - 0.6, v * 1.12, '#52674565')
    dot(x, s, v, '#517944')
    dot(x - 0.19 * v, s + 0.24 * v, v * 0.84, '#72934d')
    dot(x - 0.3 * v, s + 0.44 * v, v * 0.49, '#94ae57')
  }
  for (let i = 0; i < 560; i++) {
    const x = r(-148, 16),
      s = r(-19, 94)
    if (x > coastEdge(s) - 3.6) continue
    if (i % 3) tree(x, s, r(0.58, 1.84))
    else dot(x, s, r(1.4, 3.4), '#688b3b2e')
  }
  for (let j = 0; j < 45; j++) {
    const x = r(-135, -119),
      s = r(81, 92)
    dot(x, s, r(1.2, 3.1), '#827d5b')
    dot(x, s + 0.5, r(1.07, 2.4), '#afa17b')
  }
  for (let j = 0; j < 70; j++) {
    const s = r(2, 85)
    dot(coastEdge(s) - r(1.36, 2.51), s, r(0.32, 1.25), '#978769')
  }
  for (let i = 0; i < 184; i++) {
    const x = r(-140, -13),
      s = r(-65, -6)
    if (x < -114 || s < -56 || i % 3 === 1) tree(x, s, r(0.82, 1.75))
  }
  c.fillStyle = '#8d9a44'
  for (const row of vines) for (const { x, s } of row) c.fillRect(x - 0.55, s - 0.9, 1.15, 1.88)
  const road = new Path2D()
  for (const [a, b, l, h] of streets) road.rect(a - 0.23, l - 0.23, b - a + 0.46, h - l + 0.46)
  road.moveTo(center(0) + width(0), 0)
  for (let s = 1; s <= 100; s++) road.lineTo(center(s) + width(s), s)
  for (let s = 100; s >= 0; s--) road.lineTo(center(s) - width(s), s)
  road.closePath()
  c.strokeStyle = '#a48658'
  c.lineWidth = 0.58
  c.stroke(road)
  c.fillStyle = '#ffe8b1'
  c.fill(road)
  c.lineCap = 'round'
  for (const edge of [true, false]) {
    for (const { points, dirt } of roads) {
      c.strokeStyle = edge ? '#a48658' : dirt ? '#e5be7a' : '#ffe8b1'
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1],
          b = points[i]
        c.lineWidth = a.w + b.w + (edge ? 1.02 : 0.46)
        c.beginPath()
        c.moveTo(a.x, a.s)
        c.lineTo(b.x, b.s)
        c.stroke()
      }
    }
    for (const { x, s, r, dirt } of commons)
      dot(x, s, r + (edge ? 0.5 : 0.16), edge ? '#a48658' : dirt ? '#e5be7a' : '#ffe8b1')
  }
  c.lineCap = 'butt'
  for (const x of palms) tree(x, 95.42, 1.41)
  for (const [l, h, a, b] of courts) {
    const x = (l + h) / 2,
      s = (a + b) / 2
    dot(x - 0.34, s - 0.41, 2.04, '#aa62336b')
    for (let j = 0; j < 8; j++) {
      c.fillStyle = j % 2 ? '#f7f0c1' : '#cd593a'
      c.beginPath()
      c.moveTo(x, s)
      c.arc(x, s, 1.97, (j * Math.PI) / 4, ((j + 1) * Math.PI) / 4)
      c.fill()
    }
  }
  c.strokeStyle = '#be8450'
  c.lineWidth = 0.32
  c.strokeRect(volleyball.west, volleyball.s - 3.2, volleyball.east - volleyball.west, 6.4)
  c.fillStyle = '#8e6c4c'
  c.fillRect(volleyball.west, volleyball.s, volleyball.east - volleyball.west, 0.56)
  c.strokeStyle = '#fef4bf'
  c.lineWidth = 0.32
  c.setLineDash([1.3, 0.69])
  c.beginPath()
  for (let x = -135; x < -12; x++) c.lineTo(x, shore(x) + 2.28)
  c.stroke()
  c.setLineDash([])
  c.fillStyle = '#b88851'
  c.fillRect(-105, 16, 33, 13)
  for (let i = 0; i < 6; i++) {
    c.fillStyle = '#548a48'
    c.fillRect(-104 + 5 * i, 17, 3, 11)
  }
  c.fillStyle = '#cd9c64'
  c.fillRect(-105, 36, 40, 27)
  c.strokeStyle = '#fff5cf'
  c.lineWidth = 0.54
  c.strokeRect(-102, 39, 34, 21)
  c.strokeRect(-102, 46, 5.7, 7)
  c.strokeRect(-73.7, 46, 5.7, 7)
  c.lineWidth = 0.36
  c.beginPath()
  c.moveTo(-85, 39)
  c.lineTo(-85, 60)
  c.stroke()
  c.beginPath()
  c.arc(-85, 49.5, 4, 0, 7)
  c.stroke()
  const roof = (x, s, w, d, residential = false) => {
    c.fillStyle = '#624c387a'
    c.fillRect(x - w / 2 - 0.42, s - d / 2 - 0.84, w + 0.76, d + 0.66)
    c.fillStyle = residential ? '#c0643e' : '#9f492c'
    c.fillRect(x - w / 2, s - d / 2, w, d)
    c.fillStyle = residential ? '#f0a669' : '#dc734a'
    c.fillRect(x - w / 2, s, w, d / 2)
  }
  for (const h of houses) {
    c.save()
    c.translate(h.x, h.s)
    c.rotate(h.yaw)
    c.fillStyle = '#ffe8b1'
    c.fillRect(-1, -6, 2, 6)
    roof(0, 2.65, 7.41, 5.3, true)
    c.restore()
  }
  for (const h of stalls) {
    c.save()
    c.translate(h.x, h.s)
    c.rotate(h.yaw)
    c.fillStyle = h.cloth
    c.fillRect(-1.92, -1.26, 3.84, 2.52)
    c.fillStyle = '#fff0c1'
    for (let j = 0; j < 4; j++) c.fillRect(-1.62 + j, -1.26, 0.33, 2.52)
    c.restore()
  }
  tree(plane.x, plane.s, 2.68)
  dot(mill.x, mill.s, 3.56, '#854629')
  dot(mill.x, mill.s, 2.96, '#ba5828')
  c.save()
  c.translate(mill.x, mill.s)
  c.fillStyle = '#fff1d1'
  for (let j = 0; j < 6; j++) {
    c.rotate(Math.PI / 3)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(0, 5.34)
    c.lineTo(1.33, 5.34)
    c.fill()
  }
  c.restore()
  for (const { x, s } of cottages) roof(x - 2.65, s, 5.3, 7.17, true)
  for (const { x, s, dir, kind, id } of lots)
    roof(
      x,
      s - 2.6 * dir,
      ['clinic', 'gym', 'school', 'lab', 'club'].includes(kind) ? 14 : 7.5,
      5.3,
      id.startsWith('house'),
    )
  for (const [id, s] of eastLane) roof(center(s) - width(s) - 3.7, s, 5, 7.2, id.startsWith('house'))
  roof(-2.57, -7, 7.5, 5)
  for (const [id, s] of seaFront) roof(center(s) + width(s) + 3.7, s, 5, 7, id === 'flats')
  dot(-3.73, 49, 3.32, '#ca8b4f')
  dot(-3.73, 49, 2.39, '#2d8c98')
  dot(-3.73, 49, 1.12, '#fff0bd')
  dot(23, 149, 3.69, '#eddfaa')
  dot(23, 149, 2.7, '#a74327')
  dot(23, 149, 1.74, '#fff1d0')
  dot(23, 149, 0.86, '#1a5252')
  const titles = [
    ['Yel Değirmeni', -89, -59],
    ['Çınaraltı', -32, -19],
    ['Üretici Pazarı', -60, -22],
    ['Üzüm Bağı', -93, -8],
    ['Yukarı Mahalle', -43, -40],
    ['Fener', 23, 157.9],
    ['Kumluk Plajı', -62, 114],
    ['İskele', 4, 108],
    ['Mendirek', 36, 120],
    ['Gece Mağarası', -126, 98],
    ['Marangoz', -98, 79],
    ['Laboratuvar', -74, compact ? 85 : 81],
    ['Hastane', -45, 83],
    ['Kulübe', -19, 82],
    ['Balıkçı', -9, 102],
    ['Zeytinlik', -122, 69],
    ['Tesisler', -98, 65],
    ['Spor salonu', -74, compact ? 69 : 64],
    ['İki Taş Sahası', -85, 42],
    ['Kramponcu', -54, 59],
    ['Terzi', -38, compact ? 53 : 55],
    ['Bisikletçi', -20, 58],
    ['Çarşı', -44, compact ? 46 : 49.5],
    ['Bakkal', -22, 42],
    ['Meydan', 2, 54],
    ['Fırın', 13, 44],
    ['Lokanta', -9, 36],
    ['Radyo Kahvesi', -4, 65],
    ['Bostan', -91, 13],
    ['Kordon', -95, 90],
    ['Durak', -68, 5],
    ['Okul', -44, 2],
    ['Çamlıtepe', -43, 29],
    ['Ustalar', -45, 72],
    ['Evimiz', -2, -7],
  ]
  for (const [a, b] of [
    [-31, 122],
    [-83, 143],
    [3, 123],
  ]) {
    c.fillStyle = '#f9edc8'
    c.beginPath()
    c.moveTo(a, b)
    c.lineTo(a, b + 5)
    c.lineTo(a - 3.7, b)
    c.fill()
    c.fillStyle = '#e2965c'
    c.beginPath()
    c.moveTo(a + 0.42, b)
    c.lineTo(a + 0.42, b + 3.8)
    c.lineTo(a + 2.54, b)
    c.fill()
    c.fillStyle = '#2e6a70'
    c.fillRect(a - 3.32, b - 1.24, 6.3, 0.74)
  }
  c.fillStyle = '#3c5953'
  c.beginPath()
  c.arc(-130, 90, 4, 0, 7)
  c.fill()
  c.scale(1, -1)
  c.fillStyle = '#fff2cd'
  c.textAlign = 'center'
  c.font = 'italic bold 6px Georgia'
  c.fillText('Yelburnu Koyu', -51, -132)
  c.save()
  c.translate(-127, -137)
  c.strokeStyle = '#ffdba3'
  c.lineWidth = 0.43
  c.beginPath()
  c.arc(0, 0, 6.23, 0, Math.PI * 2)
  c.stroke()
  for (let j = 0; j < 4; j++) {
    for (const d of [-1, 1]) {
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(2.03 * d, -1.58)
      c.lineTo(0, j === 0 ? -10 : -8)
      c.fillStyle = d > 0 ? '#f3ae67' : '#fff0bc'
      c.fill()
    }
    c.rotate(Math.PI / 2)
  }
  c.restore()
  c.font = 'bold 4.1px Georgia'
  c.fillText('K', -127, -149)
  c.font = compact ? '900 5.03px Nunito, sans-serif' : '900 3.64px Nunito, sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.lineJoin = 'round'
  c.strokeStyle = '#fff1cb'
  c.lineWidth = compact ? 1.26 : 0.91
  c.fillStyle = '#183a3b'
  for (const [label, x, s] of titles) {
    c.strokeText(label, x, -s)
    c.fillText(label, x, -s)
  }
  return paper
}
function dotMarker(c, large) {
  c.beginPath()
  c.arc(0, 0, large ? 27 : 24, 0, Math.PI * 2)
  c.fillStyle = '#163c37ba'
  c.strokeStyle = '#fff0c9'
  c.lineWidth = 3
  c.fill()
  c.stroke()
}
export function drawAtlas(canvas, x, s, yaw, large = false) {
  cached ??= chart()
  const c = canvas.getContext('2d')
  c.save()
  c.clearRect(0, 0, canvas.width, canvas.height)
  const px = 1037 + x * 7,
    py = 1132 - s * 7
  if (large) {
    const small = canvas.clientWidth < 535
    if (small) compactChart ??= chart(true)
    c.drawImage(small ? compactChart : cached, 0, 0)
    c.translate(px, py)
    if (small) c.scale(1.49, 1.49)
  } else {
    c.translate(150, 150)
    c.beginPath()
    c.arc(0, 0, 139, 0, Math.PI * 2)
    c.clip()
    c.fillStyle = '#459d9f'
    c.fillRect(-150, -150, 300, 300)
    c.drawImage(cached, -px * 0.55, -py * 0.55, cached.width * 0.55, cached.height * 0.55)
    c.strokeStyle = '#fff0cd'
    c.lineWidth = 5
    c.stroke()
  }
  dotMarker(c, large)
  c.rotate(yaw)
  c.beginPath()
  c.moveTo(0, -20)
  c.lineTo(14, 14)
  c.lineTo(0, 9)
  c.lineTo(-14, 14)
  c.closePath()
  c.fillStyle = '#cc3722'
  c.strokeStyle = '#fff8df'
  c.lineWidth = 4
  c.fill()
  c.stroke()
  c.restore()
}
