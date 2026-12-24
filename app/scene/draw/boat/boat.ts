import { smooth } from '../../core/math'
import { toScreen } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { fillRoundRect, shape } from '../shared/shapes'
import { drawSailor } from './sailor'

/**
 * The Mac, seen from the front and open on the cabin at IT steps: a dark frame, a lit screen with three lines of code
 * and a blinking cursor, on an aluminium base, no logo. It lands with a small bounce.
 * @param context The canvas, in the boat's frame.
 * @param view The scene.
 */
function drawMac(context: Context, view: SceneView): void {
  const { boat, time } = view.simulation
  const palette = view.palette
  const share = boat.mac
  const bounce = share >= 1 ? 1 : smooth(share) * (1 + 0.3 * Math.sin(share * Math.PI))
  context.save()
  context.translate(-5.9, -27)
  context.scale(bounce, bounce)
  context.fillStyle = palette.macBase
  fillRoundRect(context, [-9.2, -2, 18.4, 2], [0.6, 0.6, 1, 1])
  context.fillStyle = palette.mac
  context.fillRect(-1.8, -2, 3.6, 0.55)
  fillRoundRect(context, [-6.8, -11.8, 13.6, 9.8], 1.3)
  context.fillStyle = palette.macScreen
  fillRoundRect(context, [-5.9, -10.9, 11.8, 8], 0.6)
  context.fillStyle = palette.mac
  fillRoundRect(context, [-1.4, -11, 2.8, 0.9], [0, 0, 0.45, 0.45])
  context.fillStyle = palette.macText
  context.fillRect(-4.6, -9, 4.8, 1)
  context.fillRect(-3.2, -5, 3.2, 1)
  context.fillStyle = palette.macDot
  context.fillRect(-3.2, -7, 6.6, 1)
  if (view.reduced || (time * 1.6) % 1 < 0.6) {
    context.fillStyle = palette.macText
    context.fillRect(0.7, -5.2, 0.9, 1.4)
  }
  context.restore()
}

/**
 * The mast, the boom and the pennant, which flutters in the wind.
 * @param context The canvas, in the boat's frame.
 * @param view The scene.
 */
function drawRig(context: Context, view: SceneView): void {
  const palette = view.palette
  const time = view.simulation.time
  context.fillStyle = palette.hull
  context.fillRect(3.5, -137, 2.6, 127)
  context.strokeStyle = palette.hull
  context.lineWidth = 2.2
  context.beginPath()
  context.moveTo(4.5, -43.2)
  context.lineTo(-45.5, -41.1)
  context.stroke()
  const near = Math.sin(time * 7) * 1.6
  const far = Math.sin(time * 7 + 1.3) * 2.2
  context.fillStyle = palette.flag
  context.beginPath()
  context.moveTo(6.1, -137)
  context.lineTo(6.1, -146)
  context.quadraticCurveTo(13, -147 + near, 21, -142.5 + far)
  context.quadraticCurveTo(13, -141 + near, 6.1, -139)
  context.closePath()
  context.fill()
}

/**
 * The sailboat: sails, rig, helmsman, cabin and hull. It heels, pitches with the wave and squashes when the gust hits;
 * the sails never warp.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawBoat(context: Context, view: SceneView): void {
  const { geometry, simulation } = view
  const { boat } = simulation
  const palette = view.palette
  // The boat turns through a thin sliver, never through nothing.
  const face = Math.abs(boat.face) < 0.03 ? (boat.face < 0 ? -0.03 : 0.03) : boat.face
  context.save()
  context.translate(toScreen(view, simulation.boatX), boat.y)
  context.rotate(boat.angle + boat.pitch)
  context.scale(geometry.boatScale * face * (1 + boat.squash * 0.05), geometry.boatScale * (1 - boat.squash * 0.05))
  context.lineJoin = 'round'
  context.lineCap = 'round'
  context.fillStyle = palette.sail
  context.fill(shape('mainSail'))
  context.fillStyle = palette.jib
  context.fill(shape('jib'))
  drawRig(context, view)
  drawSailor(context, view)
  context.fillStyle = palette.hull
  context.fill(shape('cabin'))
  context.fill(shape('hull'))
  context.fillStyle = palette.window
  context.beginPath()
  context.arc(-8, -20.6, 2.5, Math.PI * 0.5, Math.PI * 1.5)
  context.arc(11, -20.6, 2.5, Math.PI * 1.5, Math.PI * 0.5)
  context.closePath()
  context.fill()
  if (boat.mac > 0.01) drawMac(context, view)
  context.restore()
}
