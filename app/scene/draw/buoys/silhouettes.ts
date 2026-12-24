import { TAU } from '../../core/math'
import type { Palette } from '../../core/palette'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { shape } from '../shared/shapes'

/** The colours of a buoy for its state: white before the boat, capped with blue after, all blue for the current step. */
export interface BuoyColours {
  body: string
  cap: string
  lamp: string
  lit: number
}

/**
 * The turret of an education buoy, its lamp under a roof.
 * @param context The canvas, in the buoy's frame.
 * @param palette The colours.
 * @param colours The buoy's colours.
 * @returns Where the lamp is, for its rays.
 */
function drawTurret(context: Context, palette: Palette, colours: BuoyColours): [number, number] {
  context.fillStyle = colours.body
  context.fill(shape('can'))
  context.fillStyle = colours.cap
  context.fill(shape('canCap'))
  context.fillStyle = palette.hull
  context.fillRect(-1.1, -42.6, 2.2, 3.8)
  context.fillRect(-6.2, -44.6, 12.4, 2.2)
  context.fill(shape('roof'))
  context.fillStyle = palette.lamp
  context.fillRect(-3.6, -52.4, 7.2, 7.8)
  if (colours.lit > 0.01) {
    context.globalAlpha = colours.lit
    context.fillStyle = palette.glow
    context.fillRect(-3.6, -52.4, 7.2, 7.8)
    context.globalAlpha = 1
  }
  return [0, -48.5]
}

/**
 * How a flag flutters: two phases, near the mast and at its tip; still with reduced motion.
 * @param view The scene.
 * @param index The stop, which shifts the flutter.
 * @param amount How much it flutters.
 * @returns The offsets near the mast and at the tip.
 */
function flutter(view: SceneView, index: number, amount: number): [number, number] {
  if (view.reduced) return [0, 0]
  const time = view.simulation.time
  return [Math.sin(time * 6 + index) * amount, Math.sin(time * 6 + index + 1.3) * amount * 1.6]
}

/**
 * The pennant of the student job's drum, the fisherman's buoy.
 * @param context The canvas, in the buoy's frame.
 * @param view The scene.
 * @param index The stop.
 * @param colour Its colour.
 */
function drawPennant(context: Context, view: SceneView, index: number, colour: string): void {
  const [near, tip] = flutter(view, index, 1.1)
  context.fillStyle = colour
  context.beginPath()
  context.moveTo(1.1, -54)
  context.quadraticCurveTo(7.5, -53.4 + near, 14, -49.8 + tip)
  context.quadraticCurveTo(7.5, -47.6 + near, 1.1, -45.8)
  context.closePath()
  context.fill()
}

/**
 * The flag of the business's skiff.
 * @param context The canvas, in the buoy's frame.
 * @param view The scene.
 * @param index The stop.
 * @param colour Its colour.
 */
function drawSkiffFlag(context: Context, view: SceneView, index: number, colour: string): void {
  const [near, tip] = flutter(view, index, 0.9)
  context.fillStyle = colour
  context.beginPath()
  context.moveTo(-5.9, -51)
  context.quadraticCurveTo(1.5, -51.6 + near, 9, -50.4 + tip)
  context.lineTo(9, -42 + tip)
  context.quadraticCurveTo(1.5, -43.2 + near, -5.9, -42.4)
  context.closePath()
  context.fill()
}

/**
 * The silhouette of one buoy above the shared float, by kind of step. Returns where its number goes, and its lamp.
 * @param context The canvas, in the buoy's frame.
 * @param view The scene.
 * @param index The stop.
 * @param colours The buoy's colours.
 * @returns The height of the number, and the lamp with its ray radius, if it has one.
 */
export function drawBuoyShape(context: Context, view: SceneView, index: number, colours: BuoyColours): { textY: number, lamp: [number, number] | null, rayRadius: number } {
  const palette = view.palette
  const kind = view.stops[index]!.kind
  if (kind === 'education') return { textY: -19.4, lamp: drawTurret(context, palette, colours), rayRadius: 8.6 }
  if (kind === 'student-job') {
    context.fillStyle = colours.body
    context.fill(shape('drum'))
    context.fillStyle = colours.cap
    context.fill(shape('drumCap'))
    context.fillStyle = palette.hull
    context.fillRect(-1.1, -54, 2.2, 20.5)
    drawPennant(context, view, index, colours.lamp)
    return { textY: -17.4, lamp: null, rayRadius: 0 }
  }
  if (kind === 'business') {
    // The business: its own skiff, a light hull on its dark keel, a rubbing strake, a short mast and its flag.
    context.fillStyle = colours.body
    context.fill(shape('skiff'))
    context.fillStyle = palette.hull
    context.fill(shape('skiffKeel'))
    context.fillStyle = colours.cap
    context.fill(shape('skiffCap'))
    context.fillStyle = palette.hull
    context.fillRect(-8.1, -51, 2.2, 32)
    drawSkiffFlag(context, view, index, colours.lamp)
    return { textY: -9.3, lamp: null, rayRadius: 0 }
  }
  context.fillStyle = colours.body
  context.fill(shape('cone'))
  context.fillStyle = colours.cap
  context.fill(shape('coneCap'))
  context.fillStyle = palette.hull
  context.fillRect(-1.1, -52.6, 2.2, 7.6)
  context.fillStyle = palette.lamp
  context.beginPath()
  context.arc(0, -55.4, 4, 0, TAU)
  context.fill()
  if (colours.lit > 0.01) {
    context.globalAlpha = colours.lit
    context.fillStyle = palette.glow
    context.fill()
    context.globalAlpha = 1
  }
  return { textY: -17, lamp: [0, -55.4], rayRadius: 7 }
}
