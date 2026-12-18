import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const hills = process.argv.includes('--hills')
const shopReview = process.argv.includes('--shops')
const streets = process.argv.includes('--streets')
const encounter = process.argv.includes('--encounter')
const artReview = process.argv.includes('--style')
const motion = process.argv.includes('--motion')
const baseline = process.argv.includes('--baseline')
const realtime = process.argv.includes('--realtime')
if (baseline && ((!motion && !realtime) || process.argv.includes('--local')))
  throw new Error('Yedekten karşılaştırma için --motion veya --realtime ile --baseline kullan.')
const version = baseline ? 'once' : 'sonra'
const out = hills
  ? 'tests/evidence/yamac/sonra'
  : realtime && baseline
    ? 'tests/evidence/esnaf/once'
    : shopReview
      ? 'tests/evidence/esnaf/sonra'
      : streets
        ? 'tests/evidence/tabelalar'
        : encounter
          ? 'tests/evidence/karsilasma'
          : artReview || motion
            ? 'tests/evidence/karakter/' + version
            : 'tests/evidence/sokak' + (process.argv.includes('--touch') ? '-touch' : '')
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage({
    viewport: motion ? { width: 804, height: 680 } : { width: 1280, height: 760 },
    hasTouch: process.argv.includes('--touch'),
  })
  const errors = []
  p.on('request', (req) => {
    if (!req.url().startsWith('data:') && !req.isNavigationRequest())
      errors.push('External request ' + req.url())
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 620))
  })
  p.on('pageerror', (e) => {
    console.error(e.message.slice(0, 400))
    errors.push(e.message)
  })
  p.setDefaultTimeout(20000)
  if (!realtime)
    await p.addInitScript(() => {
      let list = [],
        time = 0
      window.requestAnimationFrame = (fn) => list.push(fn)
      window.frame = (ms = 100, count = 1) => {
        for (let i = 0; i < count; i++) {
          const handlers = list
          list = []
          time += ms
          for (const fn of handlers) fn(time)
        }
        return document.getElementById('left').textContent
      }
      window.ready = () => list.length > 0
    })
  const step = (n = 1, dt = 100) => p.evaluate(([n, dt]) => frame(dt, n), [n, dt])
  async function shot(name) {
    const info = await p.evaluate(() => [
      document.getElementById('place').textContent,
      document.getElementById('left').textContent,
    ])
    console.log(name, info)
    await p.screenshot({ path: out + '/' + name + '.jpg', type: 'jpeg', quality: 93 })
  }
  if (process.argv.includes('--regions') || artReview || encounter || streets || shopReview || hills)
    await (await import('./regions.mjs')).setup(p)
  await p.goto(
    process.argv.includes('--local')
      ? 'http://localhost:5200/'
      : pathToFileURL(baseline ? out + '/Yelburnu.html' : 'dist/Yelburnu.html').href,
  )
  if (realtime) {
    await p.waitForFunction(() => document.getElementById('cover').style.opacity === '0')
    await p.waitForTimeout(400)
    await p.keyboard.down('w')
    const data = await p.evaluate(async () => {
      const ctx = document.querySelector('canvas').getContext('webgl2')
      const debug = ctx.getExtension('WEBGL_debug_renderer_info')
      const gpu = debug ? ctx.getParameter(debug.UNMASKED_RENDERER_WEBGL) : 'unknown'
      const start = performance.now()
      let count = 0
      do {
        await new Promise(requestAnimationFrame)
        count++
      } while (performance.now() - start < 4000)
      return { gpu, fps: (1000 * count) / (performance.now() - start) }
    })
    await p.keyboard.up('w')
    await shot('gercek-zaman')
    console.log(data)
    assert.doesNotMatch(await p.innerText('#left'), /100 m/)
  } else {
    await p.waitForFunction(() => ready(), null, { polling: 100 })
    await step(2)
    await p.waitForTimeout(450)
    const walk = async (key, n) => {
      await p.keyboard.down(key)
      await step(n)
      await p.keyboard.up(key)
    }
    if (motion) {
      await mkdir(out + '/frames', { recursive: true })
      await p.evaluate(() => (document.getElementById('hud').style.display = 'none'))
      for (let i = 0; i < 180; i++) {
        if (i === 10) await p.keyboard.down('w')
        if (i === 66) await p.keyboard.down('Shift')
        if (i === 160) {
          await p.keyboard.up('Shift')
          await p.keyboard.up('w')
        }
        const data = await p.evaluate(() => {
          frame(1000 / 30)
          return document.getElementById('view').toDataURL('image/jpeg', 0.94)
        })
        await writeFile(out + '/frames/' + i + '.jpg', Buffer.from(data.split(',')[1], 'base64'))
        if (i % 30 === 0) console.log(i, await p.textContent('#left'))
      }
    } else {
      await shot('ev')
      if (hills) await (await import('./regions.mjs')).hills(p, step, shot)
      else if (shopReview) await (await import('./regions.mjs')).shops(p, step, shot)
      else if (streets) await (await import('./regions.mjs')).streets(p, step, shot)
      else if (encounter) await (await import('./regions.mjs')).encounter(p, step, shot)
      else if (artReview) await (await import('./regions.mjs')).portraits(p, step, shot)
      else if (process.argv.includes('--regions'))
        await (await import('./regions.mjs')).inspect(p, step, shot)
      else if (process.argv.includes('--coast')) {
        await p.keyboard.down('Shift')
        await walk('w', 173)
        await walk('d', 54)
        assert.equal(await p.textContent('#place'), 'Mendirek')
        await shot('mendirek-yuruyus')
        await walk('w', 88)
        await walk('a', 24)
        await p.keyboard.up('Shift')
        await step(4)
        assert.equal(await p.textContent('#place'), 'Fener Burnu')
        await shot('fener-yuruyus')
        await p.keyboard.press('r')
        await p.keyboard.down('Shift')
        await walk('w', 165)
        await walk('a', 124)
        assert.equal(await p.textContent('#place'), 'Kordon')
        await walk('w', 17)
        await p.keyboard.up('Shift')
        await step(4)
        assert.equal(await p.textContent('#place'), 'Kumluk Plajı')
        await shot('plaj-yuruyus')
      } else if (process.argv.includes('--ridge')) {
        await p.keyboard.press('m')
        await step(1)
        const map = await p.locator('#plan').evaluate((canvas) => canvas.toDataURL())
        await writeFile(out + '/yelburnu.png', Buffer.from(map.split(',')[1], 'base64'))
        await p.keyboard.press('Escape')
        await p.keyboard.down('Shift')
        await walk('w', 21)
        await walk('a', 61)
        await p.keyboard.press('c')
        await step(11)
        // Follow the lane behind the school, passing the plane tree on its sea side.
        await walk('w', 18)
        await walk('a', 6)
        await walk('w', 22)
        await walk('d', 5)
        await walk('w', 14)
        await shot('cinar-yuruyus')
        assert.equal(await p.textContent('#place'), 'Çınaraltı')
        await walk('d', 22)
        await walk('w', 5)
        await walk('d', 35)
        await shot('pazar-yuruyus')
        assert.equal(await p.textContent('#place'), 'Üretici Pazarı')
        await walk('d', 20)
        await walk('w', 6)
        await walk('d', 20)
        assert.equal(await p.textContent('#place'), 'Bağ Yolu')
        await walk('w', 9)
        await walk('a', 7)
        await walk('w', 15)
        await walk('d', 24)
        await p.keyboard.up('Shift')
        await step(3)
        await shot('degirmen-yuruyus')
        assert.equal(await p.textContent('#place'), 'Yel Değirmeni')
      } else if (process.argv.includes('--west')) {
        await p.keyboard.down('Shift')
        await walk('w', 21)
        await walk('a', 87)
        assert.equal(await p.textContent('#place'), 'Okul Yolu')
        await p.keyboard.press('c')
        await step(11)
        await shot('okul-yuruyus')
        await p.keyboard.press('c')
        await step(11)
        await walk('d', 26)
        await walk('w', 67)
        await walk('a', 20)
        assert.equal(await p.textContent('#place'), 'Çarşı')
        await shot('carsi-yuruyus')
        await walk('a', 77)
        await p.keyboard.up('Shift')
        assert.equal(await p.textContent('#place'), 'İki Taş Sahası')
        await walk('q', 9)
        await step(8)
        await shot('saha-yuruyus')
        await p.keyboard.press('m')
        await step(2)
        assert.ok(await p.locator('#atlas').isVisible())
        await shot('haritada-saha')
        await p.keyboard.press('Escape')
        await p.locator('#distance').click()
        await step(2)
        assert.ok(await p.locator('#atlas').isVisible())
        await p.locator('#plan').click()
        assert.ok(await p.locator('#atlas').isHidden())
      } else if (!process.argv.includes('--first')) {
        await p.keyboard.down('Shift')
        await p.keyboard.down('w')
        for (const [n, title] of [
          [26, 'viraj'],
          [51, 'meydan'],
          [48, 'yokus'],
          [48, 'liman'],
          [27, 'iskele'],
        ]) {
          await step(n)
          await shot(title)
        }
        await p.keyboard.up('w')
        await p.keyboard.up('Shift')
        assert.equal(await p.innerText('#left'), 'İskele')
        await p.keyboard.press('c')
        await step(11)
        await shot('donus')
        if (process.argv.includes('--roundtrip')) {
          await p.keyboard.down('Shift')
          await p.keyboard.down('w')
          await step(97)
          await shot('yukari')
          await step(101)
          await p.keyboard.up('w')
          await p.keyboard.up('Shift')
          assert.equal(await p.innerText('#left'), 'Ev')
          await shot('eve-donus')
        }
        await p.keyboard.press('r')
        await step(4)
        assert.match(await p.innerText('#left'), /100 m/)
        await p.keyboard.down('Space')
        await step(5)
        await p.keyboard.up('Space')
        await step(7)
        await shot('top')
        for (let i = 0; i < 20; i++) {
          if (await p.locator('#record.ok').count()) break
          await step(1, 50)
        }
        await p.keyboard.press('Space')
        await step(4)
        assert.match(await p.innerText('#record'), /Seri 1/)
        assert.equal(await p.evaluate(() => localStorage.getItem('yelburnu-sokak-rekor')), '1')
        await p.setViewportSize({ width: 390, height: 844 })
        await p.waitForTimeout(200)
        await p.keyboard.press('r')
        await step(2)
        await shot('telefon')
        const joy = await p.locator('#stick').boundingBox()
        await p.mouse.move(joy.x + joy.width / 2, joy.y + joy.height / 2)
        await p.mouse.down()
        await p.mouse.move(joy.x + joy.width / 2, joy.y + 1)
        await step(16)
        await p.mouse.up()
        assert.doesNotMatch(await p.innerText('#left'), /100 m/)
        if (process.argv.includes('--touch')) {
          await p.locator('#distance').tap()
          await step(2)
          assert.ok(await p.locator('#atlas').isVisible())
          await shot('telefon-harita')
          await p.locator('#plan').tap()
          assert.ok(await p.locator('#atlas').isHidden())
          await p.locator('#ball').tap()
        } else await p.locator('#ball').click()
        await step(3)
        assert.ok(await p.locator('#record').isVisible())
        await p.reload()
        await p.waitForFunction(() => ready(), null, { polling: 100 })
        await step(2)
        await p.keyboard.press('Space')
        await step(2)
        assert.match(await p.innerText('#record'), /Rekor 1/)
      }
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
