import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'

const file = 'dist/Yelburnu.html'
const data = async (path) => (await readFile(path)).toString('base64')
const { outputFiles } = await build({
  entryPoints: ['sokak/game.js'],
  write: false,
  bundle: true,
  target: 'es2022',
  minify: true,
  define: { __MAHALLE__: JSON.stringify(await data('sokak/mahalle.bin.gz')) },
})
const font = 'node_modules/@fontsource-variable/nunito-sans'
const html =
  '<!--\n' +
  (await readFile('node_modules/three/LICENSE')) +
  '\n' +
  (await readFile(font + '/LICENSE')) +
  '\n-->\n' +
  (await readFile('sokak/index.html', 'utf8'))
    .replace('/*game*/', () => outputFiles[0].text)
    .replace('@font@', await data(font + '/files/nunito-sans-latin-wght-normal.woff2'))
    .replace('@ext@', await data(font + '/files/nunito-sans-latin-ext-wght-normal.woff2'))
await mkdir('dist', { recursive: true })
await writeFile(file, html)
console.log(file, (Buffer.byteLength(html) / 1e6).toFixed(2), 'MB')
if (process.argv.includes('--serve')) {
  for (const host of ['127.0.0.1', '::1'])
    createServer(async (req, res) => {
      if (!['/', '/Yelburnu.html'].includes(req.url.split('?')[0])) return res.writeHead(404).end()
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })
      res.end(await readFile(file))
    }).listen(5200, host, () => console.log('Yelburnu · http://localhost:5200/ (' + host + ')'))
}
