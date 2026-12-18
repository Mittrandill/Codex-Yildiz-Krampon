import { pi } from './art.js'

// All the counters on the slope are level with the paving at their midpoint.
export function stock(art, local, yaw, side, y, id, r) {
  const counter = side * 2.32
  function put(kind, col, u, h, b, w, a, d, tilt = 0, roll = 0) {
    const p = local(counter + u, 0, b)
    art.add(kind, col, p.x, y + h, p.z, w, a, d, tilt, yaw, roll)
  }
  const ivory = '#fff0c7',
    wood = '#894525',
    iron = '#273b3e',
    gold = '#eba948'
  const block = (...args) => put('block', ...args)
  block(id === 'sell' ? '#abbfc2' : wood, 0, 0.896, 1.139, 1.842, 0.069, 0.663)
  if (id === 'sell') {
    block('#deeff4', 0, 0.931, 1.139, 1.713, 0.042, 0.609)
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 2; k++) {
        const u = (j - 2) * 0.357,
          h = 0.987 + k * 0.104,
          b = 1.064 + k * 0.173
        put('ball', k ? '#52849b' : '#749c9d', u, h, b, 0.29, 0.115, 0.092, 0, 0.052)
        put('ball', '#e5e2cf', u, h - 0.026, b + 0.021, 0.219, 0.074, 0.072)
        put('tip', '#548084', u + 0.158, h, b, 0.145, 0.099, 0.057, 0, pi / 2)
        put('ball', iron, u - 0.092, h + 0.008, b + 0.051, 0.023, 0.024, 0.019)
      }
  } else if (id === 'bakery') {
    if (side > 0)
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 0.28
        put('ball', i % 2 ? '#c9742c' : '#d88433', x, 1.022, 1.129, 0.253, 0.239, 0.596)
        for (let j = 0; j < 3; j++)
          block('#ffe0a0', x, 1.126, 1.047 + j * 0.087, 0.139, 0.023, 0.031, 0, 0.093)
      }
    else
      for (let k = 0; k < 2; k++)
        for (let j = -2; j <= 2; j++) {
          const x = j * 0.337,
            b = 1.01 + k * 0.276
          put('ring', '#ab5222', x, 0.992, b, 0.344, 1.24, 0.273)
          for (let q = 0; q < 11; q++) {
            const a = (q * 2 * pi) / 11
            put(
              'ball',
              '#ffd382',
              x + 0.146 * Math.sin(a),
              1.043,
              b + 0.118 * Math.cos(a),
              0.034,
              0.015,
              0.018,
            )
          }
        }
  } else if (id === 'radio') {
    if (side < 0) {
      block('#713321', 0, 1.289, 1.106, 1.244, 0.716, 0.45)
      block(gold, 0, 1.305, 1.348, 1.168, 0.638, 0.054)
      block('#573229', -0.204, 1.314, 1.39, 0.631, 0.528, 0.038)
      for (let i = 0; i < 10; i++) block('#da985c', -0.466 + 0.058 * i, 1.314, 1.423, 0.023, 0.497, 0.021)
      block(iron, 0.338, 1.416, 1.396, 0.384, 0.153, 0.043)
      for (let i = 0; i < 9; i++) block(ivory, 0.189 + 0.036 * i, 1.465, 1.421, 0.009, 0.048, 0.015)
      for (const x of [0.237, 0.447]) put('rod', iron, x, 1.162, 1.408, 0.141, 0.081, 0.141, pi / 2)
      block(iron, -0.449, 1.962, 1.01, 0.018, 0.826, 0.017, 0, 0.31)
    } else {
      for (let j = -2; j <= 2; j++) {
        const u = j * 0.327
        put('rod', ivory, u, 0.943, 1.179, 0.249, 0.034, 0.249)
        put('pot', '#ba3c18', u, 1.051, 1.179, 0.12, 0.176, 0.146)
        put('ring', ivory, u, 1.136, 1.179, 0.118, 0.134, 0.118)
      }
    }
  } else {
    for (let j = -2; j <= 2; j++) {
      const u = j * 0.335
      put('pot', ivory, u, 0.977, 1.142, 0.348, 0.104, 0.44)
      for (let k = 0; k < 8; k++)
        put(
          'ball',
          side < 0 ? (k % 2 ? '#3c8236' : '#d44927') : '#db923d',
          u + r(-0.114, 0.114),
          1.044,
          1.123 + r(-0.123, 0.145),
          0.102,
          0.097,
          0.096,
        )
    }
  }
}
