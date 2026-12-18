import { readFile } from 'node:fs/promises'
import { build } from 'esbuild'
import assert from 'node:assert/strict'

// Camera positions for art review are injected into a separate in-memory build.
// No shortcuts are included in dist or in the localhost game.
export async function setup(p) {
  const model = await readFile('sokak/mahalle.bin.gz')
  const source = await readFile('sokak/game.js', 'utf8')
  const { outputFiles } = await build({
    stdin: {
      resolveDir: process.cwd() + '/sokak',
      contents:
        source
          .replace(
            '    neighbours(worldTime, camera)',
            '    window.lineup?.(crowd); neighbours(worldTime, camera)',
          )
          .replace(
            'group.scale.setScalar(scale)',
            'group.scale.setScalar(scale); (window.pedestrians??=[]).push(group)',
          )
          .replace(
            '    follow(camera, blockers, dt)',
            '    follow(camera, blockers, dt); window.portrait?.(camera)',
          ) +
        `
      window.nearby=()=>window.pedestrians.map(g=>({x:g.position.x,s:-g.position.z,visible:g.visible,d:Math.hypot(g.position.x-player.x,-g.position.z-player.s)}))
      window.locate=(x,s,a,tilt,pose,distance,height,fov)=>{
        window.portrait=null
        reset()
        Object.assign(player,{x,s,yaw:pose??pi-a})
        if(distance)window.portrait=c=>{
          c.position.set(x-Math.sin(a)*distance,ground(x,s)+height+.042,-s+Math.cos(a)*distance)
          c.lookAt(x,ground(x,s)+height,-s)
          c.fov=fov
          c.updateProjectionMatrix()
        }
        look=a-bearing(s)*(1-ease(4,11,Math.abs(x-center(s))))
        pitch=tilt
        cameraYaw=a
        cameraArm=4.82
        return navigable(x,s)
      }

    `,
    },
    bundle: true,
    minify: true,
    write: false,
    define: { __MAHALLE__: JSON.stringify(model.toString('base64')) },
  })
  const html = await readFile('dist/Yelburnu.html', 'utf8')
  await p.route('**/Yelburnu.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: html.replace(/<script>[\s\S]*<\/script>/, () => '<script>' + outputFiles[0].text + '</script>'),
    }),
  )
}
export async function inspect(p, step, shot) {
  await p.keyboard.press('m')
  await step()
  await shot('atlas')
  await p.keyboard.press('Escape')
  const places = [
    ['lokanta', 2.8, 42.4, -90],
    ['radyo', 1.3, 56.6, -90],
    ['firin', -1.8, 45, 90],
    ['deniz', 7.9, 97.1, -90],
    ['fener-kapi', 23, 142, 0, -0.14],
    ['magara-ic', -127, 90.5, -90],
    ['okul', -44, 13.6, 180, -0.245],
    ['durak', -68, 13.4, 180],
    ['tarla', -92, 11.2, 0, 0.27],
    ['saha', -65.65, 49.5, -90, 0.24],
    ['kulup', -95, 72, 180, -0.25],
    ['salon', -75, 73.8, 180],
    ['carsiya', -24, 49.35, -90],
    ['bisiklet', -21.8, 48.9, 0],
    ['bakkal', -21.8, 50.2, 180],
    ['terzi', -40, 47, 0],
    ['krampon', -51, 47, 0],
    ['camli', -39, 10.4, 0],
    ['zeytin', -109, 72, 90],
    ['tahta', -94, 69.8, 0],
    ['hastane', -44, 93.1, 180],
    ['lab', -75, 93, 180],
    ['kulube', -19, 93.4, 180],
    ['plaj', -79, 94, 55, 0.07],
    ['magara', -116, 90.5, -90],
    ['fener-yol', 36, 126, 0],
    ['fener', 26, 142, -20, -0.24],
    ['doner', -29.5, 33, 0],
    ['carsi-giris', -6.5, 48, -90],
    ['meydandan', -25, 49, 90],
    ['yeni-kordon', -11, 90.6, -90],
  ]
  for (const [title, x, s, yaw, tilt = 0] of places) {
    assert.ok(await p.evaluate((args) => locate(...args), [x, s, (yaw * Math.PI) / 180, tilt]), title)
    await step(2)
    await shot(title)
  }
}

export async function portraits(p, step, shot) {
  await p.evaluate(() => {
    document.getElementById('hud').style.display = 'none'
  })
  for (const [name, ...pos] of [
    ['portre', -42, 48.2, 0, 0, 0.22, 1.32, 1.423, 27],
    ['forma', -42, 48.2, 0, 0, 3.42, 1.87, 1.177, 37],
    ['tam', -42, 48.2, 0.15, 0, -0.51, 3.23, 0.87, 34],
    ['dukkan', -40, 47, 0, 0],
    ['carsi', -24, 49.35, -Math.PI / 2, 0],
    ['meydan', 1, 43, 0, 0],
    ['kiyi', -11, 90.6, -Math.PI / 2, 0],
    ['komsu', -27, 49.8, -Math.PI / 2, 0, 1.4, 2.7, 1.08, 41],
    ['yakin', -35, 49.66, -0.24, 0, 0.2, 1.31, 1.44, 23],
    ['arka', -35, 49.66, 0.18, 0, 3.12, 2.2, 1.166, 33],
    ['sokak', -35, 49.66, 0, 0, 0.31, 3.29, 0.87, 34],
    ['komsular', -31, 49.5, -Math.PI / 2, 0, 1.6, 2.95, 1.22, 39],
    ['yokus', 4.23, 14.1, 0, 0],
  ]) {
    assert.ok(await p.evaluate((args) => locate(...args), pos))
    await step(2)
    await shot(name)
  }
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  await step(6)
  await shot('kosu')
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
}

export async function encounter(p, step, shot) {
  const stats = []
  await p.evaluate(() => locate(-43, 50.53, -Math.PI / 2, 0))
  await step(1, 50)
  await p.keyboard.down('w')
  for (let i = 0; i < 30; i++) {
    await step(1, 50)
    const npc = await p.evaluate(() => nearby()[10])
    stats.push(npc)
    if ([4, 13, 19, 26].includes(i)) await shot('gecis-' + i)
  }
  await p.keyboard.up('w')
  const hidden = stats.filter((n) => !n.visible).length
  console.log({ hidden, closest: Math.min(...stats.filter((n) => n.visible).map((n) => n.d)) })
  assert.equal(hidden, 0, 'Yanından geçen komşu kayboldu')
  assert.ok(stats.every((n) => n.d >= 0.69))
}

export async function streets(p, step, shot) {
  await p.keyboard.press('h')
  for (const [name, x, s, yaw, tilt = 0] of [
    ['okul', 3.7, 3.35, -14],
    ['carsi', -5.5, 48.3, -29],
    ['plaj-yolu', 2.47, 82.1, -31],
    ['fener-yolu', 10, 88.7, 40],
    ['kumluk', -67.5, 90.4, -18],
    ['kordon', -61, 90.4, -90],
    ['bostan', -75, 12.5, 20],
    ['magara', -115.7, 90.5, -90],
    ['saha', -62.7, 49.5, -90],
    ['durak', -68, 13.4, 180],
    ['dalis', 35, 96, -134],
    ['mendirek', 36.7, 104, -134],
    ['tepe', 35, 127, -160],
    ['iskele', -14, 100, 119],
    ['burun', 36.31, 142, 0, 0.18],
    ['evler', 28, 144, 57, 0.18],
    ['ada', 18, 151, -64],
    ['pazar', -24, 49.4, -90],
    ['camli', -29, 33, 0],
    ['ustalar', -108, 72, 90],
    ['sahil', -14, 90.3, -90],
    ['meydan', 1.2, 43, -32],
  ]) {
    assert.ok(await p.evaluate((args) => locate(...args), [x, s, (yaw * Math.PI) / 180, tilt]), name)
    await step(2)
    await shot(name)
  }
  await p.keyboard.press('m')
  await step(1)
  await shot('plan')
}

export async function shops(p, step, shot) {
  await p.keyboard.press('h')
  for (const [label, x, s, degrees, tilt = 0] of [
    ['sokak', -24, 49.3, -90],
    ['bakkal', -21.79, 50.2, 180],
    ['bisiklet', -21.79, 48.9, 0],
    ['terzi', -40, 47.05, 0],
    ['krampon', -51.6, 47.05, 0],
    ['marangoz', -94, 70, 0],
    ['kulube', -19.4, 92.5, 180],
    ['lokanta', 2.8, 42.4, -90],
    ['radyo', 1.3, 56.6, -90],
    ['firin', -1.8, 45, 90],
    ['balik', 7.9, 97.1, -90],
    ['komsu', -42, 50.5, -90],
    ['pazar', -54, 48.64, 90],
  ]) {
    assert.ok(await p.evaluate((args) => locate(...args), [x, s, (degrees * Math.PI) / 180, tilt]), label)
    await step(2)
    await shot(label)
  }
  // Arrange the existing walkers for a repeatable model review, outside the play build.
  for (const [label, ids, dist, h, fov] of [
    ['portre', [], 1.32, 1.427, 25],
    ['grup', [2, 1, 0, 3], 4.32, 0.94, 32],
    ['yuz', [2, 3], 2.02, 1.377, 36],
    ['kiyi', [5, 4], 2.13, 1.357, 35],
    ['boy', [8, 9, 15, 17], 4.48, 0.94, 31],
    ['gozluk', [1, 7], 2.04, 1.36, 36],
    ['profil', [], 1.46, 1.405, 28],
  ]) {
    await p.evaluate(
      ([ids, dist, h, fov, angle]) => {
        locate(-35, 49.4, 0, 0, angle, dist, h, fov)
        window.lineup = (people) =>
          people.forEach((person, i) => {
            const index = ids.indexOf(i),
              side = index - ids.length / 2
            if (index < 0) {
              person.x = -88
              return
            }
            const pos = side < 0 ? side : side + 1
            Object.assign(person, {
              x: -35 + 0.782 * pos,
              s: 49.4 - 0.07 * Math.abs(pos),
              yaw: -0.16 * pos,
              speed: 0,
              stride: 0,
            })
          })
      },
      [ids, dist, h, fov, label === 'profil' ? 0.96 : 0],
    )
    await step(2)
    await shot(label)
  }
}

export async function hills(p, step, shot) {
  await p.keyboard.press('h')
  const views = [
    ['baslangic', 0, 0, 30],
    ['viraj', 4, 13, -1],
    ['okul', -17, 11, -90],
    ['yol', -29.4, 11, 0],
    ['okul-arka', -29.4, 12, 180],
    ['camli', -29, 32, 0],
    ['yokus', -29, 44, 180],
    ['teras', -61, 46, 180],
    ['bag', -61, 15, 0],
    ['bostan', -109, 12, 0],
    ['ustalar', -61, 76, 0],
    ['kiyi', -29, 89.5, 180],
    ['meydan', -1, 47, 180],
    ['iskele', 0, 85, 180],
    ['durak', -61, 12, 180],
  ]
  views.push(...ridgeViews)
  for (const [name, x, s, degrees, tilt = 0] of views) {
    const ok = await p.evaluate((args) => locate(...args), [x, s, (degrees * Math.PI) / 180, tilt])
    assert.ok(ok, name)
    await step(2)
    await shot(name)
  }
  await p.keyboard.press('m')
  await step(1)
  await shot('plan')
}
const ridgeViews = [
  ['donemec', -25.5, -5, 179],
  ['cinar', -29, -18, -125],
  ['avlu', -37, -24, 95],
  ['evler', -35, -30, 174],
  ['pazar', -60, -20.2, 180],
  ['sokak', -70, -25, 77],
  ['tas', -43, -44.6, 90],
  ['baglar', -99, -19, 13],
  ['yel', -72, -44, -112, -0.29],
  ['yeldegirmeni', -82, -27, -165, -0.29],
  ['bag-yolu', -93.6, -21.4, 171, -0.29],
  ['seyir', -89, -44, 16],
  ['degirmen-bati', -99, -26, 158, -0.27],
  ['degirmen-kapi', -88, -42, 180, -0.28],
  ['zirve', -62, -48, 87],
  ['kestirme', -56, -22, -100],
  ['inis', -25, -10, 0],
  ['zeytin', -111, 2, 8],
  ['bagtan', -110, 10, 180],
  ['duraktan', -60, 2, 180],
  ['asma', -25, 24, -24],
  ['asagi', -33, 63, 12],
  ['sahadan', -61, 49, 0],
]
