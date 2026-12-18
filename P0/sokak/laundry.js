import { ground } from './route.js'
import * as T from 'three'
import { texture } from '../src/coast.js'
import { show, rand, pi, vec } from './art.js'

// Both the line and the hems follow the same shallow catenary. Only the free
// end of each piece moves in the breeze. All of it casts a cutout shadow.
export function clothesline(scene, art, clock) {
  const map = texture(1024, 256, (c) => {
    for (let i = 0; i < 4; i++) {
      c.save()
      c.translate(i * 256, 0)
      const cream = '#fff4d7'
      c.fillStyle = [cream, '#b93823', '#257591', cream][i]
      if (i === 1) {
        c.beginPath()
        c.moveTo(53, 0)
        c.lineTo(202, 0)
        c.lineTo(249, 61)
        c.lineTo(207, 91)
        c.lineTo(194, 73)
        c.lineTo(194, 245)
        c.lineTo(61, 245)
        c.lineTo(61, 75)
        c.lineTo(48, 91)
        c.lineTo(4, 61)
        c.fill()
        c.fillStyle = cream
        c.font = '900 126px Arial'
        c.textAlign = 'center'
        c.fillText('8', 128, 159)
        c.fillRect(61, 218, 133, 7)
      } else {
        c.fillRect(0, 0, 256, 250)
        if (i === 2) {
          c.fillStyle = cream
          for (let j = 0; j < 7; j++) c.fillRect(9 + 37 * j, 0, 18, 248)
        } else {
          c.fillStyle = i ? '#c35445' : '#327890'
          for (const y of [17, 24, 217, 225]) c.fillRect(0, y, 256, 4)
        }
      }
      c.restore()
    }
  })
  const material = new T.MeshStandardMaterial({ map, side: T.DoubleSide, alphaTest: 0.52, roughness: 0.91 })
  const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: 0.52 })
  for (const m of [material, depth])
    m.onBeforeCompile = (shader) => {
      shader.uniforms.breeze = clock
      shader.vertexShader =
        'uniform float breeze; attribute float hem;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      float gust=sin(position.x*1.63+position.z*.84+breeze*1.54);
      transformed.x+=hem*(.152*gust+.062*cos(position.z*5.+breeze*2.34));
      transformed.z+=hem*(.166*gust+.035*sin(position.x*8.+breeze*2.41));
      transformed.y+=.038*gust*hem;
    `,
        )
    }
  const r = rand(91)
  function stretch(a, b, types) {
    const diff = b.clone().sub(a),
      span = diff.length()
    const normal = vec(diff.z, 0, -diff.x).normalize()
    const at = (t) => {
      const p = a.clone().lerp(b, t)
      p.y -= 2.34 * t * (1 - t)
      return p
    }
    for (let i = 0; i < 26; i++) art.pole('#604833', at(i / 26), at((i + 1) / 26), 0.012)
    for (const [i, type] of types.entries()) {
      const w = [0.989, 0.934, 0.827, 0.611][type],
        h = [1.26, 0.896, 1.152, 0.817][type]
      const mid = 0.5 + ((i - (types.length - 1) * 0.5) * 1.126) / span
      const g = new T.PlaneGeometry(w, h, 15, 8)
      const { position, uv } = g.attributes
      const weights = []
      for (let j = 0; j < position.count; j++) {
        const u = uv.getX(j),
          v = 1 - uv.getY(j)
        const p = at(mid + ((u - 0.5) * w) / span)
        p.y -= h * v + 0.045 * Math.sin(pi * u)
        p.addScaledVector(normal, (0.015 + 0.032 * v) * Math.sin(21 * u + i + v) + 0.052 * v * v)
        position.setXYZ(j, p.x, p.y, p.z)
        uv.setX(j, (type + 0.005 + 0.99 * u) / 4)
        weights.push(v * v)
      }
      for (const side of [-1, 1]) {
        const p = at(mid + (side * (type === 1 ? 0.264 : 0.428) * w) / span)
        art.add('block', '#d29b52', p.x, p.y, p.z, 0.039, 0.16, 0.041, r(-0.12, 0.12), 0, r(-0.24, 0.24))
      }
      g.setAttribute('hem', new T.Float32BufferAttribute(weights, 1))
      g.computeVertexNormals()
      show(scene, g, material, true).customDepthMaterial = depth
    }
  }
  // Upper windows and the timber posts overlooking the bay.
  const peg = (x, s, h) => vec(x, ground(x, s) + h, -s)
  stretch(peg(-14.5, 5.72, 5.2), peg(-16.9, 16.22, 3.28), [3, 0, 2, 3, 0])
  stretch(peg(-40, 54.75, 5.17), peg(-38.3, 42.1, 5.28), [0, 3, 2, 1, 0, 2])
  const anchor = peg(5.38, 3.28, 5.29)
  art.add('rod', '#785137', anchor.x, anchor.y - 2.6, anchor.z, 0.081, 5.39, 0.081)
  stretch(peg(-3.01, 4.87, 5.96), anchor, [2, 0, 3, 1, 0, 2])
  stretch(peg(-49.72, 16.31, 5.13), peg(-38.32, 16.22, 3.53), [2, 0, 1, 3, 0, 2])
}
