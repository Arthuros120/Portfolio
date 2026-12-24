import { ROWS } from '../../core/constants'
import { clamp, TAU } from '../../core/math'
import { surface } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { isBuoy } from '../../model/kinds'
import { blink, drawNumber, drawRays } from '../shared/markers'
import { shape } from '../shared/shapes'
import { buoyScale, buoyX } from './place'
import { type BuoyColours, drawBuoyShape } from './silhouettes'
import { drawSwimmer } from './swimmer'

// The page needs it without the drawings (the mini-map's timeline): it lives in kinds.ts.
export { isBuoy }

/**
 * The colours of a buoy for its state, and the brightness of its lamp.
 * @param view The scene.
 * @param index The stop.
 * @param state 0 ahead of the boat, 1 passed, 2 current.
 * @returns Its colours.
 */
function buoyColours(view: SceneView, index: number, state: number): BuoyColours {
  const palette = view.palette
  const kind = view.stops[index]!.kind
  const hasLamp = kind === 'education' || kind === 'internship'
  return {
    body: state === 2 ? palette.markerOn : palette.buoy,
    cap: state === 2 ? palette.buoy : state ? palette.markerOn : palette.band,
    lamp: state ? palette.markerOn : palette.lamp,
    lit: state && hasLamp ? blink(view, index, kind) : 0,
  }
}

/**
 * One buoy: it rides the front row, pops when the boat reaches it, and carries the step's number. Its lamp lights up
 * when the boat passes, then blinks.
 * @param context The canvas.
 * @param view The scene.
 * @param index The stop.
 */
function drawBuoy(context: Context, view: SceneView, index: number): void {
  const { geometry, simulation, palette } = view
  const x = buoyX(view, index)
  if (x < -40 || x > geometry.width + 40) return
  const state = index === view.position ? 2 : index < view.position ? 1 : 0
  const scale = buoyScale(view) * (state === 2 ? 1.08 : 1)
  const half = 14 * scale
  const pop = Math.max(0, 1 - (simulation.time - simulation.reached[index]!) / 0.6)
  const size = scale * (1 + 0.14 * pop * Math.sin(pop * 9.4))
  const [left, middle, right] = [x - half, x, x + half].map(place => surface(view, ROWS.buoys, place)) as [number, number, number]
  const kind = view.stops[index]!.kind
  const colours = buoyColours(view, index, state)
  context.save()
  context.translate(x, Math.min(left, middle, right) + 1.5 * scale)
  context.rotate(clamp(Math.atan((right - left) / (2 * half)) * 0.3, -0.09, 0.09) + Math.sin(simulation.time * 1.5 + index * 1.9) * 0.035)
  context.scale(size, size)
  context.fillStyle = palette.hull
  if (kind !== 'business') context.fill(shape('float'))
  const { textY, lamp, rayRadius } = drawBuoyShape(context, view, index, colours)
  drawSwimmer(context, view, index, size)
  if (state === 2 && lamp && colours.lit > 0.02) {
    context.strokeStyle = palette.glow
    context.lineWidth = 1.8
    drawRays(context, lamp, rayRadius, 4.6, colours.lit)
  }
  // The step's number, drawn for the eye only: the HTML step list carries it for everyone (Spec 04, Semantics).
  drawNumber(context, String(index), [0, textY], { colour: state === 2 ? palette.buoyOnText : palette.buoyText, size: kind === 'internship' ? 14 : 15 })
  context.restore()
}

/**
 * The buoys of the steps, on the front row.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawBuoys(context: Context, view: SceneView): void {
  view.stops.forEach((stop, index) => {
    if (isBuoy(stop)) drawBuoy(context, view, index)
  })
}

/**
 * Eddies at the foot of the buoys, laid on the wave in front of them.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawBuoyRings(context: Context, view: SceneView): void {
  const scale = buoyScale(view)
  context.fillStyle = view.palette.foam
  context.globalAlpha = view.palette.opacity.whiteCap
  view.stops.forEach((stop, index) => {
    if (!isBuoy(stop)) return
    const centre = buoyX(view, index)
    if (centre < -60 || centre > view.geometry.width + 60) return
    for (const side of [-1, 1]) {
      const x = centre + side * 27 * scale
      const slope = Math.atan((surface(view, ROWS.buoys, x + 4) - surface(view, ROWS.buoys, x - 4)) / 8)
      context.beginPath()
      context.ellipse(x, surface(view, ROWS.buoys, x) + 1.4, 5.5 * scale, 1.4 * scale, slope, 0, TAU)
      context.fill()
    }
  })
  context.globalAlpha = 1
}
