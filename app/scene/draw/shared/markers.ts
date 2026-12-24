import { smooth } from '../../core/math'
import type { Context } from '../../core/types/canvas'
import type { StopKind } from '../../core/types/stops'
import type { SceneView } from '../../core/types/view'

/** The rays of a lit lamp: four short strokes around it. */
const RAY_ANGLES = [-0.26, -0.87, -2.27, -2.88]

/**
 * A lit lamp blinks with its own rhythm, as at sea: occulting for education (long on, briefly off), two flashes for an
 * internship, slow and regular for a port. Steady with reduced motion.
 * @param view The scene.
 * @param index The stop, which shifts its rhythm.
 * @param kind The rhythm's kind.
 * @returns Its brightness, from 0 to 1.
 */
export function blink(view: SceneView, index: number, kind: StopKind): number {
  if (view.reduced) return 1
  const time = view.simulation.time + index * 1.37
  /**
   * One flash, with soft edges.
   * @param phase Where the rhythm is.
   * @param start When the flash starts.
   * @param end When it ends.
   * @returns Its brightness.
   */
  const window = (phase: number, start: number, end: number) => smooth(Math.min(phase - start, end - phase) / 0.16)
  if (kind === 'internship') {
    const phase = time % 3.4
    return Math.max(window(phase, 0, 0.62), window(phase, 1, 1.62))
  }
  if (kind === 'education') return window(time % 3.3, 0, 2.35)
  return window(time % 4.6, 0, 2.5)
}

/**
 * Four short rays around the lamp of the current step, lit and out with it.
 * @param context The canvas.
 * @param centre The lamp.
 * @param radius Where the rays start.
 * @param length Their length.
 * @param alpha Their brightness.
 */
export function drawRays(context: Context, centre: [number, number], radius: number, length: number, alpha: number): void {
  context.lineCap = 'round'
  context.globalAlpha = alpha
  context.beginPath()
  for (const angle of RAY_ANGLES) {
    const [cosine, sine] = [Math.cos(angle), Math.sin(angle)]
    context.moveTo(centre[0] + cosine * radius, centre[1] + sine * radius)
    context.lineTo(centre[0] + cosine * (radius + length), centre[1] + sine * (radius + length))
  }
  context.stroke()
  context.globalAlpha = 1
}

/**
 * Writes a marker's number, centred.
 * @param context The canvas.
 * @param text The number, or a question mark.
 * @param place Its centre.
 * @param style Its colour and size.
 * @param style.colour Its colour.
 * @param style.size Its size in pixels.
 */
export function drawNumber(context: Context, text: string, place: [number, number], style: { colour: string, size: number }): void {
  context.fillStyle = style.colour
  context.font = `600 ${style.size.toFixed(1)}px ui-sans-serif, system-ui, sans-serif`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(text, ...place)
}
