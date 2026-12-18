import { ROWS } from './constants'
import { clamp, smooth, TAU } from './math'
import type { Palette } from './palette'
import { pierGeometry } from './piers'
import { surface, toScreen } from './sea'
import { shape } from './shapes'
import type { SceneStop, SceneView, StopKind } from './types'

type Context = CanvasRenderingContext2D

/** The rays of a lit lamp: four short strokes around it. */
const RAY_ANGLES = [-0.26, -0.87, -2.27, -2.88]

/**
 * A step marked by a buoy rather than a pier: education, student job, internship, and the business's skiff.
 * @param stop The stop.
 * @returns True for a buoy.
 */
export function isBuoy(stop: SceneStop | undefined): boolean {
  return !!stop && stop.kind !== 'job' && stop.kind !== 'call' && stop.kind !== 'start'
}

/**
 * Where a buoy floats, on the screen: buoys sit on the front row and scroll with it.
 * @param view The scene.
 * @param index The stop.
 * @returns Its place.
 */
function buoyX(view: SceneView, index: number): number {
  return toScreen(view, view.geometry.stopX[index]!, ROWS.parallax[ROWS.buoys])
}

/**
 * The size of the buoys.
 * @param view The scene.
 * @returns Their scale.
 */
export function buoyScale(view: SceneView): number {
  return (0.7 + 0.3 * Math.min(1, view.geometry.scale)) * view.geometry.pinScale
}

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

/** The colours of a buoy for its state: white before the boat, capped with blue after, all blue for the current step. */
interface BuoyColours {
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
function drawBuoyShape(context: Context, view: SceneView, index: number, colours: BuoyColours): { textY: number, lamp: [number, number] | null, rayRadius: number } {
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

/**
 * The marker under the pointer: a buoy first, they are in front, then a pier.
 * @param view The scene.
 * @param x Where the click landed.
 * @param y Its height.
 * @returns The stop, or -1.
 */
export function pickStop(view: SceneView, x: number, y: number): number {
  const scale = buoyScale(view)
  const buoy = view.stops.findIndex((stop, index) => {
    if (!isBuoy(stop)) return false
    const centre = buoyX(view, index)
    const top = surface(view, ROWS.buoys, centre)
    return Math.abs(x - centre) < 24 * scale + 6 && y > top - 66 * scale && y < top + 16
  })
  if (buoy >= 0) return buoy
  const pier = pierGeometry(view)
  const deck = view.geometry.rowBase[ROWS.boat]! + 2
  return view.stops.findIndex((stop, index) => {
    if (isBuoy(stop)) return false
    const across = x - toScreen(view, view.geometry.stopX[index]!)
    const onDeck = Math.abs(across) < pier.length + 6 && y > deck + pier.top - 10 * pier.unit && y < deck + 16
    const onOffice = Math.abs(across - pier.officeX) < pier.officeHalf + 8 && y > deck + pier.top - pier.officeHeight - 24 * pier.unit && y < deck
    return onDeck || onOffice
  })
}
