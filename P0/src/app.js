import {
  Match, MatchClock, HALF, HZ, SETUP_TICKS, clamp, v, demonstrate, techniques, tricks, reviewLoss,
} from './match.ts'
import { createView } from './view.js'
import { createJourney } from './journey.js'
import { shirtPrint } from './career.ts'
const $ = (id) => document.getElementById(id)
const render = createView($('pitch'))
let match = new Match(),
  state = 'ready'
const opt = {
  profile: null,
  story: null,
  assist: true,
  guide: true,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  wide: false,
  trail: true,
  left: false,
  oneHand: false,
  touch: matchMedia('(pointer:coarse)').matches,
  sound: true,
  haptic: false,
}
const keys = new Set(),
  buttons = ['pass', 'shoot', 'cross', 'through', 'skill', 'slide', 'shoulder', 'roll', 'roulette'],
  mapping = {
    KeyQ: 'pass',
    KeyK: 'through',
    Space: 'shoot',
    KeyD: 'cross',
    KeyE: 'skill',
    KeyZ: 'roll',
    KeyX: 'roulette',
    KeyF: 'slide',
    KeyR: 'shoulder',
  }
const keyName = (action) =>
  Object.keys(mapping)
    .find((k) => mapping[k] === action)
    .replace('Key', '')
// Roll and slide are never visible together. They share one reachable position.
const touchLabels = {
  pass: 'Pas',
  shoot: 'Şut',
  cross: 'Orta',
  through: 'Ara pas',
  skill: 'Makas',
  shoulder: 'Sakla',
  roll: 'Taban / Kay',
  roulette: 'Rulet',
}
const defaultSlots = Object.fromEntries(Object.keys(touchLabels).map((a) => [a, a]))
let slots = { ...defaultSlots }
function applySlots() {
  for (const b of $('actions').querySelectorAll('button')) {
    const key = b.dataset.key
    b.dataset.slot = slots[key === 'slide' ? 'roll' : key]
  }
}
applySlots()
let bind = null,
  coastTicks = 0
let press = [],
  release = [],
  stick = v(),
  stickId = null,
  padMove = v(),
  padSprint = false,
  prevPad = [],
  padMode = false
let sound,
  demo = -1,
  noticeTime = 0,
  consumed = 0,
  replay = [],
  lesson = null,
  frame = 0,
  back = 'ready',
  dirty = true,
  memo = ''
function audio() {
  if (!opt.sound) return
  sound ??= new AudioContext()
  if (sound.state === 'suspended') sound.resume()
}
function tone(freq, secs = 0.08, delay = 0, volume = 0.08, end = freq) {
  if (!opt.sound || !sound) return
  const t = sound.currentTime + delay,
    o = sound.createOscillator(),
    g = sound.createGain()
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(end, t + secs)
  g.gain.setValueAtTime(volume, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + secs)
  o.connect(g)
  g.connect(sound.destination)
  o.start(t)
  o.stop(t + secs)
}
function whistle() {
  tone(1580, 0.3, 0, 0.045, 1860)
  tone(1840, 0.23, 0.05, 0.025, 1680)
}
function notice(text, seconds = 1.2) {
  $('notice').textContent = text
  $('notice').hidden = false
  noticeTime = seconds
}
function events() {
  while (consumed < match.events.length) {
    const e = match.events[consumed++]
    if (e.kind === 'cue') {
      tone(820, 0.09)
      tone(900, 0.09, 0.2)
      if (opt.haptic) navigator.vibrate?.([38, 150, 38])
    }
    if (['pass', 'through', 'cross', 'shoot', 'tackle', 'receive'].includes(e.kind)) {
      tone(e.kind === 'shoot' ? 215 : 168, 0.125, 0, e.kind === 'receive' ? 0.032 : 0.14, 48)
    }
    if (e.kind === 'goal') {
      if (opt.profile && match.phase === 'live') journey.suspend(match)
      notice(e.text, 1.65)
      ;[330, 415, 494, 660].forEach((f, i) => tone(f, 0.42, i * 0.085, 0.09))
    }
    if (e.kind === 'out' || e.kind === 'post') {
      notice(e.text, e.kind === 'out' ? 0.35 : 0.82)
      tone(540, 0.09)
    }
    if (e.kind in tricks) tone(176, 0.09, 0, 0.07, 75)
    if (e.id === 0 && e.kind === 'receive' && match.players[0].action === 'cushion') notice(e.text, 0.65)
    if (e.kind === 'stop') notice(match.players[e.id].name + ' · Topu kesti', 0.62)
    if (e.kind === 'block') {
      tone(132, 0.095, 0, 0.16, 46)
      notice(match.players[e.id].name + ' · Blok', 0.6)
    }
    if (e.kind in techniques && e.kind !== 'tackle') {
      tone(e.kind === 'header' ? 117 : 85, 0.17, 0, 0.13, 42)
      if (e.id === 0) notice(e.text, 0.7)
    }
    if (e.id === 0 && ['miss', 'intercept', 'run', 'hint'].includes(e.kind)) notice(e.text, 0.97)
    if (e.id === 0 && e.direct) notice(e.text, 0.65)
  }
}
function clear() {
  bind = null
  coastTicks = 0
  keys.clear()
  press = []
  release = []
  stick = v()
  stickId = null
  padMove = v()
  padSprint = false
  match.pressing = match.marking = false
  match.shielding = false
  match.charge = null
  match.airShot = null
  if (match.pending) delete match.pending.direct
  match.modifier = false
  $('nub').style.transform = ''
  document.querySelectorAll('.down').forEach((b) => b.classList.remove('down'))
}
function hud() {
  opt.story = state === 'journey' ? journey.scene : null
  $('journey').hidden = !opt.story
  $('hud').hidden = !!opt.story
  $('art').hidden = !opt.story && state !== 'ready' && !(state === 'menu' && back === 'ready')
  $('energy').querySelector('b').textContent = opt.profile?.number ?? 10
  $('energy').querySelector('strong').textContent = opt.profile ? shirtPrint(opt.profile.shirt) : 'SEN'
  document.body.classList.toggle('demo', demo >= 0)
  $('moves').hidden = demo < 0
  $('lesson').hidden = !lesson
  const live = state === 'play',
    intro = state === 'ready' || (state === 'menu' && back === 'ready')
  document.body.classList.toggle('touch', opt.touch)
  document.body.classList.toggle('left', opt.left)
  document.body.classList.toggle('one', opt.oneHand)
  document.body.classList.toggle('play', !intro)
  $('touch').hidden = !opt.touch || !live
  $('overlay').hidden = state !== 'menu'
  $('intro').hidden = $('kickoff').hidden = !intro
  $('tips').hidden = $('energy').hidden = intro || state === 'replay'
  $('help').hidden = state === 'replay'
  $('pause').title = state === 'replay' ? 'Tekrarı bitir' : intro ? 'Menü ve ayarlar (Esc)' : 'Duraklat ve ayarlar (Esc)'
  $('pause').setAttribute('aria-label', $('pause').title)
  $('pause').querySelector('path').setAttribute('d', intro ? 'M4 6h16M4 12h16M4 18h16' : 'M8 5v14m8-14v14')
  $('sound').innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="' +
    (opt.sound ? 'M16 9q3 3 0 6m3-9q6 6 0 12' : 'M16 9l6 6m0-6-6 6') +
    '"/></svg>'
  $('sound').setAttribute('aria-pressed', String(opt.sound))
  $('notice').hidden = true
  dirty = true
  memo = ''
  document.querySelector('.score').hidden = state === 'replay'
}
function update() {
  const t = match.time,
    m = match,
    mode = m.owner === 0 ? 0 : m.possession === 0 ? 1 : 2
  const play = !m.freeze && m.setPiece
  $('restart').hidden = !play
  if (play) {
    $('restartLabel').textContent = play.kind + (m.possession ? ' · Pozisyon al' : ' · Hedef seç')
    $('restart').style.setProperty('--remaining', play.remaining / SETUP_TICKS)
  }
  const air = m.airborne
  const finish = air ? m.airFinish(m.players[0]) : null
  const incoming = m.incoming
  const direct = m.pending?.direct
  const chargingShot = m.charge?.kind === 'shoot'
  const key = [
    ...m.score,
    t,
    m.half,
    mode,
    padMode,
    air,
    !!play,
    m.shielding,
    chargingShot,
    finish,
    m.modifier,
    incoming,
    direct?.kind,
  ].join('-')
  if (memo !== key) {
    memo = key
    $('goals').innerHTML = m.score[0] + ' <i>–</i> ' + m.score[1]
    $('clock').textContent = '0' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')
    $('half').textContent = m.half + '. DEVRE'
    $('direction').textContent = m.side === 1 ? 'Hücum →' : '← Hücum'
    const names = [
      ['Pas', 'Şut', 'Orta', 'Ara pas', 'Makas'],
      ['Çağır', 'Pas iste', 'Orta iste', 'Koşu', 'Perde'],
      ['Kapat', 'Baskı', 'Kes', 'Kademe', 'Karşıla'],
    ][mode]
    const special = (air || mode === 2) && !play
    const canShield = mode === 0 && !play
    if (chargingShot && canShield) names[4] = 'Şut çalımı'
    if (incoming) {
      names[0] = 'Tek pas'
      names[1] = 'Gelişine'
      if (direct) names[4] = 'Kontrol'
    }
    if (air)
      names[1] = m.modifier
        ? 'Röveşata'
        : finish === 'header'
          ? 'Kafa'
          : finish === 'volley'
            ? 'Vole'
            : 'Şut'
    names.push(...(air ? ['+ Şut', ''] : ['Kay', canShield ? 'Sakla' : 'Omuz']))
    names.push('Taban', 'Rulet')
    document.querySelectorAll('[data-key]').forEach((el) => {
      const n = buttons.indexOf(el.dataset.key)
      el.hidden = n >= 7 ? !canShield : n === 5 ? !special : n === 6 && !canShield && (!special || air)
      el.textContent = names[n]
    })
    $('tips').innerHTML =
      '<kbd>' +
      (padMode ? 'L' : '← ↑ ↓ →') +
      '</kbd> Hareket <kbd>' +
      (padMode ? 'A' : keyName('pass')) +
      '</kbd> ' +
      names[0] +
      ' <kbd>' +
      (padMode ? 'B' : keyName('shoot')) +
      '</kbd> ' +
      names[1] +
      ' <kbd>' +
      (padMode ? 'X' : keyName('cross')) +
      '</kbd> ' +
      names[2]
    if (canShield) {
      $('tips').innerHTML +=
        ' <kbd>' +
        (padMode ? 'RB' : keyName('shoulder')) +
        '</kbd> ' +
        (m.shielding ? 'Bırak ve çık' : 'Top sakla')
      $('tips').innerHTML += chargingShot
        ? '<span class="trickKeys">Şut çalımı için <kbd>' +
          (padMode ? 'B' : keyName('shoot')) +
          '</kbd> basılıyken <kbd>' +
          (padMode ? 'LT' : keyName('skill')) +
          '</kbd> · ↑ / ↓</span>'
        : '<span class="trickKeys"><kbd>' +
          (padMode ? 'LT' : keyName('skill')) +
          '</kbd> Makas <kbd>' +
          (padMode ? '✚ ←' : keyName('roll')) +
          '</kbd> Taban <kbd>' +
          (padMode ? '✚ →' : keyName('roulette')) +
          '</kbd> Rulet</span>'
    } else if (incoming) {
      $('tips').innerHTML =
        '<kbd>' +
        (padMode ? 'A' : keyName('pass')) +
        '</kbd> Tek pas <kbd>' +
        (padMode ? 'B' : keyName('shoot')) +
        '</kbd> Gelişine şut' +
        (direct ? ' <kbd>' + (padMode ? 'LT' : keyName('skill')) + '</kbd> Kontrol et' : '')
    } else if (air) {
      const shoot = padMode ? 'B' : keyName('shoot')
      const modifier = padMode ? 'LB' : keyName('slide')
      $('tips').innerHTML =
        '<kbd>' +
        shoot +
        '</kbd> ' +
        (finish === 'header' ? 'Kafa' : finish === 'volley' ? 'Vole' : 'Kafa / Vole') +
        ' <kbd>' +
        modifier +
        ' + ' +
        shoot +
        '</kbd> Röveşata'
    } else if (special)
      $('tips').innerHTML +=
        ' <kbd>' +
        (padMode ? 'LB' : keyName('slide')) +
        '</kbd> ' +
        names[5] +
        ' <kbd>' +
        (padMode ? 'RB' : keyName('shoulder')) +
        '</kbd> ' +
        names[6]
  }
  $('stamina').style.width = m.players[0].stamina + '%'
  $('power').hidden = !m.charge
  if (m.charge) $('force').style.width = Math.min(100, (m.tick - m.charge.start) * 2.5) + '%'
}
function start() {
  document.activeElement?.blur()
  audio()
  clear()
  if (match.phase === 'end') {
    match = new Match()
    consumed = 0
  }
  if (match.phase === 'break') match.nextHalf()
  state = 'play'
  hud()
  whistle()
}
function close() {
  document.activeElement?.blur()
  if (state === 'replay') {
    demo = -1
    lesson = null
    state = 'menu'
    hud()
    return
  }
  if (match.phase !== 'live') {
    dialog('summary')
    return
  }
  state = back
  hud()
}
function restart() {
  opt.profile = null
  match = new Match()
  consumed = 0
  clear()
  state = 'ready'
  hud()
}
const journey = createJourney({
  exit: restart,
  launch(fixture, profile, resume) {
    match = fixture
    consumed = match.events.length
    opt.profile = profile
    if (resume) {
      state = 'play'
      dialog(match.phase === 'break' ? 'summary' : 'pause')
    } else start()
  },
  tone,
  townKey: () => padMode ? 'X' : keyName('pass'),
  passKey: () => padMode ? 'A' : keyName('pass'),
  reduced: () => opt.reduced,
})
function careerPage(open) {
  document.activeElement?.blur()
  audio()
  clear()
  opt.profile = null
  state = 'journey'
  hud()
  if (open) journey.open()
  else journey.show()
}
$('career').onclick = () => careerPage(true)
function leaveCareerMatch(abandon = false) {
  if (journey.leave(match, abandon)) careerPage(false)
}
function playTime(e) {
  const when = Math.ceil(e.tick / HALF)
  const sec = Math.floor(((e.tick - 1) % HALF) / HZ)
  return when + '. devre · ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0')
}
function clipFrames(e) {
  const half = Math.ceil(e.tick / HALF)
  const start = match.events.findLast(
    (p) => p.tick < e.tick && (p.kind === 'out' || p.kind === 'goal'),
  )
  const from = Math.max(e.tick - 158, (start?.tick ?? 0) + 1)
  const until = e.loss ? e.tick : e.tick + 34
  return match.frames.filter((f) => f.half === half && f.tick >= from && f.tick <= until)
}
function lossNote(e, frames) {
  const info = reviewLoss(frames, e)
  const name = match.players[info.rival]?.name
  let reason, advice
  if (e.kind === 'out') {
    reason = e.loss.cause === 'pass' ? 'Pasın dışarı çıktı.' : 'Topu çizginin dışına sürdün.'
    advice = 'Çizgiye yaklaşırken saha içine dön.'
  } else if (e.loss.cause === 'pass') {
    reason = name + ' pasını kesti.'
    advice = 'Pas vermeden önce rakibin hangi yöne koştuğuna bak.'
  } else if (e.loss.cause === 'windup') {
    reason = 'Sen vuramadan ' + name + ' topa dokundu.'
    advice = 'Rakip yaklaşırken vuruşa biraz daha erken başla.'
  } else if (e.kind === 'shoulder') {
    reason = name + ' omuz verince top ayağından açıldı.'
    advice = 'Gövdeni top ile rakibin arasına koy.'
  } else {
    reason = e.kind === 'stop' ? 'Topu sürerken ' + name + ' önünü kesti.' : name + ' ayağından topu çaldı.'
    advice = 'Rakip yaklaşırken topu sakla ya da yön değiştir.'
  }
  if (info.mate > 0) advice = (info.mate === 1 ? 'Asya’ya' : 'Rüzgâr’a') + ' pas yolu açıktı.'
  return { ...info, reason, advice }
}
function review(e) {
  const label = match.players[e.id]?.name || ''
  const title = playTime(e)
  if (e.loss) {
    const { reason, advice } = lossNote(e, clipFrames(e))
    return '<p><b>' + title + ' · Top kaybı</b><br>' + reason + ' ' + advice + '</p>'
  }
  const explain = {
    complete: label + ' → ' + match.players[e.other]?.name + '. Pas arkadaşına ulaştı.',
    intercept: match.players[e.other]?.name + ' araya girdi. Pas vermeden önce koşu yolunu kontrol et.',
    miss: 'Temas anında top erişim dışındaydı. Vurmadan önce adımını kısalt.',
    run: 'Boş koridora koştun. Pas gelmese bile bu açıyı yeniden kullanabilirsin.',
    recover: 'Rakipten topu kazandın. Şimdi ikinci pası düşün.',
    goal: e.text + '. Son dokunuştan önce savunmanın konumuna bak.',
    shoot: label + ' şut çekti. Pas seçeneği ile kaleye giden açıyı karşılaştır.',
    receive: label + ' topu aldı. İlk dokunuş için açık tarafı bul.',
    tackle: label + ' topa müdahale etti. Rakibin ne zaman yaklaştığına bak.',
    slide: 'Kayarak müdahale. Topa uzanırken arkanda kalan boşluğa bak.',
    header: 'Kafa vuruşu. Ortaya ne zaman yükseldiğine bak.',
    volley: 'Vole. Vuruş anında destek ayağının yönüne bak.',
    bicycle: 'Röveşata. Sırtını kaleye dönerken topun nerede olduğuna bak.',
  }
  return '<p><b>' + title + '</b><br>' + (explain[e.kind] || e.text) + '</p>'
}
function playClip(e) {
  replay = clipFrames(e)
  if (!replay.length) return
  if (e.loss) {
    lesson = lossNote(e, replay)
    lesson.index = replay.findIndex((f) => f.tick === lesson.tick)
    $('lessonTitle').textContent = 'Leyla Hoca · ' + playTime(e)
    $('reason').textContent = lesson.reason
    $('advice').textContent = lesson.advice
  }
  frame = 0
  state = 'replay'
  hud()
  if (!lesson) notice((techniques[e.kind]?.label ?? 'Pozisyon tekrarı') + ' · Çıkmak için dokun', 6)
}
$('exitLesson').onclick = close
const moves = [...Object.keys(techniques), 'shield', ...Object.keys(tricks)]
function showMove(index) {
  demo = (index + moves.length) % moves.length
  const kind = moves[demo]
  const air = ['header', 'volley', 'bicycle'].includes(kind)
  const action = air
    ? 'shoot'
    : kind === 'tackle'
      ? 'cross'
      : kind === 'shield'
        ? 'shoulder'
        : kind === 'fakeShot'
          ? 'skill'
          : kind
  const control =
    (kind === 'bicycle' ? (padMode ? 'LB' : keyName('slide')) + ' + ' : '') +
    (kind === 'fakeShot' ? (padMode ? 'B' : keyName('shoot')) + ' + ' : '') +
    (padMode
      ? {
          shoot: 'B',
          cross: 'X',
          shoulder: 'RB',
          slide: 'LB',
          skill: 'LT',
          roll: '✚ ←',
          roulette: '✚ →',
        }[action]
      : keyName(action))
  $('moveName').textContent =
    kind === 'shield' ? 'Top saklama' : (tricks[kind] ?? techniques[kind]).label
  $('moveKey').textContent =
    demo +
    1 +
    ' / ' +
    moves.length +
    ' · ' +
    control +
    ' · ' +
    (kind in tricks
      ? '↑ / ↓ ile yön seç'
      : air
        ? 'Havada'
        : kind === 'shield'
          ? 'Top sendeyken basılı tut'
          : 'Savunmada')
  replay = demonstrate(kind).frames
  frame = 0
  state = 'replay'
  hud()
}
$('prevMove').onclick = () => showMove(demo - 1)
$('nextMove').onclick = () => showMove(demo + 1)
$('exitMoves').onclick = close
function editSlots(btn) {
  const board = $('layout')
  const draft = { ...slots }
  let selected = null
  function refresh(message) {
    for (const b of board.children) {
      b.dataset.slot = draft[b.dataset.action]
      b.setAttribute('aria-pressed', String(b === selected))
    }
    $('layoutStatus').textContent = message
  }
  function swap(a, b) {
    const from = a.dataset.action
    const to = b.dataset.action
    const previous = draft[from]
    draft[from] = draft[to]
    draft[to] = previous
    selected = null
    refresh(touchLabels[from] + ' ve ' + touchLabels[to] + ' yer değiştirdi.')
  }
  function select(b) {
    if (selected && selected !== b) return swap(selected, b)
    selected = selected ? null : b
    refresh(selected ? b.textContent + ' seçildi. İkinci düğmeye dokun.' : 'Bir düğme seç.')
  }
  for (const [action, label] of Object.entries(touchLabels)) {
    const b = document.createElement('button')
    b.dataset.action = action
    b.textContent = label
    board.append(b)
    b.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return
      b.setPointerCapture(e.pointerId)
      b.classList.add('moving')
    }
    b.onlostpointercapture = () => b.classList.remove('moving')
    b.onpointerup = (e) => {
      if (!b.hasPointerCapture(e.pointerId)) return
      const target = document.elementFromPoint(e.clientX, e.clientY)
      if (target === b) select(b)
      else if (target?.parentElement === board) swap(b, target)
    }
    // Keyboard, controller and assistive activation have no pointer sequence.
    b.onclick = (e) => {
      if (!e.detail) select(b)
    }
  }
  refresh('Taban ve kayma aynı konumu kullanır.')
  btn('Uygula', () => {
    slots = draft
    applySlots()
    opt.touch = true
    dialog('settings')
  }, true)
  btn('Sıfırla', () => {
    Object.assign(draft, defaultSlots)
    selected = null
    refresh('Başlangıç düzeni geri geldi.')
  })
  btn('Vazgeç', () => dialog('settings'))
}
function dialog(page) {
  if (state !== 'menu') back = state
  state = 'menu'
  clear()
  hud()
  const panel = $('panel'),
    s = match.stats
  const summary = match.phase !== 'live'
  const earliest = match.frames[0]?.tick ?? 0
  const choices = match.events.filter((e) => e.tick > (match.half - 1) * HALF && e.tick >= earliest)
  const loss = choices.findLast((e) => e.loss)
  const technique = choices.findLast(
    (e) => !e.id && ['header', 'volley', 'bicycle', 'slide'].includes(e.kind),
  )
  const good = choices.find((e) => !e.id && ['complete', 'run', 'recover', 'goal'].includes(e.kind))
  const bad =
    choices.find((e) => !e.id && ['miss', 'intercept'].includes(e.kind)) ||
    choices.find((e) => e.kind === 'goal' && e.other === 1)
  const clips = []
  for (const e of [
    technique,
    loss,
    good,
    bad,
    ...choices
      .filter((e) => ['shoot', 'goal', 'complete', 'tackle', 'receive'].includes(e.kind))
      .reverse(),
  ]) {
    if (e && (e === loss ? !clips.includes(e) : clips.every((c) => Math.abs(c.tick - e.tick) > 72)))
      clips.push(e)
    if (clips.length >= 2) break
  }
  let html = '<small>YILDIZ KRAMPON · YELBURNU</small>'
  if (page === 'help') {
    html +=
      '<h2>Kontroller</h2><p>' + (opt.profile?.number ?? 10) + ' numara sensin. YEL petrol formayla, TAŞ kırmızıyla oynuyor. Topu taşların arasından bir metrenin altında geçir.</p>'
    for (const [label, key] of [
      ['Hareket / depar', 'Yön tuşları / Shift · Sol çubuk / RT'],
      ['Pas / çağır / kapat', keyName('pass') + ' · A'],
      ['Ara pas / koşu / kademe', keyName('through') + ' · Y'],
      ['Şut / pas iste / baskı', keyName('shoot') + ' · B'],
      ['Orta / orta iste / ayakta kes', keyName('cross') + ' · X'],
      ['Kayarak müdahale', keyName('slide') + ' · LB'],
      ['Top sakla / omuz mücadelesi', keyName('shoulder') + ' · RB'],
      ['Kafa / vole', keyName('shoot') + ' · B'],
      ['Röveşata', keyName('slide') + ' + ' + keyName('shoot') + ' · LB + B'],
      ['Makas / perde / karşıla', keyName('skill') + ' · LT'],
      ['Taban çekişi', keyName('roll') + ' · Yön pedi sol'],
      ['Rulet', keyName('roulette') + ' · Yön pedi sağ'],
      ['Şut çalımı', keyName('shoot') + ' + ' + keyName('skill') + ' · B + LT'],
      ['Duraklat', 'Esc · Menü'],
    ])
      html += '<div class="row">' + label + '<span>' + key + '</span></div>'
    html +=
      '<p>Çalım yaparken ↑ veya ↓ ile çıkış tarafını seç. Makasla ters tarafa adım göster, taban çekişiyle yana kaç, ruletle dönerek sıyrıl. Şut çalımı için şut tuşunu basılı tutarken makas tuşuna dokun. Vurmak istersen şutu bırakıp yeniden bas. Çalım dayanıklılık harcar. Depar sırasında köşeye şut için yön ver.</p>'
    html +=
      '<p>Top sendeyken top saklama tuşunu basılı tut. Rakibe sırtını dönüp kısa adımlarla ilerlersin. Boş tarafa yönelip tuşu bırak ya da doğrudan pas ver. Top açıkta kalırsa rakip alabilir. Top saklamak dayanıklılık harcar.</p>'
    html +=
      '<p>Kesik çizgi pas yönünü, çarpı ise hat üzerindeki rakibi gösterir. Şut veya orta tuşunu basılı tutarak hazırlan. Yönle hedefi seçip bırak. Yardımlı şutta yukarı ve aşağı ile köşeyi seçebilirsin.</p><p>Asya iki kez işaret verince pas verip boş alana koş. Aynı tuşla geri iste. Rakipteyken baskıyı basılı tutarak yaklaş, top açıldığında oyuncun müdahale dener. Kendin zamanlamak için müdahale tuşunu kullan.</p><p>Dokunmatikte çubuğun dış halkası depar. Maçta taraflar ikinci devrede değişir.</p>'
    html +=
      '<p>Yerden pas sana gelirken yönünü seç. Tek pas için pas tuşuna, gelişine vurmak için şuta dokun. Temastan önce makas tuşuyla vazgeçip topu kontrol edebilirsin.</p><p>Rakip taç, korner veya aut kullanırken sarı çubuk bitmeden yön tuşlarıyla yerini al. Vuruş sendeyse yön seçip pas ya da orta verebilirsin.</p>'
    html +=
      '<p>Koşarken şut gücünü doldurup bırak. Güç dolunca koşu sırasında vuruş kendiliğinden yapılır. Yüksek orta için bir, alçak orta için iki kez orta iste.</p><p>Havadaki topa şut tuşuyla vur. Oyuncun temas yüksekliğine göre kafa veya vole seçer. Röveşata için kayma tuşunu basılı tutarken şuta bas. Dokunmatikte + Şut ile şut düğmesini birlikte kullan.</p>'
  } else if (page === 'layout') {
    html +=
      '<h2>Düğmeleri taşı</h2><p>Bir düğmeyi diğerinin üstüne sürükle veya ikisine sırayla dokun. Yeni düzen bu oturumda geçerli.</p>' +
      '<div id="layout" role="group" aria-label="Dokunmatik düğmeler"></div>' +
      '<p id="layoutStatus" role="status"></p>'
  } else if (page === 'settings') {
    html += '<h2>Maç ayarları</h2>'
    for (const [key, name] of Object.entries({
      assist: 'Yardımlı hedefleme',
      guide: 'Pas ve şut kılavuzu',
      trail: 'Top izi',
      wide: 'Geniş kamera',
      reduced: 'Kamera hareketini azalt',
      touch: 'Dokunmatik kontroller',
      left: 'Solak dokunmatik düzen',
      oneHand: 'Tek elle oyna · yönü kısa süre koru',
      haptic: 'İki tık titreşimi',
      sound: 'Sesler',
    })) {
      html +=
        '<label>' +
        name +
        '<input type="checkbox" data-opt="' +
        key +
        '" ' +
        (opt[key] ? 'checked' : '') +
        '></label>'
    }
    html += '<button id="editLayout">Dokunmatik düğmeleri taşı</button>'
    html += '<p>Eylem tuşları · Değiştirmek için seç ve yeni tuşa bas.</p>'
    for (const [a, label] of Object.entries({
      pass: 'Pas',
      through: 'Ara pas',
      shoot: 'Şut',
      cross: 'Orta',
      skill: 'Makas / perde',
      roll: 'Taban çekişi',
      roulette: 'Rulet',
      slide: 'Kayma / röveşata yardımcısı',
      shoulder: 'Top sakla / Omuz',
    }))
      html +=
        '<div class="row">' + label + '<button data-bind="' + a + '">' + keyName(a) + '</button></div>'
  } else if (page === 'reset') {
    html += opt.profile
      ? '<h2>Maçtan ayrıl?</h2><p>Meydana dönersen maç ve oyun saati durur. Saha kapısında aynı skor ve süreyle devam edebilirsin.</p>'
      : '<h2>Maç yeniden başlasın mı?</h2><p>Mevcut skor ve bu karşılaşmanın pozisyonları silinir.</p>'
  } else if (page === 'abandon') {
    html += '<h2>Maçı bırak?</h2><p>Bugünkü maç kaçırılmış sayılacak. Skor ve gözlem notu kaydedilmeyecek. Akşam evde devam edeceksin.</p>'
  } else if (summary) {
    html +=
      '<h2>' +
      (match.phase === 'end' ? 'Maç bitti' : 'Devre arası') +
      '</h2><div class="result"><b>YEL</b><strong>' + match.score.join(' – ') + '</strong><b>TAŞ</b></div>'
    html +=
      '<div class="row">İsabetli pas <span>' +
      s.completed +
      ' / ' +
      s.passes +
      '</span></div><div class="row">Şut · Asist <span>' +
      s.shots +
      ' · ' +
      s.assists +
      '</span></div><div class="row">Boş koşu · Top kazanma <span>' +
      s.runs +
      ' · ' +
      s.recoveries +
      '</span></div>'
    const grade = match.rating()
    html +=
      '<div class="row">Gözlem notu <span>' +
      grade.total.toFixed(1).replace('.', ',') +
      ' / 100</span></div>'
    html +=
      '<details><summary>Puan ayrıntıları</summary>' +
      grade.scores
        .map(
          (s, i) =>
            '<div class="row">' +
            ['Karar %30', 'Topsuz oyun %25', 'Teknik %20', 'Savunma %15', 'Disiplin %10'][i] +
            '<span>' +
            Math.round(s) +
            ' · ' +
            (match.opportunities[i] ? match.successes[i] + '/' + match.opportunities[i] : 'Fırsat yok') +
            '</span></div>',
        )
        .join('') +
      '</details>'
    html += '<p class="coach"><b>Leyla Hoca’nın notları</b></p>' + clips.map(review).join('')
    if (opt.profile && match.phase === 'end') {
      const invited = journey.finish(match)
      html += '<p>' + (invited ? 'Belediye denemesi için davetin var.' :
        'Bir sonraki açık maçta yine izleneceksin. Son üç maçta 65 ortalama davet için yeterli.') + '</p>'
    }
  } else
    html +=
      '<h2>' +
      (back === 'ready' ? 'İki Taş Arası' : 'Maç duraklatıldı') +
      '</h2><p>Yelburnu · İki taşlı saha · 2 × 90 saniye</p>'
  if (opt.profile && !journey.suspend(match))
    html += '<p>Tarayıcıya kayıt yapılamadı. Bu sekmeyi açık tut.</p>'
  panel.innerHTML = html + '<div class="btns"></div>'
  panel.querySelector('h2').id = 'title'
  if (panel.querySelector('.result')) {
    const teams = panel.querySelectorAll('.result b')
    document.querySelectorAll('.teams svg').forEach((shield, i) => teams[i].prepend(shield.cloneNode(true)))
    const face = $('face-leyla').cloneNode()
    face.removeAttribute('id')
    panel.querySelector('.coach').prepend(face)
  }
  const btn = (name, fn, main = false) => {
    const el = document.createElement('button')
    el.textContent = name
    el.onclick = fn
    if (main) el.className = 'primary'
    panel.lastElementChild.append(el)
  }
  if (page === 'layout') {
    editSlots(btn)
  } else if (page === 'reset') {
    btn('Vazgeç', () => dialog(summary ? 'summary' : 'pause'), true)
    if (opt.profile) {
      btn('Meydana dön', () => leaveCareerMatch())
      btn('Maçı bırak', () => dialog('abandon'))
    } else btn('Yeniden başlat', restart)
  } else if (page === 'abandon') {
    btn('Vazgeç', () => dialog('reset'), true)
    btn('Maçı bırak ve eve dön', () => leaveCareerMatch(true))
  } else if (['help', 'settings'].includes(page)) {
    btn('Geri', () => dialog(summary ? 'summary' : 'pause'), true)
    if (page === 'help') btn('Hareketleri izle', () => showMove(0))
    else $('editLayout').onclick = () => dialog('layout')
  } else {
    btn(
      summary
        ? match.phase === 'end'
          ? opt.profile ? 'Akşam eve dön' : 'Rövanş'
          : 'İkinci devre'
        : back === 'ready'
          ? 'Maça başla'
          : 'Devam et',
      opt.profile && match.phase === 'end' ? () => careerPage(false) : summary || back === 'ready' ? start : close,
      true,
    )
    if (!summary) {
      btn('Kontroller', () => dialog('help'))
      btn('Ayarlar', () => dialog('settings'))
      btn('Hareketleri izle', () => showMove(0))
      if (back === 'play' && !opt.profile) btn('Baştan oyna', () => dialog('reset'))
    }
    if (opt.profile && match.phase !== 'end') btn('Maçtan ayrıl', () => dialog('reset'))
    if (!opt.profile && match.phase === 'end') btn('Ana ekran', restart)
    clips.forEach((e, i) => btn(
      i + 1 + '. pozisyonu izle' + (e.loss ? ' · Top kaybı' : ''),
      () => playClip(e),
    ))
  }
  panel.querySelectorAll('[data-opt]').forEach(
    (input) =>
      (input.onchange = () => {
        opt[input.dataset.opt] = input.checked
        if (input.dataset.opt === 'oneHand' && opt.oneHand) {
          opt.touch = true
          panel.querySelector('[data-opt=touch]').checked = true
        }
        hud()
        if (input.dataset.opt === 'reduced' && opt.reduced) {
          opt.wide = true
          panel.querySelector('[data-opt=wide]').checked = true
        }
      }),
  )
  panel.querySelectorAll('[data-bind]').forEach(
    (b) =>
      (b.onclick = () => {
        if (bind) bind.textContent = keyName(bind.dataset.bind)
        bind = b
        b.textContent = 'Harf veya Space seç'
      }),
  )
  panel.parentElement.scrollTop = 0
  panel.querySelector('.primary')?.focus({ preventScroll: true })
}
function pause() {
  if (state === 'menu' || state === 'replay') close()
  else dialog('pause')
}
$('pause').onclick = pause
$('start').onclick = start
$('help').onclick = () => dialog('help')
$('sound').onclick = () => {
  opt.sound = !opt.sound
  if (opt.sound) {
    audio()
    tone(660)
  }
  hud()
}
$('pitch').onclick = () => {
  if (state === 'replay') close()
}
addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return
  if (state === 'journey') {
    if (e.code === 'Escape') journey.back()
    else if (journey.key(e.code,true)) e.preventDefault()
    else if (!e.target.matches('input, select') && mapping[e.code] === 'pass' &&
      (journey.control('square', true) || journey.control('pass', true)))
      e.preventDefault()
    return
  }
  if (e.code === 'Escape') {
    e.preventDefault()
    pause()
    return
  }
  if (demo >= 0 && ['ArrowLeft', 'ArrowRight'].includes(e.code)) {
    e.preventDefault()
    showMove(demo + (e.code === 'ArrowLeft' ? -1 : 1))
    return
  }
  if (state === 'menu' && bind) {
    e.preventDefault()
    if (!/^(Key[A-Z]|Space)$/.test(e.code) || e.code === 'KeyH') {
      bind.textContent = 'Başka bir tuş seç'
      return
    }
    const action = bind.dataset.bind,
      prev = Object.keys(mapping).find((k) => mapping[k] === action)
    const other = mapping[e.code]
    delete mapping[prev]
    if (other) mapping[prev] = other
    mapping[e.code] = action
    bind = null
    memo = ''
    $('panel')
      .querySelectorAll('[data-bind]')
      .forEach((b) => (b.textContent = keyName(b.dataset.bind)))
    return
  }
  if (state === 'menu') return
  if (e.code === 'Enter' && document.activeElement?.matches('button:focus-visible')) return
  if (e.code === 'Enter') {
    e.preventDefault()
    if (state === 'ready') start()
    return
  }
  if (state !== 'play') return
  if (e.code === 'KeyH') {
    dialog('help')
    return
  }
  if (e.code in mapping || e.code.startsWith('Arrow')) e.preventDefault()
  padMode = false
  keys.add(e.code)
  if (mapping[e.code]) press.push(mapping[e.code])
})
addEventListener('keyup', (e) => {
  if (state === 'journey') journey.key(e.code,false)
  if (state === 'journey' && mapping[e.code] === 'pass') journey.control('pass', false)
  keys.delete(e.code)
  if (state === 'play' && mapping[e.code]) release.push(mapping[e.code])
})
function blur() {
  if(state==='journey') journey.blur()
  if (state === 'play') dialog('pause')
}
addEventListener('blur', blur)
addEventListener('pagehide', () => {
  if(state==='journey') journey.blur()
  if (opt.profile) journey.suspend(match)
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) blur()
})
addEventListener('resize', () => (dirty = true))
function joystick(e) {
  const rect = $('stick').getBoundingClientRect(),
    x = e.clientX - rect.x - rect.width / 2,
    z = e.clientY - rect.y - rect.height / 2
  const radius = rect.width * 0.36,
    n = Math.max(radius, Math.hypot(x, z))
  stick = v(x / n, z / n)
  $('nub').style.transform = 'translate(' + stick.x * radius + 'px,' + stick.z * radius + 'px)'
}
$('stick').onpointerdown = (e) => {
  stickId = e.pointerId
  e.currentTarget.setPointerCapture(stickId)
  joystick(e)
}
$('stick').onpointermove = (e) => {
  if (stickId === e.pointerId) joystick(e)
}
$('stick').onlostpointercapture = (e) => {
  if (stickId === e.pointerId) {
    stickId = null
    if (opt.oneHand) coastTicks = 33
    else stick = v()
    $('nub').style.transform = ''
  }
}
for (const b of document.querySelectorAll('[data-key]')) {
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId)
    press.push(b.dataset.key)
    b.classList.add('down')
  }
  b.onlostpointercapture = () => {
    release.push(b.dataset.key)
    b.classList.remove('down')
  }
}
function gamepad() {
  const pad = navigator.getGamepads?.()?.[0]
  if (!pad) {
    padMove = v()
    padSprint = false
    prevPad = []
    return
  }
  const held = pad.buttons.map((b) => b.pressed)
  const move = v(pad.axes[0], pad.axes[1])
  padMove = Math.hypot(move.x, move.z) > 0.18 ? move : v()
  padSprint = held[7]
  if (padMove.x || padMove.z) padMode = true
  for (let n = 0; n < held.length; n++) {
    if (held[n] === !!prevPad[n]) continue
    padMode = true
    if (state === 'journey') {
      if(n===3) journey.control('juggle',held[n])
      if (n === 2 && held[n]) journey.control('square',true)
      if (n === 0 && !journey.control('pass', held[n]) && held[n]) document.activeElement?.click()
      if (held[n] && (n === 1 || n === 9)) journey.back()
      if (held[n] && n >= 12 && n <= 15) {
        const b = [...$('journey').querySelectorAll('button:enabled, input, select')].filter(el=>el.getClientRects().length)
        b[(b.indexOf(document.activeElement) + b.length + ([12, 14].includes(n) ? -1 : 1)) % b.length].focus()
      }
    } else if (held[n] && n === 9) pause()
    else if (demo >= 0 && held[n]) {
      if (n === 1) close()
      if (n === 14 || n === 15) showMove(demo + (n === 14 ? -1 : 1))
    } else if (state === 'ready' && n === 0 && held[n]) start()
    else if (state === 'ready' && n === 3 && held[n]) careerPage(true)
    else if (state === 'menu' && held[n]) {
      const b = [...$('panel').querySelectorAll('button,input')]
      if (n === 0) document.activeElement?.click()
      if (n === 1) close()
      if (n >= 12 && n <= 15)
        b[
          (b.indexOf(document.activeElement) + b.length + ([12, 14].includes(n) ? -1 : 1)) % b.length
        ].focus()
    } else if (state === 'play') {
      const a =
        n === 14
          ? 'roll'
          : n === 15
            ? 'roulette'
            : n === 6
              ? 'skill'
              : buttons[n < 4 ? n : n === 4 ? 5 : n === 5 ? 6 : 9]
      if (a) (held[n] ? press : release).push(a)
    }
  }
  prevPad = held
}
function step() {
  if (stickId === null && coastTicks > 0 && !--coastTicks) stick = v()
  const held = (code) => Number(keys.has(code))
  const x = held('ArrowRight') - held('ArrowLeft') + stick.x + padMove.x
  const z = held('ArrowDown') - held('ArrowUp') + stick.z + padMove.z
  const l = Math.max(1, Math.hypot(x, z))
  opt.direction = v(x / l, z / l)
  match.step({
    move: v(x / l, z / l),
    sprint:
      padSprint ||
      keys.has('ShiftLeft') ||
      keys.has('ShiftRight') ||
      Math.hypot(stick.x, stick.z) > 0.91,
    press,
    release,
    assist: opt.assist,
  })
  press = []
  release = []
  events()
  if (opt.profile && match.phase === 'live' && !match.freeze && !match.setPiece &&
      match.tick % (15 * HZ) === 0) journey.suspend(match)
  if (match.phase !== 'live') {
    whistle()
    dialog('summary')
  }
}
const clock = new MatchClock()
let last = performance.now()
function loop(now) {
  const dt = Math.min(0.25, (now - last) / 1000)
  last = now
  gamepad()
  if (state === 'journey') {
    journey.tick(dt,padMove)
    dirty = true
  }
  if (state === 'play') {
    const steps = clock.advance(dt)
    for (let n = 0; n < steps && state === 'play'; n++) step()
    dirty = true
  } else clock.reset()
  let clip = null
  if (state === 'replay') {
    frame += dt * (demo >= 0 ? 23 : 10)
    if (demo >= 0) {
      frame %= replay.length
      $('moves').style.setProperty('--pos', frame / replay.length)
    }
    // Hold the decision for 2.4 seconds and the outcome for one second.
    // Only the playback cursor pauses. The recorded match stays untouched.
    const cursor = Math.floor(frame)
    const index = lesson ? cursor - clamp(cursor - lesson.index, 0, 24) : cursor
    if (index >= replay.length + (lesson ? 10 : 0)) close()
    else {
      clip = replay[Math.min(index, replay.length - 1)]
      if (lesson) $('lesson').classList.toggle('decision', clip.tick === lesson.tick)
      dirty = true
    }
  }
  if (noticeTime > 0 && (noticeTime -= dt) <= 0) $('notice').hidden = true
  if (dirty) {
    if (!opt.story) update()
    render(
      match,
      opt,
      clip || match.heldFrame,
      state === 'ready' || (state === 'menu' && back === 'ready'),
      moves[demo],
      lesson,
    )
    dirty = false
  }
  requestAnimationFrame(loop)
}
hud()
requestAnimationFrame(loop)
