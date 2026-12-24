import { ROWS } from '../../core/constants'
import { smooth, TAU } from '../../core/math'
import { surface } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { Whale } from '../../core/types/simulation'
import type { SceneView } from '../../core/types/view'
import { shape } from '../shared/shapes'

/** The whale swims in the second row of waves, far out: its crests hide the bottom of her back. */
const WHALE_ROW = 1

/** One swimmer of the pod: the mother, or her calf a little behind. */
interface Swimmer {
  /** Its place behind the mother, in units; its delay, in seconds; its size; whether it shows its tail when it dives. */
  offset: number
  delay: number
  size: number
  tail: boolean
}

const MOTHER: Swimmer = { offset: 0, delay: 0, size: 1, tail: true }
const CALF: Swimmer = { offset: -40, delay: 0.7, size: 0.56, tail: false }

/** Where one swimmer is in this frame. */
interface Swim {
  x: number
  /** The surface under it. */
  waterline: number
  /** Seconds since it came up. */
  time: number
  /** Its scale. */
  size: number
  /** How far its back is out of the water, from 0 to 1. */
  back: number
  direction: number
}

/**
 * Where one swimmer of the pod is in this frame.
 * @param view The scene.
 * @param whale The whale.
 * @param swimmer The mother or her calf.
 * @returns Its place, or null before it comes up.
 */
function swimOf(view: SceneView, whale: Whale, swimmer: Swimmer): Swim | null {
  const { geometry, simulation } = view
  const time = simulation.time - whale.start - swimmer.delay
  if (time <= 0) return null
  const unit = geometry.softScale * 0.92
  const size = unit * swimmer.size
  // She keeps her place in the world while the camera moves.
  const anchor = whale.x - (simulation.camera - whale.camera) * ROWS.parallax[WHALE_ROW]!
  const x = anchor + whale.direction * (swimmer.offset * unit + whale.speed * unit * time)
  // The back surfaces, glides, then sinks.
  const back = time < 2.5 ? smooth(time / 0.9) : 1 - smooth((time - 2.5) / 1.1)
  return { x, waterline: surface(view, WHALE_ROW, x) + 1.5, time, size, back, direction: whale.direction }
}

/**
 * The back and the dorsal fin, behind the crests of her row.
 * @param context The canvas.
 * @param view The scene.
 * @param swim The swimmer.
 */
function drawBack(context: Context, view: SceneView, swim: Swim): void {
  const { x, waterline, size, back, direction } = swim
  context.fillStyle = view.palette.whale
  context.beginPath()
  context.ellipse(x, waterline, 21 * size, 7.2 * size * back, 0, Math.PI, TAU)
  context.ellipse(x, waterline, 21 * size, 2 * size, 0, 0, Math.PI)
  context.fill()
  const finX = x - direction * 8 * size
  const finY = waterline - 6.6 * size * back
  context.beginPath()
  context.moveTo(finX + direction * 3.2 * size, finY + 0.6 * size)
  context.lineTo(finX - direction * 2.4 * size, finY - 3 * size * back)
  context.lineTo(finX - direction * 3.4 * size, finY + 1.8 * size)
  context.closePath()
  context.fill()
}

/**
 * The blow: two plumes that open, and a few drops falling back.
 * @param context The canvas.
 * @param view The scene.
 * @param swim The swimmer.
 */
function drawBlow(context: Context, view: SceneView, swim: Swim): void {
  const { x, waterline, size, back, direction, time } = swim
  const progress = (time - 0.75) / 1.6
  if (progress <= 0 || progress >= 1) return
  const rise = smooth(progress / 0.25)
  const holeX = x + direction * 12 * size
  const holeY = waterline - 5.9 * size * back
  const height = 15 * size * rise
  context.strokeStyle = view.palette.farHull
  context.fillStyle = view.palette.farHull
  context.lineCap = 'round'
  context.globalAlpha = progress < 0.55 ? 1 : 1 - (progress - 0.55) / 0.45
  context.lineWidth = Math.max(1, 1.5 * size)
  context.beginPath()
  for (const side of [-1, 1]) {
    context.moveTo(holeX, holeY - 1.5 * size)
    context.quadraticCurveTo(holeX + side * 0.5 * size, holeY - height * 0.8, holeX + side * 5.4 * size * rise, holeY - height)
  }
  context.stroke()
  for (let drop = 0; drop < 4; drop++) {
    const side = drop % 2 ? 1 : -1
    const fall = (progress * 1.7 + drop * 0.27) % 1
    context.beginPath()
    context.arc(holeX + side * (5.6 + 2.4 * fall + (drop > 1 ? 2 : 0)) * size * rise, holeY - height + (1.5 + 9 * fall * fall) * size, Math.max(0.6, 1.05 * size * (1 - fall * 0.5)), 0, TAU)
    context.fill()
  }
  context.globalAlpha = 1
}

/**
 * The tail rises, streams, then slips under the water; drops run off it while it stands.
 * @param context The canvas.
 * @param view The scene.
 * @param swim The mother.
 */
function drawFluke(context: Context, view: SceneView, swim: Swim): void {
  const { x, size, direction } = swim
  const dive = swim.time - 3.3
  const rise = smooth(dive / 1.0)
  const sink = smooth((dive - 1.7) / 1.4)
  const shown = rise * (1 - sink)
  if (dive <= 0 || shown <= 0.01) return
  const tailX = x + direction * 4 * size
  const water = surface(view, WHALE_ROW, tailX)
  context.save()
  context.translate(tailX, water + 2 + (1 - shown) * 19 * size)
  context.rotate(direction * (0.3 * (1 - rise) - 0.14 * sink))
  context.scale(size, size)
  context.fillStyle = view.palette.whale
  context.fill(shape('fluke'))
  context.restore()
  if (rise <= 0.6 || sink >= 0.5) return
  context.fillStyle = view.palette.farHull
  for (const side of [-1, 1]) {
    for (let drop = 0; drop < 2; drop++) {
      const fall = (dive * 1.3 + drop * 0.5 + (side > 0 ? 0.25 : 0)) % 1
      context.globalAlpha = 0.9 * (1 - fall)
      context.beginPath()
      context.arc(tailX + side * (9.6 - drop * 3.2) * size, water + 2 - (14 - drop * 1.6) * size * shown + (1 + 11 * fall * fall) * size, Math.max(0.6, 0.95 * size), 0, TAU)
      context.fill()
    }
  }
  context.globalAlpha = 1
}

/**
 * The foam in front of the crests: along the back, then the two rings the tail leaves when it slips under.
 * @param context The canvas.
 * @param view The scene.
 * @param swim The swimmer.
 * @param tail It shows its tail.
 */
function drawWhaleFoam(context: Context, view: SceneView, swim: Swim, tail: boolean): void {
  const { x, waterline, size, back, direction } = swim
  context.fillStyle = view.palette.foam
  if (back > 0.01) {
    context.globalAlpha = 0.85 * back
    context.beginPath()
    context.ellipse(x, waterline + 1.1 * size, 24 * size * (0.75 + 0.25 * back), 1.6 * size, 0, 0, TAU)
    context.fill()
  }
  const dive = swim.time - 3.3
  if (tail && dive > 0) {
    const shown = smooth(dive / 1.0) * (1 - smooth((dive - 1.7) / 1.4))
    const tailX = x + direction * 4 * size
    const water = surface(view, WHALE_ROW, tailX)
    context.strokeStyle = view.palette.foam
    for (let ring = 0; ring < 2; ring++) {
      const spread = (dive - 2.2 - ring * 0.35) / 1.5
      if (spread <= 0 || spread >= 1) continue
      context.globalAlpha = (1 - spread) * 0.9
      context.lineWidth = Math.max(0.8, (1.8 - spread) * size)
      context.beginPath()
      context.ellipse(tailX, water + 1.5 * size, (6 + 20 * spread) * size, (1.6 + 4 * spread) * size, 0, 0, TAU)
      context.stroke()
    }
    if (shown > 0.05) {
      context.globalAlpha = 0.85 * Math.min(1, shown * 2)
      context.beginPath()
      context.ellipse(tailX, water + 0.8 * size, 8 * size, 1.3 * size, 0, 0, TAU)
      context.fill()
    }
  }
  context.globalAlpha = 1
}

/**
 * Draws the whale and her calf. Behind her row of waves, which hides the bottom of the body; in front of it, the foam.
 * @param context The canvas.
 * @param view The scene.
 * @param front False for the body, before the row; true for the foam, after it.
 */
export function drawWhale(context: Context, view: SceneView, front: boolean): void {
  const whale = view.simulation.whale
  if (!whale) return
  for (const swimmer of whale.calf ? [MOTHER, CALF] : [MOTHER]) {
    const swim = swimOf(view, whale, swimmer)
    if (!swim) continue
    if (front) {
      drawWhaleFoam(context, view, swim, swimmer.tail)
      continue
    }
    if (swim.back > 0.01) {
      drawBack(context, view, swim)
      drawBlow(context, view, swim)
    }
    if (swimmer.tail) drawFluke(context, view, swim)
  }
}
