import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
const url = pathToFileURL('dist/Yildiz-Krampon.html').href,
  errors = []
await mkdir('tests/evidence', { recursive: true })
async function open(width, height, touch = false) {
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (r) => {
    if (r.url().startsWith('http')) errors.push(r.url())
  })
  await p.addInitScript(() => {
    let pending = [],
      now = 0
    window.requestAnimationFrame = (cb) => pending.push(cb)
    window.advance = (n = 1, ms = 1000 / 60) => {
      now ||= performance.now()
      for (let i = 0; i < n; i++) {
        const batch = pending
        pending = []
        now += ms
        for (const cb of batch) cb(now)
      }
    }
  })
  await p.goto(url)
  await p.evaluate(() => advance())
  return p
}
const shot = (p, name) => p.screenshot({ path: 'tests/evidence/' + name + '.jpg', quality: 91 })
const click = (p, sel) => p.locator(sel).evaluate((el) => el.click())
try {
  const guard = await open(1280, 720)
  await click(guard, '#start')
  await guard.keyboard.down('ArrowRight')
  await guard.evaluate(() => advance(10, 100))
  await guard.keyboard.up('ArrowRight')
  await guard.keyboard.down('r')
  await guard.evaluate(() => advance(6, 100))
  assert.equal(await guard.innerText('#me'), 'Top saklama')
  assert.ok(await guard.isVisible('#me'))
  await shot(guard, 'top-saklama')
  await guard.evaluate(() => advance(2, 100))
  assert.equal(await guard.innerText('#me'), 'Top açık')
  await guard.keyboard.up('r')
  await guard.evaluate(() => advance(1, 50))
  assert.equal(await guard.innerText('#me'), 'SEN')
  await guard.close()
  for (const [key, label] of [
    ['Space', 'Gelişine şut'],
    ['q', 'Tek pas'],
    ['e', 'Kontrol et'],
    ['touch', 'Gelişine şut'],
    ['pad', 'Tek pas'],
  ]) {
    const p = key === 'touch' ? await open(844, 390, true) : await open(1200, 680)
    await click(p, '#start')
    await p.keyboard.press('q')
    await p.evaluate(() => advance(2, 100))
    await p.keyboard.down('ArrowRight')
    await p.evaluate(() => advance(4, 100))
    await p.keyboard.press('q')
    await p.evaluate(() => advance(4, 100))
    assert.match(await p.innerText('#tips'), /Tek pas.*Gelişine şut/)
    if (key === 'touch') {
      const button = p.locator('[data-key="shoot"]')
      assert.equal(await button.innerText(), 'Gelişine')
      const box = await button.boundingBox()
      await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
    } else if (key === 'pad') {
      await p.evaluate(() => {
        const buttons = Array.from({ length: 16 }, (_, n) => ({ pressed: n === 0 }))
        navigator.getGamepads = () => [{ axes: [0, 0], buttons }]
      })
    } else await p.keyboard.press(key === 'e' ? 'Space' : key)
    await p.evaluate(() => advance(1, 100))
    assert.ok(await p.isVisible('#aim'))
    assert.match(await p.innerText('#tips'), key === 'pad' ? /LT.*Kontrol et/ : /E.*Kontrol et/)
    if (key === 'e') {
      await p.keyboard.press('e')
      await p.evaluate(() => advance())
      assert.ok(await p.isHidden('#aim'))
    } else {
      assert.equal(await p.innerText('#aim'), label)
      if (key === 'Space') await shot(p, 'gelisine')
    }
    await p.evaluate(() => advance(3, 100))
    if (key === 'e') assert.match(await p.innerText('#tips'), /Pas.*Şut.*Orta/)
    else assert.equal(await p.innerText('#notice'), label)
    await p.close()
  }
  console.log('Gelişine şut, tek pas ve E ile vuruştan vazgeçme doğrulandı')
  const demo = await open(960, 540)
  await click(demo, '#start')
  await demo.evaluate(() => advance(2, 100))
  const stamp = await demo.innerText('#clock')
  await demo.keyboard.press('Escape')
  await demo.getByText('Hareketleri izle').evaluate((el) => el.click())
  for (const [name, label, tick] of [
    ['ayakta', 'Ayakta müdahale', 16],
    ['kayma', 'Kayarak müdahale', 22],
    ['omuz', 'Omuz mücadelesi', 18],
    ['kafa', 'Kafa vuruşu', 23],
    ['rovesata', 'Röveşata', 32],
    ['vole', 'Vole', 21],
    ['saklama', 'Top saklama', 36],
    ['makas', 'Makas', 15],
    ['taban', 'Taban çekişi', 19],
    ['rulet', 'Rulet', 25],
    ['sut-calimi', 'Şut çalımı', 15],
  ]) {
    assert.equal(await demo.innerText('#moveName'), label)
    await demo.evaluate((n) => advance(8, ((n - 0.5) * 1000) / (8 * 23)), tick)
    await shot(demo, name)
    await demo.evaluate(() => advance(9, 125))
    await demo.keyboard.press('ArrowRight')
  }
  await click(demo, '#exitMoves')
  await demo.keyboard.press('Escape')
  await demo.evaluate(() => advance())
  assert.equal(await demo.innerText('#clock'), stamp)
  await demo.close()
  console.log(
    'R ile top saklama, on bir yakın plan hareket ve maç saatini koruyarak geri dönüş doğrulandı',
  )
  for (const label of ['Röveşata', 'Kafa vuruşu', 'Vole']) {
    const p = await open(1100, 680)
    await click(p, '#start')
    await p.keyboard.press('q')
    await p.evaluate(() => advance(2, 100))
    await p.keyboard.down('ArrowRight')
    await p.evaluate(() => advance(2, 100))
    await p.keyboard.press('d')
    await p.evaluate(() => advance(1, 100))
    if (label === 'Vole') await p.keyboard.press('d')
    await p.evaluate(() => advance(2, 100))
    await p.keyboard.up('ArrowRight')
    await p.evaluate(() => advance(3, 100))
    assert.match(await p.innerText('#tips'), /F \+ Space.*Röveşata/)
    if (label === 'Röveşata') await p.keyboard.down('f')
    await p.keyboard.press('Space')
    if (label === 'Röveşata') await p.keyboard.up('f')
    await p.evaluate(() => advance(5, 100))
    assert.equal(await p.innerText('#notice'), label)
    await p.close()
  }
  console.log('Asya’nın ortasına Space ile kafa ve vole, F + Space ile röveşata doğrulandı')
  const stationary = []
  for (const key of ['Space', 'd']) {
    const page = await open(1080, 640)
    await click(page, '#start')
    await page.keyboard.down(key)
    await page.evaluate(() => advance(3, 100))
    assert.ok(await page.isVisible('#power'))
    stationary.push(await page.locator('#me').evaluate((el) => el.style.left))
    await page.keyboard.up(key)
    await page.evaluate(() => advance(3, 100))
    assert.ok(await page.isHidden('#power'))
    assert.match(await page.innerText('#tips'), key === 'd' ? /Kafa|Vole/ : /Çağır/)
    await page.close()
  }
  assert.equal(stationary[0], stationary[1], 'D orta hazırlığında sağa hareket ettirmemeli')
  console.log('Space ve D ile güç doldurma, vuruş ve hareketsiz orta kontrol edildi')
  const attack = await open(1280, 720)
  await click(attack, '#start')
  await attack.keyboard.down('ArrowRight')
  await attack.keyboard.down('ArrowDown')
  await attack.evaluate(() => advance(5, 100))
  await shot(attack, 'pas')
  const beforeCharge = await attack.locator('#me').evaluate((el) => parseFloat(el.style.left))
  await attack.keyboard.down('Space')
  await attack.evaluate(() => advance(3, 100))
  assert.ok((await attack.locator('#me').evaluate((el) => parseFloat(el.style.left))) > beforeCharge)
  assert.match(await attack.innerText('#aim'), /Şut/)
  assert.ok(await attack.isVisible('#aim'))
  await shot(attack, 'sut')
  await attack.keyboard.up('Space')
  await attack.keyboard.up('ArrowRight')
  await attack.evaluate(() => advance(1, 100))
  await attack.keyboard.up('ArrowDown')
  await attack.evaluate(() => advance(3, 100))
  assert.match(await attack.innerText('#goals'), /0\s*–\s*0/)
  assert.match(await attack.innerText('#notice'), /Duru · Blok/)
  await attack.close()
  console.log('Çapraz koşu sonrası köşeye şutu Duru blokladı')
  for (const [key, label, run] of [
    ['e', 'Makas', 6],
    ['z', 'Taban çekişi', 6],
    ['x', 'Rulet', 8],
    ['e', 'Şut çalımı', 7],
  ]) {
    const p = await open(1280, 720)
    await click(p, '#start')
    await p.keyboard.down('Shift')
    await p.keyboard.down('ArrowRight')
    const fake = label === 'Şut çalımı'
    await p.evaluate((n) => advance(n, 100), fake ? run - 1 : run)
    if (fake) {
      await p.keyboard.down('Space')
      await p.evaluate(() => advance(1, 100))
      assert.match(await p.innerText('#tips'), /Şut çalımı.*Space.*E/)
    }
    await p.keyboard.down('ArrowUp')
    await p.keyboard.press(key)
    await p.evaluate(() => advance(1, 100))
    await p.keyboard.up('ArrowUp')
    assert.equal(await p.innerText('#me'), label)
    if (fake) {
      await p.keyboard.up('Space')
      assert.ok(await p.isHidden('#power'))
      await shot(p, 'sut-calimi-mac')
    }
    await p.evaluate(() => advance(5, 100))
    await p.keyboard.down('Space')
    await p.evaluate(() => advance(1, 100))
    await p.keyboard.up('ArrowRight')
    await p.keyboard.down('ArrowDown')
    await p.keyboard.up('Space')
    await p.evaluate(() => advance(1, 100))
    await p.keyboard.up('ArrowDown')
    await p.keyboard.down('ArrowRight')
    await p.evaluate(() => advance(7, 100))
    assert.match(await p.innerText('#goals'), /1\s*–\s*0/, label)
    assert.match(await p.innerText('#notice'), /GOL!\s+Sen/)
    if (key === 'x') await shot(p, 'gol')
    await p.evaluate(() => advance(10, 100))
    assert.match(await p.innerText('#goals'), /1\s*–\s*0/)
    await p.close()
  }
  console.log('Dört çalımın ardından köşeye şut ve tek gol kaydı doğrulandı')
  const longShot = await open(1080, 640)
  await click(longShot, '#start')
  await longShot.keyboard.down('Space')
  await longShot.evaluate(() => advance(7, 100))
  await longShot.keyboard.up('Space')
  await longShot.evaluate(() => advance(7, 100))
  assert.match(await longShot.innerText('#notice'), /Ekin · Blok/)
  assert.match(await longShot.innerText('#goals'), /0\s*–\s*0/)
  await shot(longShot, 'santra')
  await longShot.close()
  for (const corner of [false, true]) {
    const restart = await open(1280, 720)
    await click(restart, '#start')
    await restart.keyboard.down('Shift')
    await restart.keyboard.down('ArrowDown')
    if (corner) {
      await restart.keyboard.down('ArrowLeft')
      await restart.evaluate(() => advance(5, 100))
      await restart.keyboard.up('ArrowDown')
      await restart.evaluate(() => advance(14, 100))
      await restart.keyboard.up('ArrowLeft')
    } else {
      await restart.evaluate(() => advance(12, 100))
      await restart.keyboard.up('ArrowDown')
    }
    await restart.keyboard.up('Shift')
    await restart.evaluate(() => advance(6, 100))
    assert.ok(await restart.isVisible('#restart'))
    assert.equal(
      await restart.innerText('#restartLabel'),
      (corner ? 'Korner' : 'Taç') + ' · Pozisyon al',
    )
    const clock = await restart.innerText('#clock')
    const before = await restart.locator('#me').evaluate((el) => parseFloat(el.style.left))
    await restart.keyboard.down('ArrowRight')
    await restart.evaluate(() => advance(4, 100))
    await restart.keyboard.up('ArrowRight')
    assert.ok((await restart.locator('#me').evaluate((el) => parseFloat(el.style.left))) > before)
    assert.equal(await restart.innerText('#clock'), clock)
    await shot(restart, corner ? 'korner' : 'tac')
    await restart.evaluate(() => advance(13, 100))
    assert.ok(await restart.isHidden('#restart'))
    await restart.close()
  }
  console.log('Santrada blok, taç ve kornerde vuruş öncesi savunma hareketi doğrulandı')
  const p = await open(1366, 768)
  await shot(p, 'baslangic')
  await click(p, '#help')
  assert.match(await p.innerText('#panel'), /Asya/)
  await p.keyboard.press('Escape')
  await p.keyboard.press('Enter')
  await p.evaluate(() => advance(1, 20))
  assert.deepEqual(await p.locator('#tips kbd').allTextContents(), [
    '← ↑ ↓ →',
    'Q',
    'Space',
    'D',
    'R',
    'E',
    'Z',
    'X',
  ])
  await p.keyboard.press('q')
  await p.evaluate(() => advance(3, 75))
  assert.match(await p.innerText('#tips'), /Çağır/)

  assert.equal(await p.isVisible('#cue'), true)
  await shot(p, 'iki-tik')
  const beforeRun = await p.locator('#me').evaluate((el) => parseFloat(el.style.left))
  await p.keyboard.down('ArrowRight')
  await p.evaluate(() => advance(5, 130))
  await p.keyboard.up('ArrowRight')
  assert.ok((await p.locator('#me').evaluate((el) => parseFloat(el.style.left))) > beforeRun)
  await p.keyboard.press('Escape')
  assert.equal(await p.isVisible('#overlay'), true)
  const paused = await p.innerText('#clock')
  await p.evaluate(() => advance(2, 200))
  assert.equal(await p.innerText('#clock'), paused)
  await click(p, '#panel button:nth-child(3)')
  await click(p, '[data-opt="wide"]')
  for (const [action, key] of Object.entries({ pass: 'Q', shoot: 'Space', cross: 'D', skill: 'E' }))
    assert.equal(await p.innerText('[data-bind="' + action + '"]'), key)
  await click(p, '[data-bind="cross"]')
  await p.keyboard.press('a')
  await click(p, '[data-bind="cross"]')
  await p.keyboard.press('d')
  assert.equal(await p.innerText('[data-bind="cross"]'), 'D')
  await click(p, '[data-bind="pass"]')
  await p.keyboard.press('f')
  assert.equal(await p.innerText('[data-bind="pass"]'), 'F')
  await p.keyboard.press('Escape')
  await p.evaluate(() => advance(3, 250))
  console.log('Klavye, tuş değiştirme, işaret, menü ve duraklatma çalıştı')
  const mobile = await open(844, 390, true)
  await click(mobile, '#start')
  await mobile.evaluate(() => advance(1, 100))
  const area = await mobile.locator('#stick').boundingBox()
  const cmd = await mobile.locator('[data-key="shoot"]').boundingBox()
  const cdp = await mobile.context().newCDPSession(mobile)
  const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  const protect = mobile.locator('[data-key="shoulder"]')
  const rollButton = await mobile.locator('[data-key="roll"]').boundingBox()
  const spinButton = await mobile.locator('[data-key="roulette"]').boundingBox()
  assert.ok(rollButton && spinButton && rollButton.width >= 48 && spinButton.width >= 48)
  assert.equal(await protect.innerText(), 'Sakla')
  const hold = await protect.boundingBox()
  await touch('touchStart', [{ x: hold.x + 26, y: hold.y + 26, id: 0 }])
  await mobile.evaluate(() => advance(2, 100))
  assert.equal(await mobile.innerText('#me'), 'Top saklama')
  await touch('touchEnd', [])
  await mobile.evaluate(() => advance(1, 100))
  assert.equal(await mobile.innerText('#me'), 'SEN')
  await mobile.touchscreen.tap(spinButton.x + 25, spinButton.y + 25)
  await mobile.evaluate(() => advance(1, 100))
  assert.equal(await mobile.innerText('#me'), 'Rulet')
  const fingers = [
    { x: area.x + 96, y: area.y + 60, id: 0 },
    { x: cmd.x + 26, y: cmd.y + 25, id: 1 },
  ]
  await touch('touchStart', fingers)
  await mobile.evaluate(() => advance(3, 100))
  assert.ok(await mobile.isVisible('#power'))
  await shot(mobile, 'dokunmatik')
  await touch('touchEnd', [])
  await mobile.evaluate(() => advance(3, 100))
  assert.ok(!(await mobile.isVisible('#power')))
  await mobile.setViewportSize({ width: 390, height: 844 })
  await mobile.waitForTimeout(240)
  await mobile.evaluate(() => advance(3, 40))
  await shot(mobile, 'dikey')
  await mobile.close()
  const feint = await open(844, 390, true)
  await click(feint, '#start')
  await feint.evaluate(() => advance(1, 100))
  const screen = await feint.context().newCDPSession(feint)
  const chargeButton = await feint.locator('[data-key="shoot"]').boundingBox()
  const finger = { x: chargeButton.x + 25, y: chargeButton.y + 25, id: 1 }
  await screen.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [finger] })
  await feint.evaluate(() => advance(1, 100))
  const fakeButton = feint.locator('[data-key="skill"]')
  assert.equal(await fakeButton.innerText(), 'Şut çalımı')
  const rect = await fakeButton.boundingBox()
  await screen.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [finger, { x: rect.x + 25, y: rect.y + 25, id: 2 }],
  })
  await feint.evaluate(() => advance(1, 100))
  await screen.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  assert.equal(await feint.innerText('#me'), 'Şut çalımı')
  assert.ok(await feint.isHidden('#power'))
  await feint.close()
  const pad = await open(960, 540)
  await pad.evaluate(() => {
    const buttons = Array.from({ length: 16 }, (_, i) => ({ pressed: i === 0 }))
    navigator.getGamepads = () => [{ axes: [0.5, 0], buttons }]
    advance(1, 20)
    buttons[0].pressed = false
    advance(2, 25)
    buttons[5].pressed = true
    advance(2, 80)
  })
  assert.equal(await pad.innerText('#me'), 'Top saklama')
  await pad.evaluate(() => {
    const pad = navigator.getGamepads()[0]
    pad.buttons[5].pressed = false
    pad.buttons[14].pressed = true
    advance(2, 60)
  })
  assert.equal(await pad.innerText('#me'), 'Taban çekişi')
  await pad.evaluate(() => {
    navigator.getGamepads()[0].buttons[1].pressed = true
    advance(2, 60)
  })
  assert.equal(await pad.innerText('#me'), 'SEN')
  assert.ok(await pad.isVisible('#power'))
  await pad.evaluate(() => {
    navigator.getGamepads()[0].buttons[9].pressed = true
    advance()
  })
  assert.ok(await pad.isVisible('#overlay'))
  await pad.close()
  console.log('Sanal oyun kolu ile başlangıç, şut ve duraklatma çalıştı')
  console.log('Çoklu dokunma ve dikey görünüm çalıştı')
  await p.setViewportSize({ width: 480, height: 300 })
  for (let half = 1; half <= 2; half++) {
    for (let i = 0; i < 28 && !(await p.isVisible('#overlay')); i++)
      await p.evaluate(() => advance(20, 250))
    await p.setViewportSize({ width: 1100, height: 700 })
    await p.evaluate(() => advance())
    assert.match(await p.innerText('#panel'), half === 1 ? /Devre arası/ : /Maç bitti/)
    await shot(p, half === 1 ? 'devre' : 'sonuc')
    assert.ok(await p.getByText('2. pozisyonu izle').count())
    await p.getByText('1. pozisyonu izle').evaluate((el) => el.click())
    await p.evaluate(() => advance(4, 190))
    assert.ok(await p.isHidden('#overlay'))
    await shot(p, 'tekrar-' + half)
    await p.keyboard.press('Escape')
    await click(p, '#panel .primary')
    await p.setViewportSize({ width: 480, height: 300 })
    console.log(half + '. devre ve tekrar çalıştı')
  }
  await p.evaluate(() => advance())
  assert.equal(await p.innerText('#half'), '1. DEVRE')
  assert.equal(await p.innerText('#clock'), '01:30')
  await p.close()
  const live = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  live.on('pageerror', (e) => errors.push(e.message))
  live.on('request', (r) => {
    if (r.url().startsWith('http')) errors.push(r.url())
  })
  await live.goto(url)
  await live.click('#start')
  await live.keyboard.press('q')
  await live.waitForFunction(() => document.querySelector('#clock').textContent !== '01:30')
  await live.keyboard.press('Escape')
  assert.ok(await live.isVisible('#overlay'))
  await live.getByText('Devam et').click()
  await live.waitForTimeout(350)
  assert.ok(await live.isHidden('#overlay'))
  console.log('Chrome gerçek zamanlı başlatma, pas, duraklatma ve devam akışı tamamlandı')
  await live.close()
  assert.deepEqual(errors, [])
  console.log('Rövanş çalıştı. Ağ isteği ve tarayıcı hatası yok.')
} finally {
  console.log(errors)
  await browser.close()
}
