import { build } from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
const read = (f) => readFile(f, 'utf8')
const files = {
  entry: 'src/app.js',
  './match.ts': 'src/match.ts',
  './surfaces.js': 'src/surfaces.js',
  './yard.js': 'src/yard.js',
  './street.js': 'src/street.js',
  './bay.js': 'src/bay.js',
  './harbor.js': 'src/harbor.js',
  './juggle.ts': 'src/juggle.ts',
  '../assets/coast/fountain.json': 'assets/coast/fountain.json',
  './square.ts': 'src/square.ts',
  './tailor.ts': 'src/tailor.ts',
  './terzi.js': 'src/terzi.js',
  './diner.ts': 'src/diner.ts',
  './lokanta.js': 'src/lokanta.js',
  './town.ts': 'src/town.ts',
  './schedule.ts': 'src/schedule.ts',
  './routes.ts': 'src/routes.ts',
  './chart.js': 'src/chart.js',
  './neighborhood.js': 'src/neighborhood.js',
  './residents.js': 'src/residents.js',
  './life.ts': 'src/life.ts',
  './explore.js': 'src/explore.js',
  './village.js': 'src/village.js',
  './career.ts': 'src/career.ts',
  './journey.js': 'src/journey.js',
  './scenes.js': 'src/scenes.js',
  './view.js': 'src/view.js',
  './kit.js': 'src/kit.js',
  './poses.js': 'src/poses.js',
  './coast.js': 'src/coast.js',
  three: 'node_modules/three/build/three.module.js',
  'three/addons/utils/BufferGeometryUtils.js': 'node_modules/three/examples/jsm/utils/BufferGeometryUtils.js',
}
const out = await build({
  entryPoints: ['entry'],
  bundle: true,
  write: false,
  minify: true,
  format: 'iife',
  target: 'es2022',
  legalComments: 'inline',
  plugins: [
    {
      name: 'local',
      setup(b) {
        b.onResolve({ filter: /.*/ }, ({ path }) => ({ path: files[path], namespace: 'source' }))
        b.onLoad({ filter: /.*/, namespace: 'source' }, async ({ path }) => ({
          contents: await read(path),
          loader: path.endsWith('.ts') ? 'ts' : path.endsWith('.json') ? 'json' : 'js',
        }))
      },
    },
  ],
})
await mkdir('dist', { recursive: true })
const data = async (path, type) => 'data:' + type + ';base64,' + (await readFile(path)).toString('base64')
const fonts = [
  ['@fontsource/barlow-condensed', 'barlow-condensed', '900-italic', 'italic', '900'],
  ['@fontsource-variable/nunito-sans', 'nunito-sans', 'wght-normal', 'normal', '200 1000'],
]
let css = '',
  licenses = await read('node_modules/three/LICENSE')
for (const [pkg, name, variant, style, weight] of fonts) {
  const dir = 'node_modules/' + pkg
  licenses += '\n' + (await read(dir + '/LICENSE'))
  for (const lang of ['latin', 'latin-ext']) {
    const url = await data(`${dir}/files/${name}-${lang}-${variant}.woff2`, 'font/woff2')
    const range = lang === 'latin' ? '' : 'unicode-range:U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1EFF;'
    css += `@font-face{font-family:${name};font-style:${style};font-weight:${weight};src:url(${url}) format("woff2");${range}}\n`
  }
}
for (const file of ['game', 'menu', 'career', 'life']) css += (await read('src/' + file + '.css')) + '\n'
const pictures = []
for (const id of ['cover', 'home', 'street', 'pier', 'square', 'bay', 'earth']) {
  const src = await data('assets/' + id + '.webp', 'image/webp')
  pictures.push(`<img id="art-${id}" alt="" src="${src}">`)
}
for (const id of ['asya', 'leyla', 'deniz', 'selin']) {
  const src = await data('assets/' + id + '.webp', 'image/webp')
  pictures.push(`<img id="face-${id}" alt="" src="${src}">`)
}
const html =
  '<!--\n' +
  licenses +
  '\n-->\n' +
  (await read('src/index.html'))
    .replace('/*css*/', () => css)
    .replace('<!--art-->', () => pictures.join('\n'))
    .replace('/*js*/', () => out.outputFiles[0].text)
await writeFile('dist/Yildiz-Krampon.html', html)
console.log('Yıldız Krampon · ' + (Buffer.byteLength(html) / 1024).toFixed(0) + ' KiB')
