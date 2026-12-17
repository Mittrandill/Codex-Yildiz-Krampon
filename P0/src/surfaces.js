import * as T from 'three'
import { texture } from './coast.js'
import { town } from './life.ts'

// Local seeds keep the stone joints, stains and knots fixed across saved games.
export function brush(seed) {
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return { rnd, range: (a, b) => a + (b - a) * rnd(), pick: (a) => a[Math.floor(rnd() * a.length)] }
}

function grain(c, amount, rnd) {
  const { width: w, height: h } = c.canvas
  const img = c.getImageData(0, 0, w, h)
  const d = img.data
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() + rnd() - 1) * amount
    d[i] += n
    d[i + 1] += n
    d[i + 2] += n
  }
  c.putImageData(img, 0, 0)
}

function tile(w, h, draw) {
  const t = texture(w, h, draw)
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
function wash(c, x, y, w, h, color) {
  c.save()
  c.translate(x, y)
  c.scale(w, h)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}

export function lime() {
  const { rnd, range } = brush(725)
  return tile(384, 384, (c, w, h) => {
    c.fillStyle = '#f6f2eb'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 174; i++) {
      const x = range(0, w),
        y = range(0, h),
        size = range(4, 68)
      for (const dx of [0, x < 68 ? w : -w])
        for (const dy of [0, y < 68 ? h : -h])
          if (dx + x > -68 && dy + y > -68 && dx + x < w + 68 && dy + y < h + 68)
            wash(c, x + dx, y + dy, size, size * 0.82, i % 3 ? '#ffffff40' : '#79564111')
    }
    for (let i = 0; i < 3000; i++) {
      c.fillStyle = i % 3 ? '#fffefe73' : '#5c392b22'
      c.fillRect(rnd() * w, rnd() * h, range(0.3, 3), range(0.3, 1.7))
    }
    grain(c, 14, rnd)
  })
}

export function oak() {
  const { rnd, range } = brush(513)
  return tile(512, 256, (c, w, h) => {
    c.fillStyle = '#e1d3be'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 700; i++) {
      const y = range(0, h)
      c.strokeStyle = i % 2 ? '#67342722' : '#fff3d453'
      c.lineWidth = range(0.4, 2.2)
      c.beginPath()
      const x0 = range(-70, w)
      for (let x = x0; x < x0 + 136; x += 3) {
        const knot = Math.exp(-(((x - 135) / 39) ** 2 + ((y - 68) / 17) ** 2))
        c.lineTo(x, y + 0.95 * Math.sin(x * 0.03 + y * 0.15) + knot * (y - 68) * 1.6)
      }
      c.stroke()
    }
    wash(c, 135, 68, 22, 6, '#582a1dba')
    grain(c, 18, rnd)
  })
}

// Scalloped lips and a long highlight across every fired clay tile.
export function pantiles() {
  const { rnd, range, pick } = brush(276)
  return tile(384, 512, (c, w, h) => {
    c.fillStyle = '#763c2b'
    c.fillRect(0, 0, w, h)
    for (let y = -64; y < h; y += 64)
      for (let x = 0; x < w; x += 48) {
        const g = c.createLinearGradient(x, 0, x + 48, 0)
        g.addColorStop(0, '#783a2b')
        g.addColorStop(0.12, '#a9472e')
        g.addColorStop(0.36, pick(['#df7043', '#ec8153', '#d8784a', '#d46c46']))
        g.addColorStop(0.55, '#f29559')
        g.addColorStop(0.91, '#aa422b')
        g.addColorStop(1, '#8d3b2b')
        c.fillStyle = g
        c.fillRect(x, y, 48, 65)
        c.beginPath()
        c.moveTo(x, y + 3)
        c.quadraticCurveTo(x + 24, y + 14, x + 48, y + 3)
        c.strokeStyle = '#6028209a'
        c.lineWidth = 6
        c.stroke()
        c.translate(0, -3)
        c.strokeStyle = '#ffbd7766'
        c.lineWidth = 2.5
        c.stroke()
        c.translate(0, 3)
        c.fillStyle = 'rgba(114,33,18,' + range(0.02, 0.22) + ')'
        c.fillRect(x, y + 6, 48, 60)
      }
    grain(c, 21, rnd)
  })
}

// Bake the paving in world coordinates. The blanks between the two inlaid
// borders stay open for passing. Contact shadows sit beneath the moving sun.
export function paving() {
  const { rnd, range, pick } = brush(691)
  return texture(3072, 1024, (c, W, H) => {
    c.fillStyle = '#aa8870'
    c.fillRect(0, 0, W, H)
    c.scale(W / 30, H / 10)
    c.translate(15, 5.25)
    for (let row = 0; row < 24; row++) {
      const y = -5.25 + row * 0.425
      for (let x = -16 + range(-0.4, 0.4); x < 15;) {
        const length = range(0.49, 0.99)
        c.beginPath()
        c.roundRect(x + 0.008, y + 0.008, length - 0.015, 0.412, [
          range(0.018, 0.065),
          range(0.022, 0.041),
          range(0.01, 0.056),
          range(0.018, 0.05),
        ])
        c.fillStyle = pick([
          '#ddc5a8',
          '#e1c8aa',
          '#dcc2a0',
          '#efd4b2',
          '#e4c6a7',
          '#dfc7ae',
          '#d4b997',
          '#ead0ad',
        ])
        c.fill()
        c.save()
        c.clip()
        c.fillStyle = '#fef2cf9e'
        c.fillRect(x, y, length, 0.026)
        c.fillRect(x, y, 0.02, 0.43)
        c.fillStyle = '#895a3d4a'
        c.fillRect(x, y + 0.395, length, 0.036)
        c.fillRect(x + length - 0.023, y, 0.03, 0.43)
        for (let i = 0; i < 4; i++)
          wash(
            c,
            x + rnd() * length,
            y + rnd() * 0.42,
            range(0.05, 0.46),
            range(0.06, 0.29),
            i % 2 ? '#9e634220' : '#fff5d548',
          )
        for (let i = 0; i < 18; i++) {
          c.fillStyle = i % 2 ? '#76492636' : '#fff3cb87'
          c.fillRect(x + rnd() * length, y + rnd() * 0.42, range(0.006, 0.044), range(0.004, 0.014))
        }
        c.restore()
        x += length
      }
    }
    for (const y of [-3.34, 3.462]) {
      c.fillStyle = '#a56b50'
      c.fillRect(-15, y - 0.135, 30, 0.27)
      for (let j = -60; j < 60; j++) {
        const x = j * 0.25
        c.fillStyle = pick(['#f4dbb3', '#e8cba9', '#edd4ae'])
        c.fillRect(x - 0.121, y - 0.106, 0.242, 0.212)
        c.save()
        c.translate(x, y)
        c.rotate(Math.PI / 4)
        c.fillStyle = j % 4 ? '#ba7353' : '#467a75'
        c.fillRect(-0.059, -0.059, 0.118, 0.118)
        c.restore()
      }
    }
    for (const p of town) {
      if (Math.abs(p.x)>15 || p.z < -5) continue
      if (p.id === 'water') {
        c.save()
        c.translate(p.x, p.z)
        for (let i = 0; i < 64; i++) {
          c.rotate(Math.PI / 32)
          c.fillStyle = i % 2 ? '#387f80' : '#c4794d'
          c.fillRect(-0.054, 1.13, 0.108, 0.115)
          c.fillStyle = '#965434'
          c.fillRect(-0.064, 1.29, 0.125, 0.028)
        }
        c.restore()
      }
      if (!['pier', 'pitch', 'asya'].includes(p.id)) {
        wash(c, p.x, p.z, p.w * 0.95, p.d * 0.84, '#592c20a9')
        wash(c, p.x, p.z, p.w * 0.74, p.d * 0.64, '#5f3726b0')
      }
    }
    for (let i = 0; i < 54; i++) {
      wash(c, range(-14, 14), -4.55, range(0.4, 2.7), range(0.59, 1.56), '#7f523b85')
    }
    // Faded chalk hopscotch by the pier.
    c.save()
    c.translate(-3.12, 1.68)
    c.rotate(-0.12)
    c.lineWidth = 0.028
    c.strokeStyle = '#fffbe4bb'
    c.fillStyle = '#fff9e7c4'
    c.font = 'bold 0.2px sans-serif'
    c.textAlign = 'center'
    let num = 1
    for (let i = 0; i < 6; i++) {
      const n = i % 2 === 0 ? 1 : 2
      for (let j = 0; j < n; j++) {
        const y = (j - (n - 1) / 2) * 0.41
        c.strokeRect(i * 0.405 - 1.21, y - 0.205, 0.404, 0.41)
        c.fillText(num++, i * 0.405 - 1.01, y + 0.075)
      }
    }
    c.restore()
    for (const [cx, cy] of [
      [-2.33, -3.92],
      [2.51, -3.76],
      [-9.7, -3.8],
      [9.9, -3.81],
      [-8.8, 2.36],
      [7.9, 2.26],
      [4.92, -3.2],
    ]) {
      for (let i = 0; i < 63; i++) {
        const a = rnd() * 6.28,
          d = rnd() ** 1.5 * 1.98
        c.fillStyle =
          cy < -3.7 ? pick(['#bc3b59', '#f48382', '#ed5967']) : pick(['#a4a251', '#95944e', '#ce923c'])
        c.beginPath()
        c.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.033, 0.016, range(-2, 2), 0, Math.PI * 2)
        c.fill()
      }
    }
    grain(c, 13, rnd)
  })
}

export function grass() {
  const { rnd, range } = brush(308)
  return tile(384, 384, (c, w, h) => {
    c.fillStyle = '#95ac55'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 95; i++) wash(c, rnd() * w, rnd() * h, 56, 62, i % 2 ? '#f6d9654c' : '#41683654')
    for (let i = 0; i < 4900; i++) {
      c.fillStyle = i % 2 ? '#f2eda759' : '#39633f52'
      c.fillRect(rnd() * w, rnd() * h, range(0.4, 2), range(1, 5))
    }
    grain(c, 13, rnd)
  })
}
