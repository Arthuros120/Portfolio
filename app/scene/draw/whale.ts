import { ISLET_STOPS, ISLETS_PARALLAX, ROWS } from '../engine/constants'
import { isBuoy } from './markers'
import { TAU, smooth } from '../engine/math'
import { pierGeometry } from './piers'
import { surface, toScreen } from './sea'
import { shape } from '../engine/shapes'
import type { SceneView, Whale } from '../engine/types'

type Context = CanvasRenderingContext2D

/** The whale swims in the second row of waves, far out: its crests hide the bottom of her back. */
const WHALE_ROW = 1

/** Seconds from her first breath to the last ring of her dive. */
const WHALE_SECONDS = 8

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
 * Where the whale may blow: far out, away from the boat, the piers and the islets that would hide her. With no room
 * free, she waits.
 * @param view The scene.
 * @returns Her place on the screen, or null.
 */
function whalePlace(view: SceneView): number | null {
  const { geometry, simulation, stops } = view
  const scale = geometry.softScale
  const boatX = toScreen(view, simulation.boatX)
  const pierLength = pierGeometry(view).length
  const small = geometry.width < 560
  const inner = (small ? 26 : 58) * scale
  const outer = (small ? 54 : 92) * scale
  const busy: [number, number][] = [[boatX - geometry.boatLength * 1.05, boatX + geometry.boatLength * 1.05]]
  stops.forEach((stop, index) => {
    if (isBuoy(stop)) return
    const pierX = toScreen(view, geometry.stopX[index]!)
    busy.push([pierX - pierLength - 8, pierX + pierLength + 8])
  })
  // The islets are drawn only when they fit (islets.ts): then they take their room too.
  if ((0.5 * ISLETS_PARALLAX * geometry.spacing - geometry.boatLength * 0.5 - 14 * scale) / 66 >= 0.45) {
    for (const stop of ISLET_STOPS) {
      const isletX = geometry.focusX + ((stop + 0.5) * geometry.spacing - simulation.camera) * ISLETS_PARALLAX
      busy.push([isletX - 72 * scale, isletX + 72 * scale])
    }
  }
  for (let attempt = 0; attempt < 10; attempt++) {
    const x = Math.random() * geometry.width
    const away = x < boatX ? -1 : 1
    const left = Math.min(x - away * inner, x + away * outer)
    const right = Math.max(x - away * inner, x + away * outer)
    if (left < 10 || right > geometry.width - 10) continue
    if (!busy.some(([start, end]) => left < end && right > start)) return x
  }
  return null
}

/**
 * Whether the whale may come now: the boat has rested a while and her time has come. At the departure she waits until
 * the demonstration has shown once, so the two never compete.
 * @param view The scene.
 * @param goal The stop the boat rests at or heads to.
 * @returns True when she may come.
 */
function whaleMayCome(view: SceneView, goal: number): boolean {
  const simulation = view.simulation
  const idle = !simulation.move && !simulation.queue.length
  const shown = simulation.used || simulation.demoShown || goal !== 0
  return idle && simulation.idle > 1.2 && simulation.time > simulation.whaleNext && !simulation.demo && shown
}

/**
 * The whale: far out, once the boat has rested a while and the demonstration has gone by. Every other time her calf
 * follows her; on a phone she comes alone and swims a shorter way, for want of room. Never with reduced motion.
 * @param view The scene.
 * @param seconds Time since the last frame.
 * @param goal The stop the boat rests at or heads to.
 * @param reduced The visitor asked for reduced motion.
 */
export function updateWhale(view: SceneView, seconds: number, goal: number, reduced: boolean): void {
  const { geometry, simulation } = view
  if (reduced) {
    simulation.whale = null
    return
  }
  if (simulation.whale) {
    if (simulation.time - simulation.whale.start > WHALE_SECONDS) {
      simulation.whale = null
      simulation.whaleNext = simulation.time + 22 + Math.random() * 20
    }
    return
  }
  if (seconds <= 0 || !whaleMayCome(view, goal)) return
  const x = whalePlace(view)
  if (x === null) {
    simulation.whaleNext = simulation.time + 2
    return
  }
  const small = geometry.width < 560
  simulation.whaleCount += 1
  simulation.whale = {
    x,
    camera: simulation.camera,
    start: simulation.time,
    direction: x < toScreen(view, simulation.boatX) ? -1 : 1,
    calf: !small && simulation.whaleCount % 2 === 1,
    speed: small ? 3.6 : 8.5,
  }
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
