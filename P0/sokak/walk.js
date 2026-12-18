import { MathUtils } from 'three'
import { ease } from './plan.js'

const pi = Math.PI
const { clamp, lerp } = MathUtils
// One half cycle covers one step. Past a jog, increase the flight phase
// instead of asking the legs to repeat a walking stride at sprint speed.
export const stepLength = (speed) => 0.51 + 0.143 * speed + 0.188 * ease(1.8, 5.65, speed)
export const cycleRate = (speed) => pi / stepLength(speed)
export function walk({ body, head, arms, legs, p, tick, speed }, style) {
  const scale = p.heightScale ?? 1
  const pace = speed / scale,
    moving = ease(0.015, 0.49, pace),
    run = ease(1.63, 3.4, pace)
  const phase = p.step,
    beat = Math.sin(phase),
    mid = Math.cos(phase),
    atRest = 1 - moving
  const id = p.walkId ?? 0,
    breath = Math.sin(tick * 0.039 + id * 2.21)
  const stride = stepLength(pace)
  const sweep = Math.min(0.3, stride * 0.475)
  const contact = (pi * sweep) / stride
  const dz = p.incline ?? 0,
    dx = p.crossSlope ?? 0
  const along = dz * p.face.z + dx * p.face.x,
    across = dx * p.face.z - dz * p.face.x
  const lean = style.lean + 0.027 + 0.044 * moving + 0.134 * run + atRest * 0.012 * breath
  const restPose = p.juggle?.active ? 0 : atRest
  const width = 0.089 * (1 + (style.waist - 1) * 0.41) + 0.011 * restPose
  body.rotation.set(lean, 0, 0)
  const weight = restPose * (0.027 + 0.005 * breath)
  body.position.x = weight
  // Small opposite shoulder motion leaves both hip pivots in the travel plane.
  head.rotation.x = -lean + 0.016 + 0.017 * Math.cos(phase * 2) * moving + 0.018 * breath
  head.rotation.y = atRest * (0.156 * Math.sin(tick * 0.014 + id) - 0.056) + 0.053 * beat * moving
  head.rotation.y += p.glance ?? 0
  head.rotation.z = restPose * 0.033 * Math.sin(tick * 0.019 + id * 0.78)
  const pass = beat * beat
  let hip = lerp(0.751 + 0.0025 * breath, lerp(0.749 - 0.061 * pass, 0.689 + 0.051 * pass, run), moving)
  // Match the ground at both ankles before solving a common pelvis height.
  const ankles = legs.map(({ thigh }, j) => {
    const side = 2 * j - 1,
      angle = Math.atan2(side * beat, side * mid)
    const stance = Math.abs(angle) <= contact
    const t = stance ? 0 : ((angle < 0 ? angle + 2 * pi : angle) - contact) / (2 * (pi - contact))
    const peak = Math.sin(pi * t) ** 2
    const ahead = lerp(
      -side * 0.051,
      stance ? (-angle * stride) / pi : -sweep * Math.cos(pi * t) - 0.106 * run * Math.sin(2 * pi * t),
      moving,
    )
    const lift = moving * peak * (0.104 + run * (0.126 + 0.086 * Math.cos(pi * t)))
    thigh.position.x = side * width - weight * 0.6
    const ankle = 0.104 + along * ahead + across * (thigh.position.x + weight) + lift
    hip = Math.min(hip, ankle + Math.sqrt(0.655 ** 2 - ahead ** 2))
    return { side, ahead, ankle, peak, t }
  })
  body.position.y = hip
  for (const [j, { thigh, calf, foot }] of legs.entries()) {
    const { side, ahead, ankle, peak, t } = ankles[j]
    const drop = hip - ankle,
      r = Math.hypot(ahead, drop)
    const a = -calf.position.y,
      b = -foot.position.y
    thigh.rotation.x =
      -Math.atan2(ahead, drop) - Math.acos(clamp((a * a + r * r - b * b) / (2 * a * r), -1, 1)) - lean
    calf.rotation.x = Math.acos(clamp((r * r - a * a - b * b) / (2 * a * b), -1, 1))
    foot.rotation.x =
      -lean -
      thigh.rotation.x -
      calf.rotation.x -
      Math.atan(along) +
      moving * peak * (0.165 + run * 0.562 + 0.356 * Math.cos(pi * t))
    foot.rotation.z = Math.atan(across)
    foot.rotation.y = side * (0.13 * restPose + 0.032)
    const { arm, fore } = arms[j]
    const swing = side * Math.sin(phase + 0.116) * moving * (1 - style.lean * 4)
    arm.position.z = 0.022 * side * restPose + 0.033 * swing
    arm.position.y = 0.465 + 0.008 * side * mid * moving + 0.003 * breath
    arm.rotation.x =
      0.166 + run * 0.206 - swing * (0.37 + 0.46 * run) + restPose * (-0.061 * side + 0.026 * breath)
    arm.rotation.z =
      side *
      (0.142 +
        0.055 * run +
        (0.097 - 0.048 * side) * restPose +
        0.023 * Math.sin(0.042 * tick + id + j) * restPose)
    fore.rotation.x =
      -0.365 - 0.122 * moving - 0.837 * run - 0.077 * swing - 0.092 * restPose * (1.1 + breath)
    fore.rotation.z = -side * (0.081 + 0.121 * run + 0.035 * restPose)
  }
}
