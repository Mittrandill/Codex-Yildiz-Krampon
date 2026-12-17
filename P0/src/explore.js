import { atlas } from './chart.js'
import { district, venues, homes, visit, isOpen } from './town.ts'
import { address, passerby } from './schedule.ts'
import { KeepUps } from './juggle.ts'
import { advanceSquare, canRest, finishRest, playBall, plaza } from './square.ts'
import { HZ, MatchClock } from './match.ts'
import { gait, enter, move, nearby, elapse, use, visible, outside, room, town } from './life.ts'

const $ = (id) => document.getElementById(id)
const keys = [
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowLeft',
  'ArrowDown',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
]
const labels = {
  bench: ['Dinlen · 30 dk', 'Rest · 30 min'],
  door: ['Sokağa çık', 'Go outside'],
  home: ['Eve gir', 'Go home'],
  mirror: ['Aynaya bak', 'Use mirror'],
  table: ['Kahvaltı et · 15 dk', 'Breakfast · 15 min'],
  sink: ['Matarayı doldur', 'Fill bottle'],
  oven: ['Fırında balık · 20 dk', 'Bake fish · 20 min'],
  bed: ['Uyu · 08.00', 'Sleep · 08.00'],
  ball: ['Topa dokun', 'Touch ball'],
  water: ['Su iç', 'Drink water'],
  market: ['Domates al · 20 akçe', 'Tomato · 20 coins'],
  sell: ['Deniz’e kefal sat · 30 akçe', 'Sell mullet · 30 coins'],
  pier: ['Olta al', 'Borrow rod'],
  pitch: ['Takımlara katıl · 17.30', 'Join teams · 17.30'],
  asya: ['Asya ile paslaş', 'Pass with Asya'],
}
export function explore({ scene, tr, day, clock, save, show, mirror, tone, reduced, townKey, witness }) {
  const chart = atlas(tr)
  const steps = new MatchClock()
  const juggleButton = $('juggle'),
    mapButton = $('townMap')
  const playing = () => life?.chain.active || life?.chain.held
  const kickButton = $('streetKick')
  const held = new Set(),
    stick = $('lifeStick'),
    button = $('useProp')
  let c,
    life,
    timer = 0,
    fraction = 0,
    autosave = 0,
    pointer = null,
    sx = 0,
    sz = 0
  const hint = (text, who, seconds = 3.5) => {
    timer = seconds
    $('say').replaceChildren()
    if (who) {
      const face = $('face-' + who).cloneNode()
      face.removeAttribute('id')
      $('say').append(face)
    }
    $('say').append(text)
    $('say').hidden = !text
  }
  const hello = () => (outside(c) ? passerby(c.walk, c.minute + (life.minutePart ?? 0)) : null)
  function refresh() {
    const p = nearby(c)
    $('life').dataset.zone = outside(c) ? 'town' : 'room'
    const busy = !!life.gesture || life.overview || playing()
    button.hidden = !p || busy
    kickButton.hidden = !outside(c) || busy
    juggleButton.hidden = !outside(c) || !!life.gesture || life.overview
    juggleButton.lastElementChild.textContent =
      tr('Sektir', 'Keep up') + (c.juggleBest && !playing() ? tr(' · Rekor ', ' · Best ') + c.juggleBest : '')
    mapButton.hidden = !outside(c) || !!life.gesture || playing()
    mapButton.textContent = life.overview ? tr('Kapat', 'Close') : tr('Harita', 'Map')
    $('you').hidden = !life.overview
    $('life').classList.toggle('overview', life.overview)
    $('life').dataset.mapTitle = 'Yelburnu  ·  ' + clock(c)
    $('life').classList.toggle('playingBall', !!playing())
    if (outside(c)) {
      const b = plaza(c.walk).ball
      kickButton.firstElementChild.textContent = townKey()
      kickButton.lastElementChild.textContent = !b
        ? tr('Topu çıkar', 'Get ball')
        : b.state === 'feet'
          ? tr('Pas ver', 'Pass')
          : tr('Topu takip et', 'Follow ball')
      kickButton.dataset.ball = b?.state ?? 'bag'
    } else $('ballBeacon').hidden = true
    if (p) {
      const venue = venues.find((v) => v.id === p.id)
      const home = homes.find((h) => h.id === p.id)
      button.dataset.target = p.id
      button.lastElementChild.textContent =
        p.id === 'pitch' && c.fixture
          ? tr('Maça devam et', 'Resume match')
          : p.id === 'bench' && c.oranges && c.food < 100
            ? tr('Dinlen ve portakal ye · 30 dk', 'Rest and eat orange · 30 min')
            : venue
              ? isOpen(venue, c.minute)
                ? tr(...venue.label)
                : tr(...venue.name) + tr(' · Kapalı', ' · Closed')
              : home
                ? home.names + tr(' · Kapıyı çal', ' · Knock')
                : tr(...labels[p.id])
    } else {
      delete button.dataset.target
      const person = hello()
      if (person && !busy) {
        button.hidden = false
        button.lastElementChild.textContent = person.name + tr(' · Selam ver', ' · Say hi')
      }
    }
    for (const pin of life.pins) {
      pin.el.hidden = life.overview || !visible(c, pin.id) || (pin.id.startsWith('house') && p !== pin.prop)
      pin.el.classList.toggle('near', !life.overview && p === pin.prop)
    }
    $('lifeClock').textContent = clock(c)
    $('lifeDay').textContent = day(c) + '  ·  ' + c.day + '/7'
    $('needs').replaceChildren()
    for (const [name, n, color] of [
      [tr('Enerji', 'Energy'), c.energy, '#74d2ab'],
      [tr('Tokluk', 'Food'), c.food, '#ffc05b'],
      [tr('Su', 'Water'), c.water, '#7bc3ee'],
    ]) {
      const el = document.createElement('span')
      el.textContent = name + ' ' + n
      el.style.setProperty('--level', n + '%')
      el.style.setProperty('--tint', n < 25 ? '#fb7355' : color)
      $('needs').append(el)
    }
    $('pocket').textContent =
      c.money +
      tr(' akçe', ' coins') +
      '  ·  ' +
      c.tomatoes +
      tr(' domates', ' tomato') +
      '  ·  ' +
      c.fish +
      tr(' kefal', ' fish') +
      (c.oranges ? '  ·  ' + c.oranges + tr(' portakal', ' orange') : '')
    $('directions').textContent = outside(c)
      ? chart.guide(c.walk) ||
        tr(...district(c.walk)) +
          (c.fixture
            ? tr('   ·   Maç beklemede', '   ·   Match on hold')
            : tr('   ·   Maç 17.30', '   ·   Match 17.30'))
      : c.walk.night
        ? tr('Yatak solda   ·   Fırın sağda', 'Bed on left   ·   Oven on right')
        : tr('← Ayna     ↑ Sokak     Mutfak →', '← Mirror     ↑ Street     Kitchen →')
  }
  function start(career) {
    chart.reset()
    c = career
    const intro = c.page === 'window',
      morning = c.page === 'morning',
      report = c.history.at(-1)
    const w = enter(c)
    steps.reset()
    $('keepHud').hidden = true
    scene.life = life = {
      c,
      chain: new KeepUps(),
      focus: 0,
      overview: false,
      you: $('you'),
      step: 0,
      speed: 0,
      progress: 0,
      gesture: null,
      pins: [],
      bench: null,
      kick: 0,
      reply: 0,
      beacon: $('ballBeacon'),
    }
    $('pins').replaceChildren()
    for (const prop of outside(c) ? town : room) {
      if (!prop.id) continue
      const el = document.createElement('i')
      el.dataset.id = prop.id
      $('pins').append(el)
      life.pins.push({ prop, id: prop.id, el })
    }
    $('lifeBack').textContent = tr('‹ Kayıtlar', '‹ Saves')
    $('lifeLang').textContent = tr('EN', 'TR')
    $('journey').classList.add('explore')
    hint('')
    if (intro)
      hint(
        c.profile.name +
          tr(
            '! Topun odanda. Ben sokaktayım, iki pas yapalım mı?',
            '! Your ball is in your room. Meet me outside for a few passes?',
          ),
        'asya',
        6,
      )
    else if (morning) hint(witness(report?.day === c.day - 1 ? report : null), 'asya', 6)
    else if (c.fixture && outside(c))
      hint(
        tr(
          'Kaldığın yerden devam etmek için saha kapısını kullan.',
          'Use the pitch gate to resume your match.',
        ),
      )
    else if (w.night)
      hint(
        report?.day === c.day
          ? 'YEL  ' +
              report.score.join(' – ') +
              '  TAŞ   ·   ' +
              tr('Gözlem ', 'Rating ') +
              report.grade.toFixed(1) +
              (c.invited ? tr('   ·   Denemeye davetlisin!', '   ·   Trial invitation!') : '')
          : tr('Maç bitti. Yarın yine sahadayız.', 'Match over. See you tomorrow.'),
        report?.day === c.day ? 'leyla' : 'asya',
        5,
      )
    fraction = autosave = 0
    refresh()
  }
  function clear() {
    held.clear()
    pointer = null
    sx = sz = 0
    stick.firstElementChild.style.transform = ''
    if (life) life.speed = 0
  }
  function stop() {
    clear()
    scene.life = life = null
    $('journey').classList.remove('explore')
  }
  function interact() {
    if (!life || life.gesture || life.overview || playing()) return
    const p = nearby(c)
    if (!p) {
      const person = hello()
      if (!person) return
      c.walk.yaw = Math.atan2(person.point.x - c.walk.x, person.point.z - c.walk.z)
      hint(person.name + ' · ' + tr(...person.message))
      return
    }
    if (p.id.startsWith('house')) {
      tone(148, 0.06)
      tone(150, 0.06, 0.14)
      return hint(tr(...address(p.id, c.minute)), null, 5)
    }
    const venue = venues.find((v) => v.id === p.id)
    if (venue) {
      hint(tr(...visit(c, venue)), null, 5)
      tone(388, 0.09)
      save()
      refresh()
      return
    }
    if (p.id === 'bench') {
      life.chain.result = 0
      $('keepHud').hidden = true
      if (c.fixture) return hint(tr('Maç beklemedeyken dinlenemezsin.', 'Finish the match before resting.'))
      if (!canRest(c))
        return hint(
          c.minute > 1020
            ? tr('Takımlar kurulmak üzere. Saha sağda.', 'Teams form soon. Head right.')
            : tr('Enerjin dolu.', 'Fully rested.'),
        )
      life.gesture = 'rest'
      life.bench = p
      life.progress = 0
      hint(tr('Deniz molası · Hareket edersen kalkarsın.', 'Sea breeze · Move to get up.'), null, 3)
      refresh()
      return
    }
    const before = { food: c.food, water: c.water, energy: c.energy }
    if (!use(c)) {
      tone(132, 0.1)
      return hint(
        {
          oven:
            c.minute > 1020 && !c.walk.night
              ? tr('Akşam gel.', 'Come back tonight.')
              : tr('1 kefal ve 1 domates lazım.', 'Needs a mullet and a tomato.'),
          market:
            c.minute >= 960
              ? tr('Pazar kapandı.', 'Market closed.')
              : tr('20 akçe lazım.', 'You need 20 coins.'),
          sell:
            c.minute >= 1020
              ? tr('Deniz tezgâhı kapattı.', 'The stall is closed.')
              : tr('İskeleden kefal tutabilirsin.', 'Fish for mullet at the pier.'),
          water: tr('Susamadın.', 'Already hydrated.'),
          pier: tr('İskele kapandı.', 'Pier closed.'),
        }[p.id],
      )
    }
    save()
    if (p.id === 'ball') tone(124, 0.11, 0, 0.08, 51)
    else if (p.id === 'door' || p.id === 'home') {
      tone(370, 0.058, 0, 0.036, 98)
      tone(127, 0.12, 0.13, 0.046, 63)
    } else if (p.id === 'table') {
      tone(1286, 0.17, 0.19, 0.015)
      tone(1856, 0.16, 0.245, 0.01)
    } else if (p.id === 'sink' || p.id === 'water') {
      for (let j = 0; j < 5; j++) tone(340 + 68 * j, 0.083, 0.07 * j, 0.024, 860 + j * 80)
    } else tone(388, 0.09)
    if (p.id === 'mirror') return mirror()
    if (['door', 'home', 'bed', 'asya', 'pitch', 'pier'].includes(p.id)) {
      show()
      if (p.id === 'door' && !c.fixture)
        hint(
          tr(
            'Asya solda. Saha, çeşmenin ilerisinde.',
            'Asya is on the left. Pass the fountain to reach the pitch.',
          ),
        )
      return
    }
    const deltas = ['food', 'water', 'energy'].map((key, i) => [
      c[key] - before[key],
      tr(['tokluk', 'su', 'enerji'], ['food', 'water', 'energy'])[i],
    ])
    hint(
      p.id === 'sell'
        ? tr('Kefali sattın. +30 akçe', 'Sold mullet. +30 coins')
        : p.id === 'market'
          ? tr('Bir domates aldın.', 'Bought a tomato.')
          : p.id === 'ball'
            ? tr('Sofra hazır.', 'Breakfast is ready.')
            : deltas
                .filter(([n]) => n)
                .map(([n, label]) => (n > 0 ? '+' : '') + n + ' ' + label)
                .join('  ·  ') || tr('Doydun.', 'Full.'),
      p.id === 'ball' ? 'selin' : null,
    )
    life.gesture = reduced() ? null : p.id
    life.progress = 0
    refresh()
  }
  function ballEvent(event) {
    switch (event) {
      case 'tap':
        tone(805, 0.093)
        break
      case 'stop':
        tone(90, 0.064)
        break
      case 'back':
        life.reply = 0.27
        tone(143, 0.087)
        break
      case 'pass':
        tone(624, 0.12)
        hint(
          c.passes === 3
            ? tr('Üç pas tamam! Akşam da böyle oynayalım.', 'Three passes! Let’s do that again tonight.')
            : tr('Geri pas', 'Return pass') + '  ' + c.passes + ' / 3',
          'asya',
          2,
        )
        break
      case 'take':
        tone(620, 0.13)
        tone(913, 0.13, 0.113)
        hint(
          tr(
            'Portakal çantanda. Bankta dinlenirken yiyebilirsin.',
            'Orange collected. Eat it while resting on a bench.',
          ),
        )
        break
      case 'orange':
        tone(194, 0.145, 0, 0.07, 48)
        hint(tr('Portakal düştü! Yanına yürü.', 'An orange fell! Walk over to it.'), null, 2.4)
        break
      case 'bump':
        tone(167, 0.079)
        break
    }
    refresh()
    if (['orange', 'take', 'pass'].includes(event)) save()
  }
  function kick() {
    if (!life || !outside(c)) return false
    if (life.gesture || life.overview || playing()) return true
    const result = playBall(c)
    if (result === 'kick') {
      life.chain.result = 0
      $('keepHud').hidden = true
      life.kick = 0.26
      tone(158, 0.098, 0, 0.09, 53)
    } else if (result === 'ready') {
      hint(
        tr('Asya’ya pas ver ya da portakal ağacını nişanla.', 'Pass to Asya or aim at the orange tree.'),
        'asya',
        4,
      )
    } else
      hint(
        plaza(c.walk).ball
          ? tr('Topa yaklaş.', 'Get closer to the ball.')
          : tr('Meydana çık.', 'Go to the square.'),
        null,
        1.6,
      )
    refresh()
    return true
  }
  function toggleMap() {
    if (!life || !outside(c) || playing() || life.gesture) return
    clear()
    life.overview = !life.overview
    life.chain.result = 0
    $('keepHud').hidden = true
    hint('')
    refresh()
    if (life.overview) chart.open(c)
  }
  function keepHud() {
    const j = life.chain
    const display = !!(j.active || j.held || j.result > 0)
    const panel = $('keepHud')
    panel.hidden = !display
    if (!display) return
    const zone = j.window(c)
    const names = { foot: tr('Ayak', 'Foot'), knee: tr('Diz', 'Knee'), head: tr('Kafa', 'Head') }
    const score = tr('Seri ', 'Streak ') + j.score
    $('series').textContent = score
    $('personalBest').textContent = tr('Rekor ', 'Best ') + c.juggleBest
    $('when').textContent =
      j.result > 0
        ? j.record
          ? tr('Yeni rekor!', 'New record!')
          : tr('Top düştü', 'Ball dropped')
        : !j.active
          ? tr('Kaldırmak için bırak', 'Release to lift')
          : j.pending
            ? tr('Hazırlan…', 'Get ready…')
            : j.missed
              ? tr('Biraz bekle', 'Wait a moment')
              : zone
                ? names[zone] +
                  (j.held ? tr(' · Şimdi bırak!', ' · Release now!') : tr(' · Şimdi dokun!', ' · Tap now!'))
                : tr('Topu izle', 'Watch the ball')
    panel.dataset.cue = zone ?? ''
    $('powerTrack').hidden = j.result > 0
    $('powerTrack').firstElementChild.style.width = (j.held ? 100 * j.charge : 0) + '%'
  }
  function juggle(down) {
    if (!life || !outside(c) || life.overview || life.gesture) return
    const j = life.chain
    if (down) {
      if (j.pending || j.held) return
      if (!j.press(c)) return hint(tr('Topa yaklaş.', 'Get closer to the ball.'), null, 1.5)
      hint('')
    } else if (j.held) j.release(c)
    keepHud()
    refresh()
  }
  function juggleStep() {
    const j = life.chain,
      wasBusy = playing()
    const event = j.step(c)
    if (event === 'drop') {
      tone(99, 0.16, 0, 0.067, 51)
      if (j.record) tone(854, 0.27, 0.2)
    } else if (event) {
      tone(event === 'lift' ? 123 : 189 + j.score * 4, 0.1, 0, 0.073, 70)
      if (event === 'record') save()
    }
    if (wasBusy !== playing()) refresh()
    return wasBusy
  }
  function key(code, down) {
    if (!life) return false
    if (code === 'KeyM') {
      if (down) toggleMap()
      return true
    }
    if (life.overview) return keys.includes(code) || code === 'Space'
    if (code === 'Space' && outside(c)) {
      juggle(down)
      return true
    }
    if (code === 'KeyE' || code === 'Space') {
      if (down) interact()
      return true
    }
    if (!keys.includes(code)) return false
    if (down) held.add(code)
    else held.delete(code)
    return true
  }
  function tick(dt, pad) {
    if (!life || life.overview) return
    if (timer > 0 && (timer -= dt) <= 0) $('say').hidden = true
    const goal = playing() || life.chain.result > 0 ? 1 : 0
    life.focus = reduced()
      ? goal
      : life.focus + Math.sign(goal - life.focus) * Math.min(Math.abs(goal - life.focus), dt * 3.8)
    life.kick = Math.max(0, life.kick - dt)
    life.reply = Math.max(0, life.reply - dt)
    if (life.gesture === 'rest') {
      life.speed = 0
      const cancel = keys.slice(0, 8).some((k) => held.has(k)) || Math.hypot(sx, sz, pad.x, pad.z) > 0.1
      life.progress += dt / 3
      if (cancel || life.progress >= 1) {
        const start = c.energy,
          oranges = c.oranges
        if (!cancel && finishRest(c, life.bench)) {
          hint(
            '+' +
              (c.energy - start) +
              tr(' enerji', ' energy') +
              (oranges > c.oranges ? tr(' · Portakalı yedin.', ' · Ate one orange.') : ''),
          )
          save()
        } else hint(tr('Molayı bıraktın.', 'Rest cancelled.'), null, 1.4)
        life.gesture = life.bench = null
        life.progress = 0
        refresh()
      }
      return
    }
    if (life.gesture) {
      life.speed = 0
      life.progress += dt / (life.gesture === 'table' ? 1.12 : 0.7)
      if (life.progress >= 1) {
        life.gesture = null
        refresh()
      }
      return
    }
    const down = (a, b) => +(held.has(a) || held.has(b))
    const dx = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + sx + pad.x
    const dz = down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp') + sz + pad.z
    const len = Math.hypot(dx, dz)
    const speed = (down('ShiftLeft', 'ShiftRight') ? 4.8 : 3) / Math.max(1, len)
    const count = steps.advance(dt)
    let dist = 0
    for (let i = 0; i < count; i++) {
      dist += move(c, (dx * speed) / HZ, (dz * speed) / HZ)
      if (len > 0.05) {
        const delta = Math.atan2(dx, dz) - c.walk.yaw
        c.walk.yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * 0.32
      }
      if (outside(c) && !juggleStep()) advanceSquare(c, ballEvent)
    }
    if (outside(c)) keepHud()
    const stride = Math.floor(life.step / Math.PI + 0.5)
    life.step += dist * gait
    if (Math.floor(life.step / Math.PI + 0.5) !== stride) tone(outside(c) ? 92 : 120, 0.063, 0, 0.016, 48)
    if (count) life.speed = (dist * HZ) / count
    if (outside(c) && (plaza(c.walk).ball?.state ?? 'bag') !== kickButton.dataset.ball) refresh()
    fraction += dt * 2
    const minutes = Math.floor(fraction)
    if (minutes) {
      fraction -= minutes
      if (elapse(c, minutes)) {
        save()
        show()
        return
      }
      if (c.minute === 1020 || c.minute === 1040)
        hint(
          tr(
            'Takımlar 17.30’da kuruluyor. Saha meydanın sağında.',
            'Teams form at 17.30. Head right at the square.',
          ),
        )
    }
    life.minutePart = c.fixture ? 0 : fraction
    if (minutes || nearby(c)?.id !== button.dataset.target) refresh()
    if ((autosave += dt) > 5) {
      save()
      autosave = 0
    }
  }
  function steer(e) {
    if (pointer !== e.pointerId) return
    const r = stick.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      z = e.clientY - r.top - r.height / 2
    const size = Math.max(r.width * 0.31, Math.hypot(x, z))
    sx = x / size
    sz = z / size
    stick.firstElementChild.style.transform =
      'translate(' + sx * r.width * 0.31 + 'px,' + sz * r.height * 0.31 + 'px)'
  }
  stick.onpointerdown = (e) => {
    pointer = e.pointerId
    stick.setPointerCapture(pointer)
    steer(e)
  }
  stick.onpointermove = steer
  stick.onlostpointercapture = clear
  mapButton.onclick = toggleMap
  let jugglePointer = null
  juggleButton.onpointerdown = (e) => {
    if (e.button !== 0 || jugglePointer !== null) return
    jugglePointer = e.pointerId
    juggleButton.setPointerCapture(e.pointerId)
    juggle(true)
  }
  juggleButton.onpointerup = (e) => {
    if (e.pointerId === jugglePointer) juggle(false)
  }
  juggleButton.onlostpointercapture = (e) => {
    if (e.pointerId !== jugglePointer) return
    jugglePointer = null
    if (life?.chain.held) {
      life.chain.held = false
      keepHud()
      refresh()
    }
  }
  kickButton.onclick = kick
  button.onclick = interact
  return {
    start,
    stop,
    tick,
    key,
    kick,
    juggle,
    toggleMap,
    interact,
    blur() {
      if (life) {
        clear()
        life.chain.held = false
        refresh()
        save()
      }
    },
  }
}
