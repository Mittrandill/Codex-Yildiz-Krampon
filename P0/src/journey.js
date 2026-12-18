import { explore } from './explore.js'
import { leavePitch, roaming } from './life.ts'
import { MatchClock } from './match.ts'
import {
  act, checkpoint, createCareer, deleteSlot, loadSlot, looks, newFixture, recordMatch, recovery, saveSlot, shirtPrint,
  starter, Street, validName, validProfile,
} from './career.ts'

const $ = (id) => document.getElementById(id)
const pad = (n) => String(n).padStart(2, '0')
const clock = (c) => pad(Math.floor(c.minute / 60)) + '.' + pad(c.minute % 60)
function add(parent, tag, text = '', cls = '') {
  const el = document.createElement(tag)
  el.className = cls
  el.textContent = text
  parent.append(el)
  return el
}
function button(parent, text, fn, cls = '') {
  const b = add(parent, 'button', text, cls)
  b.onclick = fn
  return b
}

export function createJourney({ exit, launch, tone, passKey, townKey, reduced }) {
  const page = $('storyPage'), actions = $('storyActions'), stamp = $('stamp')
  const scene = {
    stage: $('stage'), profile: starter, location: 'home', angle: 0, time: 0,
    practice: null, bite: false,
  }
  const simClock = new MatchClock()
  const sessions = [null, null, null]
  const unsaved = new Set()
  let deleting = null
  let english = false, slot = 0, c = null, draft, tab, screen, changing = false
  let fishing = null, throwing = false, error = false, nextPass = false
  const tr = (a, b) => english ? b : a
  const heading = (s) => add(page, 'h2', s)
  const note = (s, cls) => add(page, 'p', s, cls)
  const label = (s) => add(page, 'div', s, 'field')
  const choice = (s, fn) => button(page, s, fn, 'choice')
  function dialogue(speaker, name, words) {
    const line = add(page, 'div', '', 'dialogue')
    const portrait = $('face-' + speaker).cloneNode()
    portrait.removeAttribute('id')
    line.append(portrait)
    const text = add(line, 'div')
    add(text, 'b', name)
    add(text, 'p', words, 'quote')
  }
  function main(s, fn) {
    const b = button(actions, s, fn, 'primary')
    b.id = 'storyNext'
    return b
  }
  function day(c) {
    return tr(['Cumartesi', 'Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'],
      ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'])[c.day - 1]
  }
  function warning() {
    $('saveWarning').hidden = !error
    $('saveWarning').textContent = tr('Kayıt yazılamadı. İlerlemen bu sekmede kalacak.',
      'Unable to save. Progress will stay in this tab.')
  }
  function save() {
    sessions[slot] = c
    try { error = !saveSlot(localStorage, slot, c, c.revision > 0) } catch { error = true }
    if (error) unsaved.add(slot)
    else unsaved.delete(slot)
    warning()
  }
  function reset(view, caption) {
    walk.stop()
    screen = view
    $('journey').dataset.page = view
    page.replaceChildren()
    actions.replaceChildren()
    $('angles').replaceChildren()
    $('storyBack').textContent = view === 'slots' ? tr('‹ Ana ekran', '‹ Main menu') : tr('‹ Geri', '‹ Back')
    $('language').textContent = english ? 'TR' : 'EN'
    stamp.textContent = caption
    page.scrollTop = 0
    scene.angle = 0
    scene.location = ({
      street: 'street', pier: 'pier', teams: 'bay', finish: 'square',
    })[view] ?? 'home'
    const art = $('art')
    art.querySelector('.active')?.classList.remove('active')
    if (view !== 'walk') $('art-' + scene.location).classList.add('active')
    $(view === 'walk' ? 'life' : 'book').append($('saveWarning'))
    scene.bite = false
    if (view !== 'street') {
      scene.practice = null
      simClock.reset()
      nextPass = false
    }
    if (view !== 'pier') fishing = null
    warning()
  }
  function slots(message = '', startIfEmpty = false) {
    deleting = null
    for (let i = 0; i < sessions.length; i++) {
      if (unsaved.has(i)) continue
      try { sessions[i] = loadSlot(localStorage, i) } catch { error = true }
    }
    if (startIfEmpty && !sessions.some(Boolean)) return edit(0)
    reset('slots', tr('Yaz  ·  İlk hafta', 'Summer  ·  Week one'))
    heading(tr('Kariyer', 'Career'))
    if (message) note(message, 'warning').setAttribute('role', 'alert')
    else note(tr('Kendi futbolcunla Yelburnu’nda yedi yaz günü.', 'Seven summer days in Yelburnu with your own player.'))
    scene.profile = sessions.find(Boolean)?.profile ?? starter
    const list = add(page, 'div', '', 'slotList')
    for (const [i, saved] of sessions.entries()) {
      if (!saved) {
        button(list, '+  ' + tr('Yeni kariyer', 'New career') + '  ·  ' + (i + 1), () => edit(i), 'choice emptySlot')
        continue
      }
      const load = button(list, '', () => {
        slot = i
        c = saved
        error = unsaved.has(i)
        show()
      }, 'choice')
      const details = add(load, 'span')
      add(details, 'b', saved.profile.name)
      add(details, 'small', day(saved) + ' ' + clock(saved) + '  ·  ' + saved.money + ' ' + tr('akçe', 'coins'))
      const next = saved.page === 'finish' ? tr('Hafta tamamlandı', 'Week complete') :
        saved.page === 'evening' ? tr('Ev · Uyku', 'Home · Sleep') :
        saved.page === 'tailor' ? tr('Selma’nın atölyesi','Selma’s tailor shop') :
        saved.page === 'diner' ? tr('Hande’nin lokantası','Hande’s diner') :
        saved.page === 'match' ? tr('Maça devam et', 'Continue match') :
        saved.fixture ? tr('Maç beklemede', 'Match on hold') : tr('Maç 18.00', 'Match at 18.00')
      add(details, 'small', next)
      const remove = button(list, tr('Sil', 'Delete'), () => {
        deleting = { i, saved }
        confirmDelete()
      }, 'deleteSlot')
      remove.setAttribute('aria-label', tr((i + 1) + '. kariyeri sil', 'Delete career ' + (i + 1)))
    }
    main(tr('Ana ekrana dön', 'Main menu'), exit)
  }
  function confirmDelete() {
    const { i, saved } = deleting
    reset('delete', tr('Kariyer', 'Career') + '  ·  ' + (i + 1))
    scene.profile = saved.profile
    heading(tr('Kariyeri sil?', 'Delete career?'))
    note(saved.profile.name + '  ·  ' + day(saved) + ' ' + clock(saved), 'squad')
    note(tr('Bu kariyerin ilerlemesi, sektirme rekoru ve yedeği kalıcı olarak silinecek. Diğer kayıtlar korunacak.',
      'All progress, the keep-up record and the backup for this career will be permanently deleted. Other saves will stay intact.'))
    const cancel = button(actions, tr('Vazgeç', 'Cancel'), () => slots(), 'primary')
    button(actions, tr('Kalıcı olarak sil', 'Delete permanently'), () => {
      try {
        if (!deleteSlot(localStorage, i, saved)) {
          return slots(tr('Kayıt başka bir sekmede değişti. Silinmedi.', 'This save changed in another tab. It was not deleted.'))
        }
      } catch {
        return slots(tr('Kayıt silinemedi. Tarayıcının depolama iznini kontrol et.',
          'Could not delete the save. Check browser storage access.'))
      }
      sessions[i] = null
      unsaved.delete(i)
      if (slot === i) c = null
      error = unsaved.size > 0
      slots()
    }, 'confirmDelete')
    cancel.focus({ preventScroll: true })
  }
  function open() {
    slots('', true)
  }
  function edit(i, mirror = false) {
    slot = i
    changing = mirror
    draft = { ...(mirror ? c.profile : starter) }
    tab = mirror ? 1 : 0
    editor()
  }
  function editor() {
    const angle = screen === 'editor' ? scene.angle : 0
    reset('editor', tr('Yelburnu  ·  14 yaş', 'Yelburnu  ·  Age 14'))
    scene.profile = draft
    scene.angle = angle
    const setAngle = (n) => {
      scene.angle = n
      for (const [i, b] of [...$('angles').children].entries()) b.setAttribute('aria-pressed', i === n)
    }
    tr(['Ön', 'Yan', 'Arka', 'Koşu'], ['Front', 'Side', 'Back', 'Run']).forEach((s, i) =>
      button($('angles'), s, () => setAngle(i)))
    setAngle(angle)
    heading(changing ? tr('Ayna', 'Mirror') : tr('Futbolcunu yarat', 'Create your player'))
    if (!changing) {
      const tabs = add(page, 'div')
      tabs.id = 'storyTabs'
      tr(['Kimlik', 'Görünüş', 'Futbol'], ['Identity', 'Looks', 'Football']).forEach((s, i) => {
        const b = button(tabs, s, () => { tab = i; editor() })
        b.setAttribute('aria-pressed', i === tab)
      })
    }
    function options(key, title, items, colors) {
      label(title)
      const wrap = add(page, 'div', '', 'options')
      wrap.dataset.field = key
      items.forEach((value, i) => {
        const b = button(wrap, colors ? '' : value, () => {
          draft[key] = i
          if (key === 'kit') delete draft.casualKit
          for (const item of wrap.children) item.setAttribute('aria-pressed', item === b)
          if (key === 'style') $('suggestion').textContent = advice()
          if (key === 'cut' && i === 1) setAngle(1)
        })
        b.setAttribute('aria-pressed', draft[key] === i)
        if (colors) {
          b.title = value
          b.setAttribute('aria-label', value)
          add(b, 'span', '', 'swatch').style.background = colors[i]
        }
      })
    }
    function field(key, title) {
      const el = add(add(page, 'label', title), 'input')
      el.id = 'player-' + key
      el.value = draft[key]
      el.autocomplete = 'off'
      el.maxLength = 100
      el.oninput = () => {
        if (key === 'shirt') setAngle(2)
        if (key === 'name' && draft.shirt === draft.name.toLocaleUpperCase('tr')) {
          draft.shirt = el.value.toLocaleUpperCase('tr')
          $('player-shirt').value = draft.shirt
        }
        draft[key] = el.value
        validate()
      }
    }
    function validate() {
      for (const key of ['name', 'shirt']) {
        $('player-' + key)?.setAttribute('aria-invalid', !validName(draft[key]))
      }
      const valid = validProfile(draft)
      $('storyNext').disabled = !valid
      $('formHelp').textContent = !valid ? tr('Ad ve forma adı 1–18 harf veya rakam içermeli.',
        'Use 1–18 characters for both names.') :
        tr('Sırtta', 'On shirt') + '  ·  ' + shirtPrint(draft.shirt) + '  ' + draft.number
      $('formHelp').className = valid ? 'readout' : 'warning'
    }
    function advice() {
      return tr(['Asya’yla pas verip boşluğa koş.', 'Savunmanın arkasına koşup pas iste.', 'Şutu köşeye yöneltip bırak.'],
        ['Play a one-two with Asya.', 'Run into space and call for a pass.', 'Aim for a corner before releasing your shot.'])[draft.style]
    }
    if (tab === 0) {
      field('name', tr('Adın', 'Name'))
      field('shirt', tr('Forma adı', 'Shirt name'))
      const number = add(add(page, 'label', tr('Forma numarası', 'Squad number')), 'select')
      number.id = 'player-number'
      for (let i = 1; i <= 99; i++) if (i !== 7 && i !== 8) number.add(new Option(i, i))
      number.value = draft.number
      number.onchange = () => { draft.number = Number(number.value); validate(); setAngle(2) }
      options('gender', tr('Karakter', 'Player'), tr(['Kız', 'Erkek'], ['Girl', 'Boy']))
    } else if (tab === 1) {
      options('cut', tr('Saç biçimi', 'Hairstyle'), tr(['Kısa', 'Toplu', 'Kıvırcık'], ['Short', 'Ponytail', 'Curls']))
      options('hair', tr('Saç rengi', 'Hair'), tr(['Siyah', 'Kahve', 'Bakır', 'Sarı'], ['Black','Brown','Copper','Blond']), looks.hair)
      options('kit', tr('Forma', 'Shirt'), tr(['Petrol', 'Yeşil', 'Mavi'], ['Teal','Green','Blue']), looks.kit)
      options('band', tr('Aksesuar', 'Accessory'), tr(['Yok', 'Saç bandı', 'Bileklik'], ['None','Headband','Wristbands']))
      if (!changing) {
        options('skin', tr('Ten', 'Skin'), tr(['Açık','Buğday','Esmer','Koyu'], ['Fair','Tan','Brown','Deep']), looks.skin)
        options('face', tr('Yüz', 'Face'), tr(['Yuvarlak','Oval'], ['Round','Oval']))
        options('eyes', tr('Gözler', 'Eyes'), tr(['Kahve','Yeşil','Mavi'], ['Brown','Green','Blue']), looks.eyes)
        options('brows', tr('Kaş', 'Brows'), tr(['İnce','Kalın'], ['Fine','Bold']))
        options('nose', tr('Burun', 'Nose'), tr(['Küçük','Geniş'], ['Small','Wide']))
        options('freckles', tr('Çil', 'Freckles'), tr(['Yok','Var'], ['Off','On']))
      }
    } else {
      options('foot', tr('Baskın ayak', 'Strong foot'), tr(['Sağ','Sol'], ['Right','Left']))
      options('style', tr('Oyun tarzı', 'Play style'), tr(['Oyun kurucu','Koşucu','Bitirici'], ['Playmaker','Runner','Finisher']))
      note(advice(), 'quote').id = 'suggestion'
      note(tr('Tarzın yalnızca çalışma önerini değiştirir. Her beceriyi geliştirebilirsin.',
        'Your style changes your training suggestion. You can develop any skill.'))
    }
    add(page, 'div').id = 'formHelp'
    main(changing ? tr('Kaydet','Save') : tab === 2 ? tr('İlk güne başla', 'Start day one') : tr('Devam', 'Next'), () => {
      if (changing) c.profile = { ...draft }
      else if (tab < 2) { tab++; editor(); return }
      else c = createCareer(draft, crypto.randomUUID())
      save()
      show()
      if (!changing) { tone(106, 0.11); tone(164, 0.09, 0.2) }
    })
    validate()
  }
  function advance(action) {
    if (!act(c, action)) return
    save()
    show()
  }
  function leave(m, abandon = false) {
    const left = abandon ? act(c, 'abandon') : leavePitch(c, m)
    if (!left) return false
    save()
    return true
  }
  function suspend(m) {
    if (checkpoint(c, m)) save()
    return !error
  }
  function finish(m) {
    if (recordMatch(c, m)) save()
    return c.invited
  }
  function witness(report) {
    if (!report) return tr('Dün altıncıyı bekledik. Bu akşam 18.00’de yine sahadayız.',
      'We waited for our sixth player yesterday. We’re back on the pitch at 18.00.')
    if (report.toAsya) return tr('Dün bana verdiğin pası hatırladın mı? İki tık duyunca yine koşacağım.',
      'Remember your pass to me yesterday? Two taps and I’ll make that run again.')
    if (report.recoveries) return tr('Dünkü maçta topu kazandığın anı gördüm. Bugün de rakibin pas yolunu kapatalım.',
      'I saw you win the ball yesterday. Let’s close those passing lanes again today.')
    if (report.runs) return tr('Dün boşluğa kaçtığını gördüm. Bugün sana daha erken bakacağım.',
      'I saw you run into space yesterday. Today I’ll look for you earlier.')
    if (report.goals) return tr('Dünkü golün hâlâ aklımda. Aynı köşeyi bir daha dener misin?',
      'I keep thinking about your goal yesterday. Fancy trying that corner again?')
    return tr('Dün maç ', 'Yesterday it ended ') + report.score.join(' – ') +
      tr(' bitti. Bugün iki tık duyunca bana bak.', '. Look for me when you hear two taps today.')
  }
  function show() {
    if (c.page === 'match') {
      walk.stop()
      return launch(newFixture(c), c.profile, !!c.fixture)
    }
    reset(roaming(c) ? 'walk' : c.page, day(c) + '  ·  ' + clock(c))
    scene.profile = c.profile
    if(roaming(c)) return walk.start(c)
    add(page, 'small', tr('YAZ  ·  ', 'SUMMER  ·  ') + c.day + ' / 7')
    const pick = (action, name) => choice(name, () => advance(action))
    const next = (action, name) => main(name, () => advance(action))
    const coin = tr('akçe', 'coins')
    const bag = () => note(c.money + ' ' + coin + '   ·   ' + c.fish + tr(' kefal', ' mullet') +
      '   ·   ' + c.tomatoes + tr(' domates', ' tomato'), 'readout')
    function vitals() {
      const row = add(page, 'div', '', 'vitals')
      const items = [
        [tr('Enerji', 'Energy'), c.energy, '#127669'],
        [tr('Tokluk', 'Food'), c.food, '#d9891a'],
        [tr('Su', 'Water'), c.water, '#227dac'],
      ]
      for (const [name, value, color] of items) {
        const meter = add(row, 'span', name + ' ')
        add(meter, 'b', value)
        const track = add(meter, 'i')
        track.style.setProperty('--value', value + '%')
        track.style.setProperty('--color', value < 25 ? '#cb4323' : color)
      }
    }
    if (c.page === 'street') {
      scene.signal = c.passes < 3 ? 0 : 1
      scene.practice ??= new Street()
      heading(tr('İki tık', 'Two taps') + '  ·  ' + c.passes + ' / 3')
      dialogue('asya', 'Asya', tr('İki kere işaret verince bana pas at. Maçta hemen boşluğa koş, geri vereyim!',
        'When I signal twice, pass to me. In the match, run into space and I’ll play it back!'))
      if (c.passes < 3) {
        pick('leave', tr('Çalışmayı atla', 'Skip drill'))
        main(tr('Pas ver', 'Pass') + '  ·  ' + passKey(), () => {
          if (scene.practice.ready && !nextPass) {
            nextPass = true
            $('storyNext').disabled = true
            tone(142, 0.11, 0.09)
          }
        }).disabled = !scene.practice.ready || nextPass
        tone(820, 0.09)
        tone(900, 0.09, 0.2)
      } else next('leave', tr('Sokağa dön', 'Back to street'))
    } else if (c.page === 'pier') {
      heading(tr('Balıkçı iskelesi', 'Fishing pier'))
      if (fishing) {
        label('Deniz  ·  07.00 – 17.00')
        note(tr('Şamandıra batınca çek. Beyaz çizgiyi ortada tutmak için basıp bırak.',
          'Pull when the float dips. Press and release to keep the white mark in the middle.'))
        const track = add(page, 'div', '', 'line')
        add(track, 'i').id = 'lineMark'
        note('', 'readout').id = 'fishStatus'
        const reel = main(tr('Çek', 'Reel in') + '  ·  ' + passKey(), () => {})
        reel.onpointerdown = (e) => { reel.setPointerCapture(e.pointerId); throwing = true }
        reel.onlostpointercapture = () => { throwing = false }
        choice(tr('Oltayı kaldır', 'Put rod away'), () => { fishing = null; show() })
      } else {
        dialogue('deniz', 'Deniz  ·  07.00 – 17.00', tr('Kefali kıyıdaki tezgâhıma getir, 30 akçeye alırım. İstersen eve götürüp domatesle pişir.',
          'Bring a mullet to my stall on shore for 30 coins, or take it home and bake it with a tomato.'))
        bag()
        const startFishing = (easy) => {
          throwing = false
          fishing = { easy, age: 0, tension: 0.4, progress: 0 }
          show()
        }
        const closed = c.minute + 20 > 1020
        choice(tr('Olta at  ·  20 dk', 'Cast  ·  20 min'), () => startFishing(false)).disabled = closed
        choice(tr('Yardımlı av  ·  Basılı tut', 'Assisted  ·  Hold to catch'), () => startFishing(true)).disabled = closed
        next('square', tr('İskeleye dön', 'Back to pier'))
      }
    } else if (c.page === 'teams') {
      heading(tr('İki taş, altı oyuncu', 'Two stones, six players'))
      note('YEL  ·  ' + c.profile.name + ', Asya, Rüzgâr', 'squad')
      note('TAŞ  ·  Ekin, Poyraz, Duru', 'squad')
      dialogue('leyla', 'Leyla Hoca', tr('Gol atman şart değil. Topsuzken nereye koştuğunu da izleyeceğim.',
        'You don’t need a goal. I’ll be watching your runs off the ball too.'))
      vitals()
      if (recovery(c) < 1) note(tr('Dayanıklılık dolumu ', 'Stamina recovery ') +
        '−' + Math.round(100 * (1 - recovery(c))) + '%', 'warning')
      choice(tr('Bugünkü maçı kaçır', 'Miss today’s match'), () => {
        actions.replaceChildren()
        button(actions, tr('Vazgeç', 'Cancel'), show)
        next('miss', tr('Eve dön', 'Go home'))
      })
      next('start', tr('Maça çık  ·  18.00', 'Kick off  ·  18.00'))
    } else if (c.page === 'finish') {
      heading(tr('İlk yaz haftan', 'Your first summer week'))
      note(c.invited ? tr('Belediye denemesi için davet aldın.', 'You earned a trial invitation.') :
        tr('Meydandaki açık maçlar yeni bir deneme fırsatı.', 'Open games in the square are another way to earn a trial.'))
      for (const game of c.history)
        note(day(game) + '  ·  ' + game.score.join(' – ') + '  ·  ' + game.grade.toFixed(1) + '/100', 'readout')
      bag()
      main(tr('Ana ekran', 'Main menu'), exit)
    }
  }
  function fish(dt) {
    const f = fishing
    f.age += dt
    if (f.age >= 1 && !scene.bite) {
      scene.bite = true
      tone(580, 0.15)
    }
    if (scene.bite) {
      if (f.easy) f.tension = 0.5
      else f.tension += dt * (throwing ? 0.61 : -0.4)
      if (throwing && f.tension >= 0.29 && f.tension <= 0.71) f.progress += dt
      if (f.progress >= 1.25 || f.tension < 0 || f.tension > 1 || f.age > 12) {
        const success = f.progress >= 1.25
        fishing = null
        throwing = false
        if (success) advance('catch')
        else show()
        note(success ? tr('Kefal çantanda!', 'Mullet caught!') : tr('Kaçtı. Yeni yem ücretsiz.', 'It escaped. Extra bait is free.'), 'quote')
        tone(success ? 770 : 144, 0.18)
        return
      }
    }
    $('lineMark').style.left = 100 * f.tension + '%'
    $('fishStatus').textContent = !scene.bite ? tr('Şamandırayı izle…','Watch the float…') :
      (f.tension > 0.66 ? tr('Gevşet','Release') : tr('Çek','Pull')) + '  ·  ' + Math.floor(80 * f.progress) + '%'
  }
  function tick(dt,pad) {
    if (document.hidden) return
    if (!reduced() || scene.angle === 3) scene.time += dt
    if (scene.life) return walk.tick(dt, pad)
    if (screen === 'street') scene.signal += dt
    if (screen === 'street' && (nextPass || !scene.practice.ready)) {
      const steps = simClock.advance(dt)
      for (let i = 0; i < steps; i++) {
        const arrived = scene.practice.practice(nextPass)
        nextPass = false
        if (arrived) {
          advance('pass')
          break
        }
      }
    } else if (fishing) fish(dt)
  }
  function back() {
    if(scene.life?.fitting)return walk.closeFitting(false)
    if(scene.life?.reading)return walk.toggleRecipe()
    if(scene.life?.overview)return walk.toggleMap()
    walk.blur()
    nextPass = throwing = false
    if (screen === 'slots') exit()
    else if (screen === 'editor' && changing) show()
    else if (screen === 'editor' && !sessions.some(Boolean)) exit()
    else if (fishing) { fishing = null; show() }
    else if(screen==='pier'||screen==='street')advance(screen==='pier'?'square':'leave')
    else slots()
  }
  const walk=explore({scene,tr,day,clock,save,show,mirror:()=>edit(slot,true),tone,reduced,townKey,witness})
  $('lifeBack').onclick=back
  $('lifeLang').onclick=()=>$('language').click()
  $('storyBack').onclick = back
  $('language').onclick = () => {
    english = !english
    $('journey').lang = english ? 'en' : 'tr'
    if (screen === 'editor') editor()
    else if (screen === 'slots') slots()
    else if (screen === 'delete') confirmDelete()
    else show()
  }
  function control(key, down) {
    if (key === 'back' && down) back()
    if(key==='juggle' && scene.life){walk.juggle(down);return true}
    if (key === 'square' && scene.life && down) return walk.kick()
    if (key === 'pass' && scene.life) {
      if(down) walk.interact()
      return true
    }
    if (key === 'pass' && screen === 'street') {
      if (down) $('storyNext')?.click()
      return true
    }
    if (key === 'pass' && fishing) {
      throwing = down
      return true
    }
    return false
  }
  return { key:walk.key, blur:walk.blur, scene, open, tick, show, finish, suspend, leave, control, back }
}
