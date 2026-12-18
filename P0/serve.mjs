import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const game = new URL('./dist/Yildiz-Krampon.html', import.meta.url)
async function serve(req, res) {
  if (!['/', '/Yildiz-Krampon.html'].includes(req.url.split('?')[0])) {
    res.writeHead(404).end()
    return
  }
  try {
    const html = await readFile(game)
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(html)
  } catch {
    res.writeHead(503).end('npm run build')
  }
}

// Keep both localhost addresses on the same game without exposing it on the LAN.
for (const host of ['127.0.0.1', '::1']) {
  createServer(serve).listen(5199, host, () => console.log('Yıldız Krampon · http://localhost:5199/ (' + host + ')'))
}
