import { ROWS } from '../../core/constants'
import { smooth, TAU } from '../../core/math'
import { surface, toScreen } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { shape } from '../shared/shapes'

/**
 * The fauna, kept quiet (Spec 04): it never competes with the boat. A fish leaps now and then, two shoals drift under
 * the foreground, two dolphins jump ahead of the bow on long moves, a whale blows far out (whale.ts). A seal and a
 * cormorant hold their rocks, a turtle swims off the first stop abroad, a bottle waits at the last port. With reduced
 * motion there is no leap, no dolphin and no whale, and the others stand still.
 */

/** The fish leap in the fourth row, in front of the boat. */
export const LEAP_ROW = 3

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
