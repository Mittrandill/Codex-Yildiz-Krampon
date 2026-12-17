import { build } from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
const read = (f) => readFile(f, 'utf8')
const files = {
  entry: 'src/app.js',
  './match': 'src/match.ts',
  './view': 'src/view.js',
  './poses': 'src/poses.js',
  './coast': 'src/coast.js',
  three: 'node_modules/three/build/three.module.js',
  'three/addons/utils/BufferGeometryUtils.js':
    'node_modules/three/examples/jsm/utils/BufferGeometryUtils.js',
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
          loader: path.endsWith('.ts') ? 'ts' : 'js',
        }))
      },
    },
  ],
})
await mkdir('dist', { recursive: true })
const css = await read('src/game.css')
const html =
  '<!--\n' +
  (await read('node_modules/three/LICENSE')) +
  '\n-->\n' +
  (await read('src/index.html'))
    .replace('/*css*/', () => css)
    .replace('/*js*/', () => out.outputFiles[0].text)
await writeFile('dist/Yildiz-Krampon.html', html)
console.log('Yıldız Krampon · ' + (Buffer.byteLength(html) / 1024).toFixed(0) + ' KiB')
