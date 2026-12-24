import { smooth, TAU } from '../../core/math'
import type { Palette } from '../../core/palette'
import type { Context } from '../../core/types/canvas'
import type { BoatState } from '../../core/types/simulation'
import type { SceneView } from '../../core/types/view'

/** The helmsman's body at this frame, in the boat's drawing units (mockup scene). */
interface Body {
  halfWidth: number
  torso: number
  headRadius: number
  armWidth: number
  headY: number
  growth: number
}

/**
 * The tiller pivots on the head of the rudder; its handle moves with the helm.
 * @param boat The boat.
 * @returns Where the handle is.
 */
function tillerHandle(boat: BoatState): [number, number] {
  const angle = -0.278 + boat.tiller
  return [-50 + 7.28 * Math.cos(angle), -18.4 + 7.28 * Math.sin(angle)]
}

/**
 * The sizes of the helmsman: the torso grows faster than the head, which is what tells his age.
 * @param view The scene.
 * @returns His body.
 */
function bodyOf(view: SceneView): Body {
  const growth = view.simulation.boat.growth
  const breath = view.reduced ? 0 : Math.sin(view.simulation.time * 1.7) * 0.2
  const torso = 5.8 + 8.2 * growth + breath
  const headRadius = 3.55 + 0.85 * growth
  return { halfWidth: 3.7 + 1.55 * growth, torso, headRadius, armWidth: 2.7 + 0.9 * growth, headY: -torso - headRadius - 0.2, growth }
}

/**
 * The spurt of growth at each stop: he stretches up, then settles.
 * @param view The scene.
 * @returns The vertical stretch, 0 at rest.
 */
function spurt(view: SceneView): number {
  const { boat, time } = view.simulation
  const progress = (time - boat.spurtTime) / 0.7
  if (view.reduced || progress <= 0 || progress >= 1) return 0
  return 0.17 * boat.spurtDirection * Math.sin(progress * 6.9) * (1 - progress)
}

/**
 * The cap: its peak says where he looks. It fades while the graduate cap comes on.
 * @param context The canvas, in the helmsman's frame.
 * @param boat The boat.
 * @param body His body.
 * @param palette The colours.
 */
function drawCap(context: Context, boat: BoatState, body: Body, palette: Palette): void {
  const { headRadius, headY } = body
  context.fillStyle = palette.hat
  context.beginPath()
  context.arc(0, headY - 0.9, headRadius + 0.4, Math.PI, TAU)
  context.closePath()
  context.fill()
  if (boat.cap >= 0.99) return
  context.globalAlpha = 1 - boat.cap
  context.strokeStyle = palette.hat
  context.lineWidth = 1.7
  context.beginPath()
  context.moveTo(boat.look * (headRadius - 0.6), headY - 0.75)
  context.lineTo(boat.look * (headRadius + 2.9), headY - 0.2)
  context.stroke()
  context.globalAlpha = 1
}

/**
 * The graduate cap of the education steps: the square lands on the crown with a small bounce, its tassel hangs on the
 * side opposite to his gaze.
 * @param context The canvas, in the helmsman's frame.
 * @param view The scene.
 * @param body His body.
 */
function drawGraduateCap(context: Context, view: SceneView, body: Body): void {
  const { boat, time } = view.simulation
  const palette = view.palette
  const share = boat.cap
  if (share <= 0.01) return
  const bounce = share >= 1 ? 1 : smooth(share) * (1 + 0.3 * Math.sin(share * Math.PI))
  const width = (body.headRadius + 2.7) * bounce
  const depth = 1.75 * bounce
  const thickness = 0.95 * bounce
  const base = body.headY - body.headRadius - 1
  const tasselX = -boat.look * width * 0.62
  const tasselY = base + depth * 0.38
  const swing = view.reduced ? 0 : Math.sin(time * 2.6) * 0.6
  context.fillStyle = palette.hatBand
  context.beginPath()
  context.moveTo(-width, base)
  context.lineTo(0, base + depth)
  context.lineTo(width, base)
  context.lineTo(width, base + thickness)
  context.lineTo(0, base + depth + thickness)
  context.lineTo(-width, base + thickness)
  context.closePath()
  context.fill()
  context.fillStyle = palette.hat
  context.beginPath()
  context.moveTo(-width, base)
  context.lineTo(0, base - depth)
  context.lineTo(width, base)
  context.lineTo(0, base + depth)
  context.closePath()
  context.fill()
  context.globalAlpha = Math.min(1, share * 1.4)
  context.strokeStyle = palette.hull
  context.fillStyle = palette.hull
  context.lineWidth = 0.9
  context.beginPath()
  context.moveTo(0, base - 0.1)
  context.lineTo(tasselX, tasselY)
  context.lineTo(tasselX + swing, tasselY + 3.9)
  context.stroke()
  context.fillRect(tasselX + swing - 0.8, tasselY + 3.5, 1.6, 2.3)
  context.beginPath()
  context.arc(0, base - 0.1, 0.75, 0, TAU)
  context.fill()
  context.globalAlpha = 1
}

/**
 * The other arm shows only when he waves: it passes in front of his head.
 * @param context The canvas, in the helmsman's frame.
 * @param view The scene.
 * @param body His body.
 */
function drawWavingArm(context: Context, view: SceneView, body: Body): void {
  const { boat, time } = view.simulation
  if (boat.wave <= 0.01) return
  const share = smooth(boat.wave)
  const angle = 1.2 + (-0.95 + 0.4 * Math.sin((time - boat.hail) * 12) - 1.2) * share
  const length = 7 + 2.4 * body.growth
  const shoulder: [number, number] = [body.halfWidth - 1.6, -body.torso * 0.72]
  const hand: [number, number] = [shoulder[0] + Math.cos(angle) * length, shoulder[1] + Math.sin(angle) * length]
  context.strokeStyle = view.palette.coat
  context.lineWidth = body.armWidth
  context.beginPath()
  context.moveTo(...shoulder)
  context.lineTo(...hand)
  context.stroke()
  context.fillStyle = view.palette.head
  context.globalAlpha = share
  context.beginPath()
  context.arc(...hand, body.armWidth * 0.42, 0, TAU)
  context.fill()
  context.globalAlpha = 1
}

/**
 * The helmsman, hand on the tiller, in the boat's frame. He leans against the heel, turns his head and waves.
 * @param context The canvas, in the boat's frame.
 * @param view The scene.
 */
export function drawSailor(context: Context, view: SceneView): void {
  const { boat } = view.simulation
  const palette = view.palette
  const body = bodyOf(view)
  const stretch = spurt(view)
  const scaleX = 1 - stretch * 0.3
  const scaleY = 1 + stretch
  const seat: [number, number] = [-34.2, -14]
  const handle = tillerHandle(boat)
  context.strokeStyle = palette.hull
  context.lineWidth = 1.8
  context.beginPath()
  context.moveTo(...handle)
  context.lineTo(-50, -18.4)
  context.stroke()
  context.save()
  context.translate(...seat)
  context.rotate(boat.lean)
  context.scale(scaleX, scaleY)
  const { halfWidth, torso } = body
  const shoulder = Math.min(4.5, torso * 0.42)
  context.fillStyle = palette.coat
  context.beginPath()
  context.moveTo(-halfWidth, 0)
  context.lineTo(-halfWidth + 0.5, shoulder - torso)
  context.quadraticCurveTo(-halfWidth + 1, -torso, 0, -torso)
  context.quadraticCurveTo(halfWidth - 1, -torso, halfWidth - 0.5, shoulder - torso)
  context.lineTo(halfWidth, 0)
  context.closePath()
  context.fill()
  // The arm on the tiller runs from the shoulder to the handle, brought back into the leaning, stretched torso's frame.
  const cosine = Math.cos(boat.lean)
  const sine = Math.sin(boat.lean)
  const across = handle[0] + 0.4 - seat[0]
  const down = handle[1] - 0.2 - seat[1]
  const hand: [number, number] = [(across * cosine + down * sine) / scaleX, (down * cosine - across * sine) / scaleY]
  context.strokeStyle = palette.coat
  context.lineWidth = body.armWidth
  context.beginPath()
  context.moveTo(-1.3, -torso * 0.67)
  context.lineTo(...hand)
  context.stroke()
  context.fillStyle = palette.head
  context.beginPath()
  context.arc(...hand, body.armWidth * 0.4, 0, TAU)
  context.fill()
  context.beginPath()
  context.arc(0, body.headY, body.headRadius, 0, TAU)
  context.fill()
  drawCap(context, boat, body, palette)
  drawGraduateCap(context, view, body)
  drawWavingArm(context, view, body)
  context.restore()
}
