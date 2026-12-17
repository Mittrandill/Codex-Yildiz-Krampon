// Local +Z is forward. Leg pitches below are relative to the ground.
// Each key holds phase, hip height, torso pitch, lead hip/knee, support hip/knee,
// arm spread and arm pitch. Contact is phase 1, recovery completes at 2.
const poses = {
  tackle: [
    [0, 0.77, 0.06, -0.08, 0.12, -0.08, 0.12, 0.18, 0],
    [0.42, 0.64, 0.32, -0.2, 0.7, -0.59, 1, 0.57, -0.45],
    [1, 0.54, 0.42, -1.07, 0.12, -0.2, 1.38, 1, -0.41],
    [1.32, 0.53, 0.48, -1.02, 0.43, -0.26, 1.48, 0.93, -0.68],
    [1.74, 0.63, 0.33, -0.74, 0.91, -0.28, 0.98, 0.53, -0.27],
    [2, 0.77, 0.06, -0.08, 0.12, -0.08, 0.12, 0.18, 0],
  ],
  slide: [
    [0, 0.77, 0.05, -0.1, 0.15, -0.08, 0.14, 0.18, 0],
    [0.44, 0.53, 0.22, -0.92, 0.43, -0.12, 1.38, 0.72, -0.7],
    [0.83, 0.27, -0.36, -1.43, 0.1, -1.31, 2.76, 1.04, 0.31],
    [1, 0.205, -0.68, -1.53, 0.08, -1.53, 3, 0.95, 0.56],
    [1.24, 0.2, -0.88, -1.54, 0.06, -1.56, 3, 0.94, 0.6],
    [1.49, 0.25, -0.4, -1.48, 0.35, -1.47, 2.88, 0.64, 0.59],
    [1.71, 0.38, 0.39, -1.42, 1.71, -0.57, 1.97, 0.58, -0.02],
    [1.87, 0.6, 0.47, -1, 1.07, -0.17, 1.2, 0.5, -0.49],
    [2, 0.77, 0.06, -0.08, 0.12, -0.08, 0.12, 0.18, 0],
  ],
  header: [
    [0, 0.77, 0.05, -0.12, 0.2, -0.08, 0.12, 0.18, 0],
    [0.26, 0.61, 0.34, -0.67, 1.36, -0.53, 1.37, 0.49, 0.53],
    [0.72, 0.98, -0.32, -0.76, 1.28, 0.12, 0.83, 1.22, -0.49],
    [1, 1.02, 0.32, -1.03, 1.49, 0.23, 0.77, 1.04, 0.37],
    [1.31, 0.89, 0.55, -0.59, 1.04, 0.18, 0.64, 0.68, 0.25],
    [1.62, 0.58, 0.39, -0.85, 1.48, -0.51, 1.47, 0.78, -0.6],
    [2, 0.77, 0.06, -0.08, 0.12, -0.08, 0.12, 0.18, 0],
  ],
  volley: [
    [0, 0.77, 0.06, -0.1, 0.2, -0.08, 0.12, 0.18, 0],
    [0.28, 0.68, 0.15, 0.27, 1.35, -0.56, 1, 0.66, -0.17],
    [0.61, 0.71, -0.07, -0.56, 1.68, -0.47, 0.79, 0.98, -0.45],
    [0.86, 0.74, -0.17, -1.49, 0.79, -0.23, 0.52, 1.23, -0.24],
    [1, 0.76, -0.19, -1.91, 0.19, -0.15, 0.34, 1.3, 0.06],
    [1.24, 0.78, -0.08, -2.16, 0.14, -0.15, 0.25, 1.12, 0.34],
    [1.53, 0.7, 0.26, -1.25, 0.78, -0.34, 0.78, 0.74, 0.26],
    [1.79, 0.68, 0.35, -0.44, 0.52, -0.12, 0.9, 0.42, -0.32],
    [2, 0.77, 0.06, -0.08, 0.12, -0.08, 0.12, 0.18, 0],
  ],
  bicycle: [
    [0, 0.77, 0.05, -0.08, 0.15, -0.08, 0.12, 0.18, 0],
    [0.17, 0.59, 0.14, -0.72, 1.46, -0.69, 1.43, 0.53, 0.42],
    [0.44, 0.86, -0.42, -0.03, 0.53, -1.9, 1.17, 1.14, -0.36],
    [0.73, 1.02, -0.97, -1.28, 1.33, -2.62, 0.4, 1.41, -0.19],
    [0.91, 1.04, -1.22, -2.85, 0.64, -1.97, 0.46, 1.28, -0.22],
    [1, 1, -1.39, -3.47, 0.16, -1.44, 0.52, 1.26, -0.34],
    [1.16, 0.86, -1.54, -4.03, 0.37, -1.22, 0.62, 1.08, -0.44],
    [1.34, 0.46, -1.62, -3.59, 1.29, -1.73, 0.97, 1.12, -0.35],
    [1.42, 0.25, -1.51, -2.75, 1.74, -1.91, 1.11, 1.14, 0.03],
    [1.54, 0.22, -1.18, -2.17, 1.72, -1.94, 1.05, 0.94, 0.25],
    [1.71, 0.27, -0.22, -2.33, 1.97, -1.48, 1.28, 0.66, 0.56],
    [1.85, 0.43, 0.55, -1.94, 2.1, -0.52, 1.82, 0.63, -0.48],
    [2, 0.77, 0.06, -0.08, 0.12, -0.08, 0.12, 0.18, 0],
  ],
}
const mix = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)
// Follow the actual ball in boot space. The animation never writes back to the simulation.
function dribble(m, tick, body, head, arms, legs, ball) {
  const t = (tick - m.start) / (m.end - m.start)
  const w = Math.sin(t * Math.PI),
    side = m.side
  const spin = m.kind === 'roulette',
    scissors = m.kind === 'skill'
  const fake = m.kind === 'fakeShot'
  const backswing = fake && tick < m.at ? Math.sin((Math.PI * (tick - m.start)) / (m.at - m.start)) : 0
  const sweep = Math.min(1, t / 0.43)
  const lean = side * (scissors ? -Math.sin(t * Math.PI * 2) : w)
  if (spin) body.parent.rotation.y += side * Math.PI * 2 * ease(Math.min(1, t * 1.12))
  body.rotation.z -= lean * 0.23
  body.rotation.x += w * 0.14
  body.rotation.y += lean * (spin ? 0.44 : 0.18)
  body.position.y -= w * 0.075
  body.rotation.x -= backswing * 0.19
  body.rotation.y -= side * backswing * 0.42
  head.rotation.x += backswing * 0.17
  head.rotation.z += lean * 0.17
  const legSide = scissors ? (sweep < 1 ? -side : side) : spin && t > 0.47 ? -side : side
  for (const [i, { thigh, calf, foot }] of legs.entries()) {
    const s = i ? 1 : -1
    const { arm, fore } = arms[i]
    arm.rotation.z += s * w * 0.81
    arm.rotation.x += s * lean * 0.88
    fore.rotation.x -= w * 0.37
    thigh.rotation.x -= w * 0.29
    calf.rotation.x += w * 0.48
    foot.rotation.x -= w * 0.19
    if (fake && s === -side && tick < m.at) {
      // Show the instep, then check the swing before the opposite foot pushes off.
      thigh.rotation.x = mix(thigh.rotation.x, 0.6, backswing)
      calf.rotation.x = mix(calf.rotation.x, 1.13, backswing)
      foot.rotation.x += backswing * 0.24
      arm.rotation.x += backswing * 0.47
      continue
    }
    if (fake && tick < m.at) {
      thigh.rotation.x -= 0.16 * backswing
      calf.rotation.x += 0.3 * backswing
      arm.rotation.z += s * 0.36 * backswing
      continue
    }
    if (s !== legSide) continue
    const over = scissors && sweep < 1
    const lift = over ? Math.sin(sweep * Math.PI) : 0
    const target = body.worldToLocal(ball.clone()).sub(thigh.position)
    target.x += over ? s * (sweep - 0.5) * 0.66 : 0
    target.y += over ? 0.06 + lift * 0.29 : 0.15
    target.z -= over ? 0.05 : 0.105
    const reach = Math.max(0.17, Math.min(0.657, target.length()))
    const bend = Math.acos(reach / 0.66)
    const amount = over
      ? Math.min(1, sweep * 5, (1 - sweep) * 6)
      : Math.min(1, fake ? (tick - m.at) / 3 : t * 7, (1 - t) * 6)
    thigh.rotation.x = mix(thigh.rotation.x, -Math.atan2(target.z, -target.y) - bend, amount)
    thigh.rotation.z = mix(
      thigh.rotation.z,
      Math.atan2(target.x, Math.hypot(target.y, target.z)),
      amount,
    )
    calf.rotation.x = mix(calf.rotation.x, 2 * bend, amount)
    foot.rotation.x = mix(foot.rotation.x, -thigh.rotation.x - calf.rotation.x, amount)
  }
}
// Aim the striking limb in the player's local space. Blend the correction out
// before recovery so the foot never follows a departing ball.
function alignStrike(m, phase, body, head, legs, ball) {
  const weight = ease(Math.max(0, 1 - Math.abs(phase - 1) * (phase < 1 ? 3 : 5)))
  if (!weight) return
  const target = body.parent.worldToLocal(ball)
  const overhead = m.kind === 'bicycle'
  if (phase < 1) {
    // Leave clearance on the approach. A deflection must not pull a player
    // backwards, sideways or into the ground during a missed attempt.
    const forward = overhead ? -target.z : target.z
    if (forward < -0.2 || forward > 1.35 || Math.abs(target.x) > 0.75 || Math.abs(target.y - m.height) > 0.5)
      return
    target.z += overhead ? 0.06 : -0.06
  }
  if (m.kind === 'header') {
    // Meet the ball with the forehead, keeping the neck above the shoulders.
    const roll = -Math.asin(Math.max(-0.4, Math.min(0.4, target.x / head.position.y)))
    const pitch = Math.asin(Math.max(-0.65, Math.min(0.65, (target.z - 0.313) / head.position.y)))
    body.rotation.z = mix(body.rotation.z, roll, weight)
    body.rotation.x = mix(body.rotation.x, pitch, weight)
    head.rotation.x = mix(head.rotation.x, 0.09 - pitch, weight)
    // Account for the lateral reach lost when the torso rolls and pitches together.
    const neck = head.position.clone().applyQuaternion(body.quaternion)
    body.position.x = mix(body.position.x, target.x - neck.x, weight)
    body.position.z = mix(body.position.z, target.z - neck.z - .29, weight)
    body.position.y = mix(body.position.y, target.y - neck.y - .065, weight)
    return
  }

  const air = overhead || m.kind === 'volley'
  // Offsets from the visible ball centre to the boot centre, in metres.
  target.z += overhead ? 0.30 : air ? -0.28 : -0.30
  target.y -= air ? 0.08 : 0.02
  reachWithBoot(body, legs[m.side === 1 ? 1 : 0], target, weight, air ? 0.22 : 0.12)
}

// A ground pass can leave the foot sideways. Approach the visible ball from
// the player's side, allowing for the longer toe and narrower inside edge.
export function groundStrike(body, leg, target, elapsed) {
  const distance = Math.hypot(target.x, target.z)
  if (distance < 0.01) return
  const weight = ease(Math.max(0, 1 - Math.abs(elapsed) / 4))
  const forward = Math.abs(target.z) / distance
  const clearance = 0.265 + 0.05 * forward ** 2
  target.x -= (target.x / distance) * clearance
  target.z -= (target.z / distance) * clearance
  target.y -= 0.025
  reachWithBoot(body, leg, target, weight, 0.18)
}

function reachWithBoot(body, { thigh, calf, foot, boot }, target, weight, maxShift) {
  const desired = target
    .sub(body.position)
    .applyQuaternion(body.quaternion.clone().invert())
    .sub(thigh.position)
  const center = () => body.worldToLocal(foot.localToWorld(boot.position.clone())).sub(thigh.position)
  // Flex the knee for a close ball before turning the hip. Bone lengths stay fixed.
  const upper = -calf.position.y,
    lower = -foot.position.y - boot.position.y
  const cosine = (desired.lengthSq() - upper ** 2 - lower ** 2) / (2 * upper * lower)
  const bend = Math.acos(Math.max(-0.85, Math.min(1, cosine)))
  calf.rotation.x = mix(calf.rotation.x, bend, weight)
  const turn = thigh.quaternion.clone().setFromUnitVectors(center().normalize(), desired.clone().normalize())
  // Limit the correction when the ball is already underneath the hip.
  const angle = 2 * Math.acos(Math.min(1, turn.w))
  thigh.quaternion.slerp(turn.multiply(thigh.quaternion), weight * Math.min(1, 1.3 / angle))
  const shift = desired.sub(center()).applyQuaternion(body.quaternion)
  shift.clampLength(0, maxShift)
  body.position.addScaledVector(shift, weight)
}

export function pose(m, tick, body, head, arms, legs, ball) {
  if (!m || tick < m.start || tick >= m.end) return
  if (m.axes) return dribble(m, tick, body, head, arms, legs, ball)
  const phase = tick <= m.at ? (tick - m.start) / (m.at - m.start) : 1 + (tick - m.at) / (m.end - m.at)
  if (m.yaw !== undefined && phase < 0.65) {
    const diff = m.yaw - body.parent.rotation.y
    body.parent.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - ease(phase / 0.65))
  }
  const w = ease(Math.min(1, phase * 4, (2 - phase) * 4))
  if (m.kind === 'shoulder' || m.kind === 'stagger') {
    const force = m.kind === 'shoulder' ? 1 : 0.86
    const lean = m.side * force * Math.sin((phase * Math.PI) / 2)
    body.rotation.z = -lean * 0.23
    body.rotation.y += lean * 0.35
    body.position.y -= Math.abs(lean) * 0.085
    head.rotation.z = lean * 0.24
    for (const [i, { arm, fore }] of arms.entries()) {
      const s = i ? 1 : -1
      arm.rotation.z += s * Math.abs(lean) * (s === m.side ? -0.11 : 0.85)
      arm.rotation.x += lean * s * 0.46
      fore.rotation.x -= Math.abs(lean) * 0.84
      legs[i].thigh.rotation.z += lean * 0.29
    }
    return
  }
  const keys = poses[m.kind]
  const j = keys.findIndex((k) => k[0] >= phase)
  const a = keys[Math.max(0, j - 1)],
    b = keys[j]
  const u = (phase - a[0]) / (b[0] - a[0] || 1)
  const f = mix(u, ease(u), 0.36)
  const [, hip, pitch, lead, knee, plant, bend, spread, reach] = a.map((v, i) => mix(v, b[i], f))
  const peak = Math.max(0, 1 - Math.abs(phase - 1) * 2.4)
  const adjust = m.kind === 'header' ? m.height - 1.88 : m.kind === 'bicycle' ? m.height - 1.8 : 0
  body.position.y = mix(body.position.y, Math.max(0.17, hip + adjust * peak), w)
  body.rotation.x = mix(body.rotation.x, pitch, w)
  body.rotation.y *= 1 - w
  body.rotation.z = m.kind === 'slide' ? 0.21 * w : 0
  if (m.kind === 'volley') {
    body.rotation.z = m.side * 0.29 * w
    body.rotation.y = m.side * 0.42 * w * Math.sin((phase - 1) * 3.1)
  }
  head.rotation.x = mix(head.rotation.x, -pitch * 0.42 + (m.kind === 'header' ? peak * 0.42 : 0), w)
  for (let i = 0; i < 2; i++) {
    const { thigh, calf, foot } = legs[i],
      { arm, fore } = arms[i]
    const s = i ? 1 : -1,
      striking = s === m.side
    const lift =
      m.kind === 'volley'
        ? Math.asin(Math.max(-0.83, Math.min(0.83, (m.height - 0.94) / 0.78))) * peak
        : 0
    const hipAngle = striking ? lead - lift : plant,
      kneeAngle = striking ? knee : bend
    thigh.rotation.x = mix(thigh.rotation.x, hipAngle - pitch, w)
    thigh.rotation.z = mix(thigh.rotation.z, s * (m.kind === 'slide' && !striking ? 0.52 : 0.07), w)
    calf.rotation.x = mix(calf.rotation.x, kneeAngle, w)
    foot.rotation.x = mix(foot.rotation.x, Math.max(-0.7, Math.min(0.72, -hipAngle - kneeAngle)), w)
    arm.rotation.x = mix(arm.rotation.x, reach + s * 0.28, w)
    arm.rotation.z = mix(arm.rotation.z, s * spread, w)
    fore.rotation.x = mix(fore.rotation.x, -0.48, w)
  }
  if (ball) alignStrike(m, phase, body, head, legs, ball)
}
