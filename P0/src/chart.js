import { brush } from './surfaces.js'
import { district, homes, venues, hours, roads, crops, groves, houses, oldStreet } from './town.ts'
import { directions, stops } from './routes.ts'
import { address, citizens } from './schedule.ts'

const $ = (id) => document.getElementById(id)
const worldWidth = 96,
  worldHeight = 58
const props = new Map(stops.map((o) => [o.prop.id, o]))
const homeIds = new Set(homes.map((h) => h.id))

// All dimensions below are in world metres. Paint roofs and signs into
// the paper chart, keeping their hit regions separate from the 3D view.
function paint(canvas, walk, choice, route, tr) {
  const width = canvas.clientWidth,
    height = canvas.clientHeight
  const scale = Math.min(width / worldWidth, height / worldHeight)
  const ratio = Math.min(3, window.devicePixelRatio || 1)
  canvas.width = width * ratio
  canvas.height = height * ratio
  const c = canvas.getContext('2d')
  c.scale(ratio, ratio)
  const ox = width / 2,
    oz = height / 2 + 18 * scale
  c.translate(ox, oz)
  c.scale(scale, scale)
  const { rnd, range, pick } = brush(643)
  const sea = c.createLinearGradient(0, 4.5, 0, 13)
  sea.addColorStop(0, '#6bc3ac')
  sea.addColorStop(0.5, '#298e91')
  sea.addColorStop(1, '#206874')
  function rect(x, z, w, d, color, r = 0) {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x, z, w, d, r)
    c.fill()
  }
  function dot(x, z, r, color) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, z, r, 0, Math.PI * 2)
    c.fill()
  }
  function line(p, w, color) {
    c.lineCap = c.lineJoin = 'round'
    c.strokeStyle = color
    c.lineWidth = w
    c.beginPath()
    for (const [x, z] of p) c.lineTo(x, z)
    c.stroke()
  }
  rect(-48, -47, 96, 58, sea)
  for (let i = 0; i < 400; i++)
    rect(range(-48, 48), range(4.5, 11), range(0.27, 1.7), 0.081, '#e8fff35c', 0.04)
  rect(-48, -47, 96, 51.95, '#f7e4a1')
  rect(-48, -47, 96, 51.53, '#aab867')
  for (let i = 0; i < 1500; i++)
    dot(range(-48, 48), range(-47, 3), range(0.23, 1.73), pick(['#788e4933', '#d7cd7944', '#68895322']))
  rect(-15, -5, 30, 9.6, '#ebce90')
  for (let i = 0; i < 115; i++) dot(range(19, 34), range(-2.96, 4.4), range(0.42, 1.55), '#f9d78c')
  for (const [w, color] of [
    [3.48, '#a4875380'],
    [3.05, '#edcd8a'],
    [2.42, '#f5dd9b'],
  ])
    for (const p of roads) line(p, w, color)
  for (const h of houses)
    line(
      [
        [h.x, h.z],
        [h.x, h.z + 3.5],
      ],
      1.56,
      '#f5dd9b',
    )
  const tree = (x, z, r) => {
    dot(x + 0.16, z + 0.39, r, '#36583f8a')
    dot(x, z, r, '#41693c')
    dot(x - 0.08, z - 0.19, r * 0.84, pick(['#548945', '#72943c', '#658834']))
    dot(x - 0.32, z - 0.42, 0.46 * r, '#a4b84c')
  }
  for (let n = 0; n < 350; n++) {
    const edge = n % 2
    tree(
      edge ? range(-48, 48) : (n % 4 === 0 ? -1 : 1) * range(45, 48),
      edge ? range(-47, -45.2) : range(-47, 4),
      range(0.63, 1.78),
    )
  }
  for (const [x, z] of groves) tree(x, z, 1.17)
  for (const bed of crops) {
    rect(bed.x - 1.32, -42, 2.64, 6.38, '#9b6237', 0.22)
    for (let n = 0; n < 6; n++)
      for (const d of [-1, 1]) {
        dot(bed.x + 0.52 * d, -41.4 + n, 0.51, '#5e8539')
        dot(bed.x + 0.56 * d, -41.4 + n, 0.216, '#e96a38')
      }
  }
  for (const h of [...houses, ...oldStreet]) {
    const { x, z, w, d } = h,
      u = x - w / 2
    rect(u + 0.34, z - d + 0.58, w + 0.47, d + 0.5, '#81573380', 0.41)
    rect(u, z - d, w, d + 0.46, '#fff2c8', 0.21)
    rect(u - 0.17, z - d - 0.1, w + 0.34, d, '#a44532', 0.18)
    rect(u - 0.17, z - d - 0.16, w + 0.34, d * 0.52, '#ed8850', 0.16)
    for (let j = u; j < u + w; j += 0.43) rect(j, z - d, 0.083, d - 0.34, '#ffbd794d')
    rect(u - 0.22, z - d * 0.5 - 0.19, w + 0.44, 0.32, '#fca363', 0.14)
    rect(x - 0.54, z - 0.15, 1.08, 0.6, '#6e4431')
    if (homeIds.has(h.id)) {
      dot(x, z - d / 2, 0.91, '#fdf1bd')
      rect(x - 0.4, z - d / 2 - 0.15, 0.8, 0.615, '#305450')
      line(
        [
          [x - 0.49, z - d / 2 - 0.1],
          [x, z - d / 2 - 0.55],
          [x + 0.49, z - d / 2 - 0.1],
        ],
        0.2,
        '#305450',
      )
    }
  }
  rect(3.56, -17.5, 8.91, 13.2, '#619453', 0.14)
  c.strokeStyle = '#f7f0af'
  c.lineWidth = 0.119
  c.strokeRect(4, -16.95, 7.98, 11.81)
  c.beginPath()
  c.arc(8, -11, 1.62, 0, 7)
  c.stroke()
  line(
    [
      [4, -11],
      [12, -11],
    ],
    0.11,
    '#ffefb6',
  )
  for (const z of [-16.94, -6.9]) c.strokeRect(6.1, z, 3.8, 1.75)
  rect(-4.2, 4.48, 2.42, 4.05, '#804938', 0.24)
  for (let j = 0; j < 8; j++) rect(-4.13, 4.56 + j * 0.48, 2.24, 0.375, '#d68e4c')
  rect(-38.6, 2.05, 5.19, 1.85, '#366662', 0.25)
  rect(-8.6, -3.91, 3.24, 1.85, '#b73c30')
  for (let i = 0; i < 4; i++) rect(-8.5 + i * 0.86, -3.91, 0.38, 1.85, '#fff2c1')
  for (const [x, z] of [
    [-8.85, 2.32],
    [7.9, 2.26],
    [4.94, -3.21],
  ])
    tree(x, z, 1.24)
  for (const [r, color] of [
    [1.38, '#87523a'],
    [1.18, '#ffe399'],
    [0.94, '#349d96'],
    [0.47, '#fff8cb'],
  ])
    dot(2.8, 0.2, r, color)
  for (const [x, z] of [
    [-27, 7.6],
    [-32, 8.6],
    [41, 8],
    [-7.3, 7.3],
    [1.79, 8.79],
  ]) {
    rect(x - 2, z - 0.61, 4, 1.37, '#174c55', 0.67)
    rect(x - 1.96, z - 0.79, 3.82, 1.25, '#f6ce86', 0.56)
    rect(x - 1.04, z - 0.85, 1.36, 0.88, '#ad523a', 0.18)
  }
  for (let i = 0; i < 4; i++) dot(39, 1.4, 1.85 - 0.41 * i, i % 2 ? '#c74f38' : '#fff3bf')
  for (const x of [20, 32]) dot(x, 2.9, 0.96, '#d4552e')
  rect(25.9, -0.8, 0.28, 4.86, '#885735')
  c.strokeStyle = '#fff7d0'
  c.lineWidth = 0.12
  c.strokeRect(21.2, -1, 9.6, 5)
  if (route?.path.length > 1) {
    const points = route.path.map((p) => [p.x, p.z])
    line(points, 0.74, '#fff9d7')
    c.setLineDash([0.6, 0.59])
    line(points, 0.41, '#a72724')
    c.setLineDash([])
  }
  const hits = []
  const compact = scale < 7.5
  const menus = [
    'farm',
    'school',
    'club',
    'clinic',
    'boots',
    'bikes',
    'tailor',
    'radio',
    'wood',
    'lab',
    'gym',
    'diner',
    'bus',
    'light',
    'pier',
    'pitch',
    'home',
    'beach',
    'market',
  ]
  const nudges = {
    market: [-2.45, -1.64],
    home: [0, -3.41],
    pitch: [0, -4.5],
    bus: [0, 0.9],
    pier: [0, 0.43],
    beach: [3, -1.5],
    light: [2.25, -3.36],
    farm: [0, -2.9],
  }
  const focus = choice?.prop.id
  function tag(id, selected) {
    const { prop, name } = props.get(id)
    const [dx, dz] = nudges[id] ?? [0, -2.6]
    const x = prop.x + dx,
      z = prop.z + dz
    const size = selected ? Math.max(1.45, 12 / scale) : compact ? 2.02 : Math.max(1.23, 11.7 / scale)
    c.font = '900 ' + size + 'px "Nunito Sans",sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const text = tr(...name),
      d = size * 1.66,
      w = Math.min(selected ? 32 : compact ? 18 : 12, c.measureText(text).width + size * 1.2)
    const u = Math.min(47 - w / 2, Math.max(-47 + w / 2, x))
    rect(u - w / 2, z - d / 2 + 0.17, w, d, '#49291387', d * 0.32)
    rect(u - w / 2, z - d / 2, w, d, selected ? '#ffd16b' : '#203e39f2', d * 0.32)
    c.fillStyle = selected ? '#432713' : '#fff5cf'
    c.fillText(text, u, z + 0.094, w - size * 0.83)
    hits.push({ x: u, z, w, d, id })
  }
  for (const id of menus) {
    if (
      compact &&
      !['farm', 'school', 'club', 'clinic', 'radio', 'pitch', 'bus', 'pier', 'beach', 'home'].includes(id)
    )
      continue
    if (id !== focus) tag(id, false)
  }
  if (choice) {
    const { x, z } = choice.prop
    dot(x, z, 0.77, '#a32e25')
    dot(x, z, 0.43, '#fff4bd')
    tag(focus, true)
  }
  const you = $('you')
  you.style.left = ox + walk.x * scale + 'px'
  you.style.top = oz + walk.z * scale + 'px'
  return (x, y) => {
    x = (x - ox) / scale
    y = (y - oz) / scale
    const button = hits
      .slice()
      .reverse()
      .find((h) => Math.abs(h.x - x) < h.w / 2 && Math.abs(h.z - y) < h.d / 2 + 0.28)
    if (button) return button.id
    const house = [...houses, ...oldStreet].find(
      (h) => Math.abs(h.x - x) < h.w / 2 && y >= h.z - h.d && y < h.z,
    )
    if (house) return house.id
    const nearby = stops
      .map(({ prop: p }) => [p.id, Math.hypot(p.x - x, p.z - y)])
      .sort((a, b) => a[1] - b[1])[0]
    return nearby[1] < 3.15 ? nearby[0] : null
  }
}

export function atlas(tr) {
  const canvas = $('townPlan'),
    select = $('destination')
  let c, choice, route, hit
  function draw() {
    if (!c || !$('life').classList.contains('overview')) return
    const walk = c.walk,
      trip = route?.(walk)
    hit = paint(canvas, walk, choice, trip, tr)
    const districtName = tr(...district(walk))
    $('chartTitle').textContent = 'Yelburnu   ·   ' + hours(c.minute)
    let info = districtName + tr('   ·   Haritadan bir yer seç', '   ·   Choose a place')
    if (choice) {
      const id = choice.prop.id
      const mins = Math.ceil((trip.metres * 2) / 3)
      const venue = venues.find((v) => v.id === id)
      const staff = citizens.filter((p) => p.id === id)
      info =
        (staff.length ? staff.map((p) => p.name).join(' & ') + '   ·   ' : '') +
        (venue && venue.from ? hours(venue.from) + ' – ' + hours(venue.to) + '   ·   ' : '') +
        (mins === 0
          ? tr('Buradasın', 'You are here')
          : Number.isFinite(mins)
            ? Math.ceil(trip.metres) +
              ' m' +
              (c.fixture ? '' : tr('   ·   Varış ', '   ·   ETA ') + hours(c.minute + mins))
            : tr('Yol kapalı', 'No route'))
    }
    $('chartNote').textContent = info
    $('clearRoute').hidden = !choice
    const links = $('connections')
    links.replaceChildren()
    const id = choice?.prop.id
    $('where').textContent = homeIds.has(id)
      ? tr(...address(id, c.minute))
      : choice
        ? tr(...choice.name)
        : tr('Kasaba rehberi', 'Town guide')
    function link(id, label) {
      const button = document.createElement('button')
      button.textContent = label
      button.dataset.stop = id
      button.onclick = () => choose(id)
      links.append(button)
    }
    if (!choice) {
      link('house12', tr('Gaye ve Nadir’in evi', 'Gaye & Nadir’s home'))
      link('diner', tr('Lokanta', 'Kitchen'))
      link('farm', tr('Bostan', 'Garden'))
    } else if (homeIds.has(id)) {
      for (const w of citizens.filter((w) => w.home.id === id))
        link(w.id, w.name + ' → ' + tr(...w.desk.name))
    } else {
      const seen = new Set()
      for (const w of citizens.filter((w) => w.id === id)) {
        if (!seen.has(w.home.id)) link(w.home.id, '⌂  ' + w.home.names)
        seen.add(w.home.id)
      }
      if (!seen.size) link('home', tr('Evim', 'My home'))
    }
  }
  function choose(id) {
    choice = props.get(id)
    route = choice ? directions(choice.prop) : null
    select.value = id || ''
    draw()
  }
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect()
    const id = hit?.(e.clientX - rect.left, e.clientY - rect.top)
    if (id) choose(id)
  })
  select.onchange = () => {
    choose(select.value)
    select.blur()
  }
  window.addEventListener('resize', draw)
  return {
    open(career) {
      c = career
      const placeholder = tr('Hedef seç', 'Destination')
      select.setAttribute('aria-label', placeholder)
      select.replaceChildren(new Option(placeholder, ''))
      for (const { prop, name } of stops) select.add(new Option(tr(...name), prop.id))
      select.value = choice?.prop.id ?? ''
      $('clearRoute').textContent = tr('Rotayı kaldır', 'Clear route')
      $('clearRoute').onclick = () => choose('')
      draw()
    },
    reset() {
      c = null
      route = choice = null
    },
    guide(w) {
      if (!route) return ''
      const { path, metres } = route(w)
      if (!Number.isFinite(metres)) return ''
      const p = path.find((p) => Math.hypot(p.x - w.x, p.z - w.z) > 0.36) ?? path.at(-1)
      const a = Math.round((Math.atan2(p.z - w.z, p.x - w.x) * 4) / Math.PI)
      const label = tr(...choice.name)
      if (metres < 0.96) {
        route = choice = null
        return '✓   ' + label
      }
      return '→↘↓↙←↖↑↗'[(8 + a) % 8] + '   ' + label + '   ·   ' + Math.ceil(metres) + ' m'
    },
  }
}
