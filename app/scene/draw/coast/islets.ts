import { ISLETS_PARALLAX } from '../../core/constants'
import { TAU } from '../../core/math'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { drawCormorant, drawSeal } from '../fauna/shore'

/** One islet to draw: its place on the screen, its base, its scale. */
interface Islet {
  x: number
  base: number
  scale: number
}

/**
 * Draws a rock: a flat foot in the sea and a rounded top.
 * @param context The canvas, filled with the rock's colour.
 * @param islet Where the islet stands.
 * @param size The rock's width and height, at scale 1.
 * @param offset The rock's offset from the islet's centre, at scale 1.
 */
function drawRock(context: Context, islet: Islet, size: [number, number], offset = 0): void {
  const { base, scale } = islet
  const x = islet.x + offset * scale
  const width = size[0] * scale
  const height = size[1] * scale
  context.beginPath()
  context.moveTo(x - width / 2, base + 40)
  context.lineTo(x - width / 2, base)
  context.bezierCurveTo(x - width * 0.42, base - height * 1.25, x - width * 0.05, base - height * 1.45, x + width * 0.12, base - height * 0.95)
  context.bezierCurveTo(x + width * 0.3, base - height * 0.9, x + width * 0.42, base - height * 0.5, x + width / 2, base)
  context.lineTo(x + width / 2, base + 40)
  context.closePath()
  context.fill()
}

/**
 * A low island and its three umbrella pines.
 * @param context The canvas.
 * @param view The scene.
 * @param islet Where it stands.
 */
function drawPineIsland(context: Context, view: SceneView, islet: Islet): void {
  const { palette } = view
  const { x, base, scale } = islet
  context.fillStyle = palette.isle
  drawRock(context, islet, [128, 10])
  context.fillStyle = palette.isleShade
  context.strokeStyle = palette.isleShade
  context.lineWidth = 1.8 * scale
  context.lineCap = 'round'
  for (const [offset, height, lean, crown] of [[-27, 14, -2, 25], [2, 19, 1.5, 31], [29, 13, 3, 22]] as const) {
    const footX = x + offset * scale
    const footY = base - 9 * scale
    const topX = footX + lean * scale
    const topY = footY - height * scale
    context.beginPath()
    context.moveTo(footX, footY)
    context.lineTo(topX, topY)
    context.stroke()
    context.beginPath()
    context.ellipse(topX, topY + 2.5 * scale, crown * scale * 0.5, crown * scale * 0.3, 0, Math.PI, TAU)
    context.closePath()
    context.fill()
  }
}

/**
 * A fishing hut of the Atlantic coast on its stilts, and its square net at the end of a pole, swinging a little.
 * @param context The canvas.
 * @param view The scene.
 * @param islet Where it stands.
 */
function drawFishery(context: Context, view: SceneView, islet: Islet): void {
  const { palette } = view
  const { x, base, scale } = islet
  const floor = base - 27 * scale
  context.strokeStyle = palette.isleShade
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.lineWidth = 1.9 * scale
  context.beginPath()
  for (const [top, bottom] of [[-15, -18], [-5, -6], [5, 6], [15, 18]] as const) {
    context.moveTo(x + top * scale, floor)
    context.lineTo(x + bottom * scale, base + 8)
  }
  context.moveTo(x - 15 * scale, floor + 3 * scale)
  context.lineTo(x + 6 * scale, base + 2)
  context.stroke()
  context.fillStyle = palette.isleShade
  context.fillRect(x - 20 * scale, floor - 1.2 * scale, 40 * scale, 2.6 * scale)
  context.fillStyle = palette.isle
  context.fillRect(x - 13 * scale, floor - 16 * scale, 24 * scale, 15 * scale)
  context.fillStyle = palette.isleShade
  context.beginPath()
  context.moveTo(x - 17 * scale, floor - 15.5 * scale)
  context.lineTo(x - 1 * scale, floor - 27 * scale)
  context.lineTo(x + 15 * scale, floor - 15.5 * scale)
  context.closePath()
  context.fill()
  context.fillRect(x - 3 * scale, floor - 11 * scale, 5 * scale, 10 * scale)
  drawSquareNet(context, view, islet, floor)
}

/**
 * The square net of the fishing hut, hanging from its pole.
 * @param context The canvas, stroked with the islets' shade.
 * @param view The scene.
 * @param islet Where the hut stands.
 * @param floor Height of the hut's floor.
 */
function drawSquareNet(context: Context, view: SceneView, islet: Islet, floor: number): void {
  const { x, base, scale } = islet
  const swing = view.reduced ? 0 : Math.sin(view.simulation.time * 0.9) * 1.6 * scale
  const netX = x + 46 * scale + swing
  const netY = base - 22 * scale
  const tipX = x + 44 * scale
  const tipY = floor - 24 * scale
  const half = 13 * scale
  context.lineWidth = 1.5 * scale
  context.beginPath()
  context.moveTo(x + 11 * scale, floor - 4 * scale)
  context.lineTo(tipX, tipY)
  context.stroke()
  context.lineWidth = 1.1 * scale
  context.beginPath()
  context.moveTo(tipX, tipY)
  context.lineTo(netX - half, netY)
  context.moveTo(tipX, tipY)
  context.lineTo(netX + half, netY)
  context.moveTo(netX - half, netY)
  context.lineTo(netX + half, netY)
  context.moveTo(netX - half, netY)
  context.quadraticCurveTo(netX, netY + 11 * scale, netX + half, netY)
  for (const side of [-1, 1]) {
    context.moveTo(netX + side * 6 * scale, netY)
    context.quadraticCurveTo(netX + side * 3 * scale, netY + 5 * scale, netX + side * 5 * scale, netY + 5.6 * scale)
  }
  context.stroke()
}

/**
 * A rock and its beacon: a pole and two cones.
 * @param context The canvas.
 * @param view The scene.
 * @param islet Where it stands.
 */
function drawBeaconRock(context: Context, view: SceneView, islet: Islet): void {
  const { palette } = view
  const { x, base, scale } = islet
  context.fillStyle = palette.isle
  drawRock(context, islet, [70, 19], -6)
  drawRock(context, islet, [38, 10], 32)
  const poleX = x - 4 * scale
  const poleY = base - 22 * scale
  context.strokeStyle = palette.isleShade
  context.lineCap = 'round'
  context.lineWidth = 2 * scale
  context.beginPath()
  context.moveTo(poleX, poleY)
  context.lineTo(poleX, poleY - 25 * scale)
  context.stroke()
  context.fillStyle = palette.isleShade
  context.beginPath()
  for (const cone of [0, 1]) {
    const y = poleY - (26 + cone * 9) * scale
    context.moveTo(poleX - 4.6 * scale, y)
    context.lineTo(poleX, y - 7.6 * scale)
    context.lineTo(poleX + 4.6 * scale, y)
    context.closePath()
  }
  context.fill()
}

/**
 * Draws the islets of the middle distance. At rest an islet always falls half a step from the boat, never against its
 * hull, and none stands next to a port. Their size follows the room; on a screen too narrow to fit them, they are not
 * drawn.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawIslets(context: Context, view: SceneView): void {
  const { geometry, simulation, palette } = view
  const scale = Math.min(geometry.softScale, (0.5 * ISLETS_PARALLAX * geometry.spacing - geometry.boatLength * 0.5 - 14 * geometry.softScale) / 66)
  if (scale < 0.45) return
  const base = geometry.rowBase[2]! + 6 * geometry.softScale
  /**
   * The islet half a step after a stop, if it is in view.
   * @param stop The stop.
   * @returns The islet, or null out of view.
   */
  const isletAfter = (stop: number): Islet | null => {
    const x = geometry.focusX + ((stop + 0.5) * geometry.spacing - simulation.camera) * ISLETS_PARALLAX
    return x > -120 * scale && x < geometry.width + 120 * scale ? { x, base, scale } : null
  }
  for (const stop of [1, 5]) {
    const islet = isletAfter(stop)
    if (islet) drawPineIsland(context, view, islet)
  }
  const rocks = isletAfter(3)
  if (rocks) {
    context.fillStyle = palette.isle
    drawRock(context, rocks, [72, 22], -19)
    drawRock(context, rocks, [46, 12], 35)
    drawSeal(context, view, [rocks.x + 31 * scale, base - 13.6 * scale], scale * 0.95)
  }
  const fishery = isletAfter(2)
  if (fishery) drawFishery(context, view, fishery)
  const beacon = isletAfter(6)
  if (beacon) {
    drawBeaconRock(context, view, beacon)
    drawCormorant(context, view, [beacon.x + 29 * scale, base - 11.4 * scale], scale * 0.95)
  }
}
