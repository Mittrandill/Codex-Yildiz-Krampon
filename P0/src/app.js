import { Match, SETUP_TICKS, v, demonstrate, techniques, tricks } from './match'
import { createView } from './view'
const $ = (id) => document.getElementById(id)
const render = createView($('pitch'))
let match = new Match(),
  state = 'ready'
const opt = {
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
      notice(e.text, 1.65)
      ;[330, 415, 494, 660].forEach((f, i) => tone(f, 0.42, i * 0.085, 0.09))
    }
    if (e.kind === 'out' || e.kind === 'post') {
      notice(e.text, e.kind === 'out' ? 0.35 : 0.82)
      tone(540, 0.09)
    }
    if (e.kind in tricks) tone(176, 0.09, 0, 0.07, 75)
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
  document.body.classList.toggle('demo', demo >= 0)
  $('moves').hidden = demo < 0
  const live = state === 'play',
    intro = state === 'ready' || (state === 'menu' && back === 'ready')
  document.body.classList.toggle('touch', opt.touch)
  document.body.classList.toggle('left', opt.left)
  document.body.classList.toggle('one', opt.oneHand)
  document.body.classList.toggle('play', !intro)
  $('touch').hidden = !opt.touch || !live
  $('overlay').hidden = state !== 'menu'
  $('intro').hidden = $('start').hidden = !intro
  $('tips').hidden = $('energy').hidden = intro || state === 'replay'
  $('help').hidden = state === 'replay'
  $('pause').title = state === 'replay' ? 'Tekrarı bitir' : 'Duraklat ve ayarlar (Esc)'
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
  match = new Match()
  consumed = 0
  clear()
  state = 'ready'
  hud()
}
function review(e) {
  const label = match.players[e.id]?.name || ''
  const when = Math.floor((e.tick - 1) / 5400) + 1
  const sec = Math.floor(((e.tick - 1) % 5400) / 60)
  const title = when + '. devre · ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0')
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
  }
  return '<p><b>' + title + '</b><br>' + (explain[e.kind] || e.text) + '</p>'
}
function playClip(e) {
  replay = match.frames.filter(
    (f) => f.tick >= e.tick - 158 && f.tick <= e.tick + 34 && f.half === Math.ceil(e.tick / 5400),
  )
  if (!replay.length) return
  frame = 0
  state = 'replay'
  hud()
  notice('Pozisyon tekrarı · Çıkmak için dokun', 6)
}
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
function dialog(page) {
  if (state !== 'menu') back = state
  state = 'menu'
  clear()
  hud()
  const panel = $('panel'),
    s = match.stats
  const summary = match.phase !== 'live'
  const choices = match.events.filter((e) => e.tick > (match.half - 1) * 5400)
  const good = choices.find((e) => !e.id && ['complete', 'run', 'recover', 'goal'].includes(e.kind))
  const bad =
    choices.find((e) => !e.id && ['miss', 'intercept'].includes(e.kind)) ||
    choices.find((e) => e.kind === 'goal' && e.other === 1)
  const clips = []
  for (const e of [
    good,
    bad,
    ...choices
      .filter((e) => ['shoot', 'goal', 'complete', 'tackle', 'receive'].includes(e.kind))
      .reverse(),
  ]) {
    if (e && clips.every((c) => Math.abs(c.tick - e.tick) > 72)) clips.push(e)
    if (clips.length >= 2) break
  }
  let html = '<small>YILDIZ KRAMPON · YELBURNU</small>'
  if (page === 'help') {
    html +=
      '<h2>Kontroller</h2><p>10 numara sensin. YEL petrol formayla, TAŞ kırmızıyla oynuyor. Topu taşların arasından bir metrenin altında geçir.</p>'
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
    html +=
      '<h2>Maç yeniden başlasın mı?</h2><p>Mevcut skor ve bu karşılaşmanın pozisyonları silinir.</p>'
  } else if (summary) {
    html +=
      '<h2>' +
      (match.phase === 'end' ? 'Maç bitti' : 'Devre arası') +
      ' · ' +
      match.score.join(' – ') +
      '</h2>'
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
    html += '<p><b>Leyla Hoca’nın notları</b></p>' + clips.map(review).join('')
  } else
    html +=
      '<h2>' +
      (back === 'ready' ? 'İki Taş Arası' : 'Maç duraklatıldı') +
      '</h2><p>Yelburnu · İki taşlı saha · 2 × 90 saniye</p>'
  panel.innerHTML = html + '<div class="btns"></div>'
  const btn = (name, fn, main = false) => {
    const el = document.createElement('button')
    el.textContent = name
    el.onclick = fn
    if (main) el.className = 'primary'
    panel.lastElementChild.append(el)
  }
  if (page === 'reset') {
    btn('Vazgeç', () => dialog('pause'), true)
    btn('Yeniden başlat', restart)
  } else if (['help', 'settings'].includes(page)) {
    btn('Geri', () => dialog(summary ? 'summary' : 'pause'), true)
    if (page === 'help') btn('Hareketleri izle', () => showMove(0))
  } else {
    btn(
      summary
        ? match.phase === 'end'
          ? 'Rövanş'
          : 'İkinci devre'
        : back === 'ready'
          ? 'Maça başla'
          : 'Devam et',
      summary || back === 'ready' ? start : close,
      true,
    )
    if (!summary) {
      btn('Kontroller', () => dialog('help'))
      btn('Ayarlar', () => dialog('settings'))
      btn('Hareketleri izle', () => showMove(0))
      if (back === 'play') btn('Baştan oyna', () => dialog('reset'))
    }
    if (summary && match.phase === 'end') btn('Ana ekran', restart)
    clips.forEach((e, i) => btn(i + 1 + '. pozisyonu izle', () => playClip(e)))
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
  keys.delete(e.code)
  if (state === 'play' && mapping[e.code]) release.push(mapping[e.code])
})
function blur() {
  if (state === 'play') dialog('pause')
}
addEventListener('blur', blur)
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
    if (held[n] && n === 9) pause()
    else if (demo >= 0 && held[n]) {
      if (n === 1) close()
      if (n === 14 || n === 15) showMove(demo + (n === 14 ? -1 : 1))
    } else if (state === 'ready' && n === 0 && held[n]) start()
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
  if (match.phase !== 'live') {
    whistle()
    dialog('summary')
  }
}
let last = performance.now(),
  debt = 0
function loop(now) {
  const dt = Math.min(0.25, (now - last) / 1000)
  last = now
  gamepad()
  if (state === 'play') {
    debt += dt * 60
    while (debt >= 1 && state === 'play') {
      step()
      debt--
    }
    dirty = true
  } else debt = 0
  let clip = null
  if (state === 'replay') {
    frame += dt * (demo >= 0 ? 23 : 10)
    if (demo >= 0) {
      frame %= replay.length
      $('moves').style.setProperty('--pos', frame / replay.length)
    }
    if (frame >= replay.length) close()
    else {
      clip = replay[Math.floor(frame)]
      dirty = true
    }
  }
  if (noticeTime > 0 && (noticeTime -= dt) <= 0) $('notice').hidden = true
  if (dirty) {
    update()
    render(
      match,
      opt,
      clip || match.heldFrame,
      state === 'ready' || (state === 'menu' && back === 'ready'),
      moves[demo],
    )
    dirty = false
  }
  requestAnimationFrame(loop)
}
hud()
requestAnimationFrame(loop)
