import { ROWS } from '../../core/constants'
import { TAU } from '../../core/math'
import { pierGeometry } from '../../core/pier'
import { surface, toScreen } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { fillRoundRect, shape } from '../shared/shapes'
import { LEAP_ROW } from './jumps'

/**
 * The message in a bottle: before the port still to be built, a message waits to be read. It floats at the end of
 * the dotted pier and dips in the water: what goes under its waterline, tilted like the swell, stays hidden.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawBottle(context: Context, view: SceneView): void {
  const { geometry, simulation, palette, reduced } = view
  const call = view.stops.findIndex(stop => stop.kind === 'call')
  if (call < 0) return
  const parallax = ROWS.parallax[LEAP_ROW]!
  const x = toScreen(view, geometry.stopX[call]! + (pierGeometry(view).length * 1.16) / parallax, parallax)
  if (x < -50 || x > geometry.width + 50) return
  const unit = geometry.softScale * 1.3
  const half = 9 * unit
  const y = (surface(view, LEAP_ROW, x - half) + surface(view, LEAP_ROW, x) * 2 + surface(view, LEAP_ROW, x + half)) / 4
  const slope = (surface(view, LEAP_ROW, x + half) - surface(view, LEAP_ROW, x - half)) / (2 * half)
  const waterline = y + 1.6 * unit
  const far = 44 * unit
  context.save()
  context.beginPath()
  context.moveTo(x - far, waterline - far * slope)
  context.lineTo(x + far, waterline + far * slope)
  context.lineTo(x + far, waterline - 70 * unit)
  context.lineTo(x - far, waterline - 70 * unit)
  context.closePath()
  context.clip()
  context.translate(x, waterline - 2.6 * unit)
  context.rotate(-0.42 + Math.atan(slope) * 0.5 + (reduced ? 0 : Math.sin(simulation.time * 1.3) * 0.09))
  context.scale(unit, unit)
  context.lineJoin = 'round'
  context.lineCap = 'round'
  context.fillStyle = palette.window
  context.fill(shape('bottle'))
  // The message, rolled up and tied with a ribbon.
  context.fillStyle = palette.foam
  fillRoundRect(context, [-6, -2.3, 9.4, 4.6], 1.2)
  context.fillStyle = palette.markerOn
  context.fillRect(-2.2, -2.3, 1.6, 4.6)
  context.strokeStyle = palette.hull
  context.lineWidth = 1.2
  context.stroke(shape('bottle'))
  context.fillStyle = palette.pile
  fillRoundRect(context, [13.1, -1.5, 3.3, 3], 0.8)
  context.restore()
  // A rim of foam where it cuts the water.
  context.fillStyle = palette.foam
  context.globalAlpha = 0.8
  context.beginPath()
  context.ellipse(x - 2.5 * unit, waterline + 0.3 * unit - 2.5 * unit * slope, 8.5 * unit, 1.1 * unit, Math.atan(slope), 0, TAU)
  context.fill()
  context.globalAlpha = 1
}
