import { ROWS } from '../engine/constants'
import { TAU, hash, smooth } from '../engine/math'
import { pierGeometry } from './piers'
import { surface, toScreen } from './sea'
import { fillRoundRect, shape } from '../engine/shapes'
import type { SceneView } from '../engine/types'
import { updateWhale } from './whale'

type Context = CanvasRenderingContext2D

/**
 * The fauna, kept quiet (Spec 04): it never competes with the boat. A fish leaps now and then, two shoals drift under
 * the foreground, two dolphins jump ahead of the bow on long moves, a whale blows far out (whale.ts). A seal and a
 * cormorant hold their rocks, a turtle swims off the first stop abroad, a bottle waits at the last port. With reduced
 * motion there is no leap, no dolphin and no whale, and the others stand still.
 */

/** The fish leap in the fourth row, in front of the boat. */
const LEAP_ROW = 3

/**
 * Advances the animals that come and go: the leaping fish and the whale.
 * @param view The scene.
 * @param seconds Time since the last frame, 0 to only settle the state.
 * @param voyage The stop the boat heads to, and whether the visitor asked for reduced motion.
 * @param voyage.goal The stop.
 * @param voyage.reduced Reduced motion.
 */
export function updateFauna(view: SceneView, seconds: number, voyage: { goal: number, reduced: boolean }): void {
  updateLeap(view, seconds, voyage.reduced)
  updateWhale(view, seconds, voyage.goal, voyage.reduced)
}

/**
 * Now and then, while the boat rests, a fish leaps away from its hull.
 * @param view The scene.
 * @param seconds Time since the last frame.
 * @param reduced The visitor asked for reduced motion.
 */
function updateLeap(view: SceneView, seconds: number, reduced: boolean): void {
  const { geometry, simulation } = view
  if (reduced) {
    simulation.fish = null
    return
  }
  if (simulation.fish) {
    if (simulation.time - simulation.fish.start > 1.3) {
      simulation.fish = null
      simulation.fishNext = simulation.time + 7 + Math.random() * 8
    }
    return
  }
  const idle = !simulation.move && !simulation.queue.length
  if (!idle || seconds <= 0 || simulation.time <= simulation.fishNext) return
  const side = Math.random() < 0.5 ? -1 : 1
  const reach = geometry.boatLength * 0.8 + Math.random() * Math.max(20, geometry.width * 0.5 - geometry.boatLength * 0.8 - 70)
  const x = toScreen(view, simulation.boatX) + side * reach
  if (x > 50 && x < geometry.width - 50) {
    simulation.fish = { x, camera: simulation.camera, start: simulation.time, direction: Math.random() < 0.5 ? -1 : 1 }
  }
  else simulation.fishNext = simulation.time + 1.5
}

/** How a pair of splashes looks, in units of the soft scale. */
interface SplashStyle {
  /** How far the drops fly apart, how high they rise, the size of each drop, and the pair's opacity. */
  spread: number
  lift: number
  size: [number, number]
  alpha: number
}

/**
 * Two splashes on the surface, one where an animal leaves the water and one where it dives back.
 * @param context The canvas.
 * @param view The scene.
 * @param splashes Each splash's place and its progress from 0 to 1.
 * @param style How the splashes look.
 */
function drawSplashPair(context: Context, view: SceneView, splashes: [number, number][], style: SplashStyle): void {
  const scale = view.geometry.softScale
  context.fillStyle = view.palette.foam
  for (const [splashX, progress] of splashes) {
    if (progress <= 0 || progress >= 1) continue
    context.globalAlpha = (1 - progress) * 0.9 * style.alpha
    for (const side of [-1, 1]) {
      const x = splashX + side * (3 + style.spread * progress) * scale
      context.beginPath()
      context.ellipse(x, surface(view, LEAP_ROW, x) - 1.5 * scale - style.lift * scale * Math.sin(progress * Math.PI), style.size[0] * scale, style.size[1] * scale * (1 - progress * 0.6), side * 0.5, 0, TAU)
      context.fill()
    }
  }
  context.globalAlpha = 1
}

/**
 * The leaping fish: an arc, two splashes.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawLeap(context: Context, view: SceneView): void {
  const { geometry, simulation } = view
  const fish = simulation.fish
  if (!fish) return
  const scale = geometry.softScale
  const time = simulation.time - fish.start
  const progress = time / 0.85
  const span = 42 * scale
  const height = 27 * scale
  const startX = fish.x - (simulation.camera - fish.camera) * ROWS.parallax[LEAP_ROW]!
  drawSplashPair(context, view, [[startX - fish.direction * span * 0.42, time / 0.55], [startX + fish.direction * span * 0.42, (time - 0.72) / 0.55]], { spread: 9, lift: 5, size: [3.6, 1.5], alpha: 1 })
  if (progress <= 0 || progress >= 1) return
  const x = startX + fish.direction * (progress - 0.5) * span
  const y = surface(view, LEAP_ROW, x) + 6 * scale - (height + 6 * scale) * 4 * progress * (1 - progress)
  context.save()
  context.translate(x, y)
  context.rotate(Math.atan2(-(height + 6 * scale) * 4 * (1 - 2 * progress), fish.direction * span))
  context.fillStyle = view.palette.fishJump
  context.beginPath()
  context.ellipse(0, 0, 7.6 * scale, 3 * scale, 0, 0, TAU)
  context.moveTo(-6 * scale, 0)
  context.lineTo(-12 * scale, -4.2 * scale)
  context.lineTo(-10.4 * scale, 0)
  context.lineTo(-12 * scale, 4.2 * scale)
  context.closePath()
  context.fill()
  context.restore()
}

/**
 * Two dolphins: they come only with the big wave of long moves, and jump ahead of the bow.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawDolphins(context: Context, view: SceneView): void {
  const { geometry, simulation } = view
  const strength = smooth((simulation.bigWaveEased - 0.3) / 0.5)
  if (strength < 0.03 || view.reduced) return
  const scale = geometry.softScale
  const direction = simulation.bigWaveDirection
  const boatX = toScreen(view, simulation.boatX)
  const span = 52 * scale
  const height = 25 * scale * strength
  for (let dolphin = 0; dolphin < 2; dolphin++) {
    const cycle = (simulation.time * 0.82 + dolphin * 0.47) % 1
    const progress = cycle / 0.64
    const centre = boatX + direction * (geometry.boatLength * (0.84 + 0.3 * dolphin) + span * 0.1)
    drawSplashPair(context, view, [[centre - direction * span * 0.44, cycle / 0.3], [centre + direction * span * 0.44, (cycle - 0.6) / 0.38]], { spread: 10, lift: 6, size: [4, 1.7], alpha: strength })
    if (progress >= 1) continue
    const x = centre + direction * (progress - 0.5) * span
    const y = surface(view, LEAP_ROW, x) + 8 * scale - (height + 8 * scale) * 4 * progress * (1 - progress)
    context.save()
    context.translate(x, y)
    context.rotate(direction * Math.atan2(-(height + 8 * scale) * 4 * (1 - 2 * progress), span))
    context.scale(direction * scale * 0.9, scale * 0.9)
    context.fillStyle = view.palette.fishJump
    context.fill(shape('dolphin'))
    context.restore()
  }
}

/**
 * The band of water under the foreground row, where the shoals and the turtle swim.
 * @param view The scene.
 * @returns Its top and bottom.
 */
function deepWater(view: SceneView): [number, number] {
  const { geometry } = view
  return [geometry.rowBase[ROWS.buoys]! + geometry.amplitude[ROWS.buoys]! + 12, geometry.height - 9]
}

/**
 * Two shoals of small fish drift under the foreground, one each way, seen through the water.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawShoals(context: Context, view: SceneView): void {
  const { geometry, simulation, palette } = view
  const [top, bottom] = deepWater(view)
  if (bottom - top < 22) return
  const scale = geometry.softScale
  const loop = geometry.width + 420
  const time = simulation.time
  context.fillStyle = palette.fish
  context.globalAlpha = palette.opacity.fish
  context.beginPath()
  for (let shoal = 0; shoal < 2; shoal++) {
    const direction = shoal ? -1 : 1
    const drift = (shoal ? 0.74 : 0.18) * loop + time * (shoal ? -13 : 17) * scale - simulation.camera * ROWS.parallax[ROWS.buoys]!
    const shoalX = ((drift % loop) + loop) % loop - 210
    if (shoalX < -70 * scale || shoalX > geometry.width + 70 * scale) continue
    const shoalY = top + (bottom - top) * (shoal ? 0.72 : 0.36)
    for (let fish = 0; fish < (shoal ? 5 : 7); fish++) {
      const size = (3.4 + hash(fish + shoal * 9) * 1.6) * scale
      const x = shoalX + (hash(fish * 3.3 + shoal) - 0.5) * 78 * scale + Math.sin(time * 0.6 + fish) * 4
      const y = shoalY + (hash(fish * 7.1 + shoal * 5) - 0.5) * Math.min(26 * scale, (bottom - top) * 0.5) + Math.sin(time * 0.8 + fish * 2.1) * 2
      const wag = Math.sin(time * 6 + fish * 1.7) * size * 0.3
      context.moveTo(x + size, y)
      context.ellipse(x, y, size, size * 0.42, 0, 0, TAU)
      context.moveTo(x - direction * size * 0.8, y)
      context.lineTo(x - direction * size * 1.75, y - size * 0.5 + wag)
      context.lineTo(x - direction * size * 1.75, y + size * 0.5 + wag)
      context.closePath()
    }
  }
  context.fill()
  context.globalAlpha = 1
}

/**
 * The turtle: off the first stop abroad, a shadow turning slowly under the foreground.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawTurtle(context: Context, view: SceneView): void {
  const { geometry, simulation, palette, reduced } = view
  const abroad = view.stops.findIndex(stop => stop.abroad)
  const [top, bottom] = deepWater(view)
  if (abroad < 0 || bottom - top < 30) return
  const scale = geometry.softScale
  const turn = reduced ? 0.9 : simulation.time * 0.14
  const radiusX = 50 * scale
  const radiusY = Math.min(9 * scale, (bottom - top) * 0.16)
  const x = toScreen(view, geometry.stopX[abroad]! - geometry.spacing * 0.27, ROWS.parallax[ROWS.buoys]) + radiusX * Math.cos(turn)
  const y = top + (bottom - top) * 0.6 + radiusY * Math.sin(turn)
  if (x < -30 * scale || x > geometry.width + 30 * scale) return
  const stroke = reduced ? 0 : Math.sin(simulation.time * 2.1) * 1.6
  context.save()
  context.translate(x, y)
  context.rotate(Math.atan2(radiusY * Math.cos(turn), -radiusX * Math.sin(turn)))
  context.scale(scale * 0.9, scale * 0.76)
  context.fillStyle = palette.fish
  context.globalAlpha = palette.opacity.fish
  context.beginPath()
  context.ellipse(0, 0, 8.6, 6.2, 0, 0, TAU)
  context.moveTo(13.3, 0)
  context.ellipse(10.6, 0, 2.7, 2.1, 0, 0, TAU)
  // Four flippers, the front ones rowing, and the tail.
  const flippers: [number, number][][] = [
    [[5, 4], [1 - stroke, 12.5], [-1.5 - stroke, 12], [2.5, 5.2]],
    [[5, -4], [2.5, -5.2], [-1.5 - stroke, -12], [1 - stroke, -12.5]],
    [[-6, 3.6], [-9.5, 7.6], [-11, 6.4], [-8, 2.2]],
    [[-6, -3.6], [-8, -2.2], [-11, -6.4], [-9.5, -7.6]],
    [[-8.2, 1], [-11.4, 0], [-8.2, -1]],
  ]
  for (const [first, ...rest] of flippers) {
    context.moveTo(...first!)
    for (const point of rest) context.lineTo(...point)
    context.closePath()
  }
  context.fill()
  context.globalAlpha = 1
  context.restore()
}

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

/**
 * The seal basks on its rock, and barely lifts its head.
 * @param context The canvas.
 * @param view The scene.
 * @param place Where it lies.
 * @param scale Its scale.
 */
export function drawSeal(context: Context, view: SceneView, place: [number, number], scale: number): void {
  context.save()
  context.translate(...place)
  context.rotate(view.reduced ? 0 : Math.sin(view.simulation.time * 0.55) * 0.03 - 0.01)
  context.scale(scale, scale)
  context.fillStyle = view.palette.isleShade
  context.fill(shape('seal'))
  context.restore()
}

/**
 * The cormorant dries its wings, beak to the wind, and shakes them now and then.
 * @param context The canvas.
 * @param view The scene.
 * @param place Where it stands.
 * @param scale Its scale.
 */
export function drawCormorant(context: Context, view: SceneView, place: [number, number], scale: number): void {
  const cycle = view.simulation.time % 9
  const shake = view.reduced || cycle > 0.9 ? 0 : Math.sin(cycle * 28) * 0.05 * Math.sin((cycle / 0.9) * Math.PI)
  context.save()
  context.translate(...place)
  context.scale(scale * (1 + shake), scale)
  context.fillStyle = view.palette.isleShade
  context.fill(shape('cormorant'))
  context.restore()
}
