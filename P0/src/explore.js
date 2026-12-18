import { askSelma, selmaLine, shirts, tryOn, wear } from './tailor.ts'
import { shirtPrint } from './career.ts'
import { hasNote, hasParcel, handeLine, servedToday } from './diner.ts'
import { atlas } from './chart.js'
import { district, venues, homes, visit, isOpen } from './town.ts'
import { address, doorstep, knock, passerby } from './schedule.ts'
import { KeepUps } from './juggle.ts'
import { advanceSquare, canRest, finishRest, playBall, plaza } from './square.ts'
import { HZ, MatchClock } from './match.ts'
import { gait, enter, move, nearby, elapse, use, visible, outside, propsFor, isShop } from './life.ts'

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
  exitTailor: ['Sokağa çık', 'Go outside'],
  selma: ['Selma ile konuş', 'Talk to Selma'],
  exitDiner: ['Sokağa çık', 'Go outside'],
  hande: ['Hande ile konuş', 'Talk to Hande'],
  soup: ['Otur ve çorba iç · 15 akçe', 'Sit down for soup · 15 coins'],
  pack: ['Sandviç hazırla', 'Make a sandwich'],
  recipe: ['Tarif defterini aç', 'Open recipe book'],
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
  function labelFor(p) {
    if (c.page === 'tailor') {
      if (p.id === 'selma' && c.restoration === 'found')
        return tr('Formayı Selma’ya ver', 'Give Selma the shirt')
      if (p.id === 'heritage' && c.restoration !== 'stitched')
        return tr('Eski çizime bak', 'Study the sketch')
      if (shirts[p.id]) return tr(...shirts[p.id]) + tr(' · Dene', ' · Try on')
    }
    if (p.id === 'asya' && hasParcel(c)) return tr('Sandviçi Asya’yla paylaş', 'Share with Asya')
    if (p.id === 'recipe' && hasNote(c)) return tr('Asya’nın notunu oku', 'Read Asya’s note')
    if (p.id === 'pack' && (hasParcel(c) || servedToday(c))) return tr('Yol sandviçi', 'Travel sandwich')
    return tr(...labels[p.id])
  }
  function refresh() {
    const p = nearby(c)
    $('life').dataset.zone = outside(c) ? 'town' : isShop(c.page) ? c.page : 'room'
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
                : labelFor(p)
    } else {
      delete button.dataset.target
      const person = hello()
      if (person && !busy) {
        button.hidden = false
        button.lastElementChild.textContent = person.name + tr(' · Selam ver', ' · Say hi')
      }
    }
    for (const pin of life.pins) {
      pin.el.hidden =
        (busy && (isShop(c.page) || life.gesture === 'share')) ||
        life.overview ||
        !visible(c, pin.id) ||
        (pin.id.startsWith('house') && (p !== pin.prop || pin.id === life.answer?.person.home.id))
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
      (c.oranges ? '  ·  ' + c.oranges + tr(' portakal', ' orange') : '') +
      (hasParcel(c) ? tr('  ·  Sandviç', '  ·  Sandwich') : '') +
      (c.restoration === 'found' ? tr('  ·  Eski forma', '  ·  Old shirt') : '')
    $('directions').textContent = outside(c)
      ? chart.guide(c.walk) ||
        tr(...district(c.walk)) +
          (c.fixture
            ? tr('   ·   Maç beklemede', '   ·   Match on hold')
            : tr('   ·   Maç 17.30', '   ·   Match 17.30'))
      : c.page === 'tailor'
        ? tr('↖ Selma   ↓ Çıkış   Mahalle ↗', '↖ Selma   ↓ Exit   Classic ↗')
        : c.page === 'diner'
          ? tr('↑ Hande    ↓ Çıkış    Tarif defteri ↗', '↑ Hande    ↓ Exit    Recipe book ↗')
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
    for (const prop of propsFor(c)) {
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
    if (c.page === 'tailor')
      hint(
        c.restoration
          ? tr(...selmaLine(c))
          : tr(
              'Selma · Bu mavi tam sabah vapuru. Askıdan alıp denesene!',
              'Selma · That blue reminds me of the morning ferry. Try a shirt from the rack!',
            ),
        null,
        4,
      )
    else if (c.page === 'diner')
      hint(
        hasNote(c)
          ? tr(
              'Hande · Asya sağdaki deftere bir şey yazmış.',
              'Hande · Asya wrote something in the book on the right.',
            )
          : tr(
              'Hande · Hoş geldin! Masaya geç, çorbanı getireyim.',
              'Hande · Welcome! Take a seat for soup.',
            ),
        null,
        3,
      )
    else if (intro)
      hint(
        c.profile.name +
          tr(
            '! Topun odanda. Ben sokaktayım, iki pas yapalım mı?',
            '! Your ball is in your room. Meet me outside for a few passes?',
          ),
        'asya',
        6,
      )
    else if (morning && c.lunch?.firstShare === c.day - 1)
      hint(
        tr(
          'Dün paylaştığımız sandviç var ya… Hande’nin defterine sana bir not bıraktım.',
          'Remember our sandwich? I left you a note in Hande’s book.',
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
    $('fitting').hidden = true
    $('recipeBook').hidden = true
    clear()
    scene.life = life = null
    $('journey').classList.remove('explore')
  }
  function toggleRecipe() {
    clear()
    life.reading = !life.reading
    $('recipeBook').hidden = !life.reading
    if (!life.reading) {
      button.focus({ preventScroll: true })
      return
    }
    hint('')
    $('recipeTitle').textContent = tr('Yol sandviçi', 'Travel sandwich')
    $('recipeSource').textContent = tr('Hande’nin defteri', 'Hande’s notebook')
    $('recipeFish').textContent = tr('1 kefal · İskele', '1 mullet · Pier')
    $('recipeTomato').textContent = tr('1 domates · Bostan', '1 tomato · Garden')
    $('recipeMethod').textContent = tr(
      'Kefali közle. Domatesin suyunu süzdür, ekmeğin içi yolda ıslanmasın. İkiye bölüp kâğıda sar.',
      'Grill the mullet. Drain the tomato so the bread stays dry. Cut in two and wrap in paper.',
    )
    $('recipeNote').textContent = hasNote(c)
      ? tr(
          '“Sahaya kadar tek kırıntı düşmedi. Bir dahaki sefere limonu ben getiririm!”  — Asya',
          '“Not a crumb fell on the way to the pitch. I’ll bring the lemon next time!”  — Asya',
        )
      : hasParcel(c)
        ? tr('Asya meydanda. Yarısını ona götür.', 'Asya is in the square. Take her half.')
        : servedToday(c)
          ? tr('İki kişiye yetecek kadar. Yarın yine görüşürüz.', 'Enough for two. See you tomorrow.')
          : tr(
              'Malzemeleri getir, tezgâhın sağında birlikte saralım.  — Hande',
              'Bring both ingredients to the cutting board.  — Hande',
            )
    $('closeRecipe').textContent = tr('Defteri kapat', 'Close book')
    $('closeRecipe').focus({ preventScroll: true })
  }
  function openFitting(pattern) {
    clear()
    hint('')
    const profile = tryOn(c, pattern)
    life.fitting = { profile, angle: 0.08 }
    const name = tr(...shirts[pattern])
    $('designName').textContent = name
    $('printName').textContent = shirtPrint(profile.shirt) + '  ·  ' + profile.number
    $('wearShirt').textContent = tr('Maçta giy', 'Wear in match')
    $('leaveFitting').textContent = tr('Vazgeç', 'Cancel')
    $('turnShirt').textContent = tr('Döndür', 'Turn')
    $('fitting').hidden = false
    $('turnShirt').focus({ preventScroll: true })
  }
  function closeFitting(confirm) {
    if (!life?.fitting) return
    const { pattern } = life.fitting.profile
    if (confirm && wear(c, pattern)) {
      save()
      tone(746, 0.13)
      hint(tr(...shirts[pattern]) + tr(' · Maç forman hazır.', ' · Your match shirt is ready.'))
    }
    $('fitting').hidden = true
    life.fitting = null
    clear()
    refresh()
    button.focus({ preventScroll: true })
  }
  function turn(direction = 1) {
    if (life?.fitting) life.fitting.angle += direction * Math.PI
  }
  $('turnShirt').onclick = () => turn()
  $('leaveFitting').onclick = () => closeFitting(false)
  $('wearShirt').onclick = () => closeFitting(true)
  const fitting = $('fitting')
  fitting.onpointerdown = (e) => {
    if (!e.target.closest('button') && life?.fitting && e.isPrimary) {
      life.fitting.lastX = e.clientX
      fitting.setPointerCapture(e.pointerId)
    }
  }
  fitting.onpointermove = (e) => {
    if (life?.fitting && fitting.hasPointerCapture(e.pointerId)) {
      life.fitting.angle += (e.clientX - life.fitting.lastX) * 0.017
      life.fitting.lastX = e.clientX
    }
  }
  function interact() {
    if (life?.fitting) return closeFitting(true)
    if (life?.reading) return toggleRecipe()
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
      const minute = c.minute + (life.minutePart ?? 0)
      const message = tr(...address(p.id, minute))
      const answer = knock(p.id, minute, c.walk)
      if (answer && life.answer?.person !== answer.person) {
        life.answer = answer
        refresh()
      }
      if (answer?.person.id === 'tailor') {
        const clue = askSelma(c)
        save()
        return hint(message + '  ·  ' + tr(...clue), null, 8)
      }
      return hint(message, null, 5)
    }
    const venue = venues.find((v) => v.id === p.id)
    if (venue && (!isShop(p.id) || !isOpen(venue, c.minute))) {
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
    if (c.page === 'tailor' && p.id === 'heritage' && c.restoration !== 'stitched') {
      hint(tr(...askSelma(c)), null, 6)
      save()
      return
    }
    const sew = p.id === 'selma' && c.restoration === 'found'
    const sharing = p.id === 'asya' && hasParcel(c)
    const before = { food: c.food, water: c.water, energy: c.energy }
    if (!use(c)) {
      tone(132, 0.1)
      return hint(
        {
          soup:
            c.food >= 100
              ? tr('Karnın tok.', 'You’re full.')
              : tr('Çorba için 15 akçe lazım.', 'Soup costs 15 coins.'),
          pack:
            hasParcel(c) || servedToday(c)
              ? tr(...handeLine(c))
              : tr('Tahtaya 1 kefal ve 1 domates getir.', 'Bring 1 mullet and 1 tomato to the board.'),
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
    if (c.page === 'tailor' && shirts[p.id]) return openFitting(p.id)
    if (p.id === 'selma') {
      save()
      if (sew) {
        if (!reduced()) {
          life.gesture = 'sew'
          life.progress = 0
        }
        for (let i = 0; i < 5; i++) tone(146 + (i % 2) * 44, 0.042, 0.13 * i)
        hint(
          tr(
            'Selma · Sarı şerit de tamam. Ortadaki formayı bir dene!',
            'Selma · The gold stripe is on! Try the shirt in the middle.',
          ),
          null,
          6,
        )
      } else hint(tr(...selmaLine(c)), null, 6)
      refresh()
      return
    }
    if (p.id === 'recipe') return toggleRecipe()
    if (p.id === 'hande') return hint(tr(...handeLine(c)), null, 5)
    save()
    if (sharing || p.id === 'pack' || p.id === 'soup') {
      const gain = c.food - before.food
      const extra = gain ? '  +' + gain + tr(' tokluk', ' food') : ''
      if (sharing)
        hint(
          tr('Yarısı benim mi? Maçtan önce tam zamanında!', 'Half for me? Just in time for the match!') +
            extra,
          'asya',
          4,
        )
      else if (p.id === 'pack')
        hint(
          tr(
            'Hande · İki yarım, bir paket. Meydanda Asya’yla paylaş.',
            'Hande · Two halves, one parcel. Share it with Asya in the square.',
          ),
          null,
          5,
        )
      else hint(tr('Hande · Afiyet olsun!', 'Hande · Enjoy!') + extra)
      tone(588, 0.075)
      tone(784, 0.1, 0.12)
      if (!reduced()) {
        life.gesture = sharing ? 'share' : p.id
        life.progress = 0
        life.seat = p.id === 'soup' ? p : null
      }
      refresh()
      return
    }
    if (p.id === 'ball') tone(124, 0.11, 0, 0.08, 51)
    else if (['door', 'home', 'diner', 'exitDiner', 'tailor', 'exitTailor'].includes(p.id)) {
      tone(370, 0.058, 0, 0.036, 98)
      tone(127, 0.12, 0.13, 0.046, 63)
    } else if (p.id === 'table') {
      tone(1286, 0.17, 0.19, 0.015)
      tone(1856, 0.16, 0.245, 0.01)
    } else if (p.id === 'sink' || p.id === 'water') {
      for (let j = 0; j < 5; j++) tone(340 + 68 * j, 0.083, 0.07 * j, 0.024, 860 + j * 80)
    } else tone(388, 0.09)
    if (p.id === 'mirror') return mirror()
    if (
      ['door', 'home', 'bed', 'asya', 'pitch', 'pier', 'diner', 'exitDiner', 'tailor', 'exitTailor'].includes(
        p.id,
      )
    ) {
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
    if (life.fitting) {
      if (down) {
        if (code === 'KeyE') closeFitting(true)
        if (['ArrowRight', 'KeyD'].includes(code)) turn(1)
        if (['ArrowLeft', 'KeyA'].includes(code)) turn(-1)
      }
      return keys.includes(code) || code === 'KeyM' || code === 'KeyE'
    }
    if (life.reading && !['KeyE', 'Space'].includes(code)) return keys.includes(code) || code === 'KeyM'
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
    if (!life || life.overview || life.reading) return
    if (life.fitting) {
      life.fitting.angle += pad.x * dt * 3.2
      return
    }
    if (life.answer) {
      life.answer.elapsed += dt
      if (
        life.answer.elapsed >= 7.23 ||
        life.answer.person.locate(c.minute + (life.minutePart ?? 0)).state !== 'home'
      ) {
        life.answer = null
        refresh()
      }
    }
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
      life.progress +=
        dt / ({ table: 1.12, soup: 2.2, pack: 1.4, share: 1.5, sew: 1.65 }[life.gesture] ?? 0.7)
      if (life.progress >= 1) {
        life.gesture = null
        life.seat = null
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
    if (life.answer && life.answer.elapsed < 1.5 && len <= 0.05) {
      const other = doorstep(life.answer, c.walk)
      if (other) {
        const delta = Math.atan2(other.x - c.walk.x, other.z - c.walk.z) - c.walk.yaw
        c.walk.yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-10 * dt))
      }
    }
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
  $('closeRecipe').onclick = toggleRecipe
  button.onclick = interact
  return {
    start,
    stop,
    tick,
    key,
    kick,
    juggle,
    toggleMap,
    toggleRecipe,
    closeFitting,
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
