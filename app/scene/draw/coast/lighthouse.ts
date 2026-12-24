import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { fillPolygon } from '../shared/shapes'
import { drawHill } from './hills'
import { drawMill } from './mill'

/**
 * Where the lighthouse of the home coast stands, and at what size. It barely drifts over the voyage; abroad, it
 * shrinks and moves behind the boat (Spec 04).
 * @param view The scene.
 * @returns Its place on the screen and its scale.
 */
export function lighthousePlace(view: SceneView): { x: number, scale: number } {
  const { far } = view.geometry
  const { abroad, progress } = view.simulation
  const x = far.lighthouseX - far.coastDrift * progress
  return { x: far.lighthouseAwayX === null ? x : x + (far.lighthouseAwayX - x) * abroad, scale: 1 - 0.4 * abroad }
}

/**
 * Draws the head of the home coast, around its lighthouse: two hills, the turbines, the tower.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawLighthouseHead(context: Context, view: SceneView): void {
  const { geometry, simulation, palette } = view
  const scale = geometry.softScale
  const place = lighthousePlace(view)
  context.save()
  context.translate(place.x, geometry.rowBase[0]! + 2)
  context.scale(place.scale, place.scale)
  context.fillStyle = palette.coast
  drawHill(context, view, { x: -6 * scale, halfWidth: 150 * scale, height: 20 * scale, base: 0 })
  drawHill(context, view, { x: geometry.width * 0.235, halfWidth: 90 * scale, height: 14 * scale, base: 0 })
  // When the lighthouse moves near the wake, its turbines fade: the room is for the islands the boat passed.
  const millsAlpha = geometry.far.wake?.glide ? 1 - simulation.abroad : 1
  if (millsAlpha > 0.01) {
    context.strokeStyle = palette.mill
    context.lineCap = 'round'
    context.globalAlpha = millsAlpha
    geometry.far.mills.forEach(([offset, height], index) => drawMill(context, view, [offset, 0], height * scale, index * 0.9))
    context.globalAlpha = 1
  }
  context.translate(0, -9 * scale)
  context.scale(1.3 * scale, 1.3 * scale)
  drawLighthouse(context, view)
  context.restore()
}

/**
 * How bright the lantern flashes. By day its beam cannot be seen: a short flash every 3.2 seconds. At night it stays
 * lit; with reduced motion, a steady light.
 * @param view The scene.
 * @returns The flash, from 0 to 1.
 */
function lanternFlash(view: SceneView): number {
  if (view.reduced) return 1
  const moment = view.simulation.time % 3.2
  if (moment < 0.08) return moment / 0.08
  if (moment < 0.3) return 1
  return moment < 0.52 ? (0.52 - moment) / 0.22 : 0
}

/**
 * Draws the lighthouse: a striped tower, its gallery and lantern, and its flash.
 * @param context The canvas, at the lighthouse's foot and scale.
 * @param view The scene.
 */
function drawLighthouse(context: Context, view: SceneView): void {
  const { palette, simulation } = view
  const flash = lanternFlash(view)
  const lit = Math.max(simulation.darkness, flash)
  const rays = view.reduced ? 0 : flash * (1 - simulation.darkness)
  /**
   * Half the tower's width at a height: it narrows as it rises.
   * @param height A height on the tower, negative upwards.
   * @returns Half its width there.
   */
  const halfWidth = (height: number) => 9 + (3 * height) / 74
  context.fillStyle = palette.lighthouse
  fillPolygon(context, [[-9, 2], [-6, -74], [6, -74], [9, 2]])
  context.fillStyle = palette.lighthouseBand
  for (const [bottom, top] of [[-16, -30], [-46, -60]] as const) {
    fillPolygon(context, [[-halfWidth(bottom), bottom], [-halfWidth(top), top], [halfWidth(top), top], [halfWidth(bottom), bottom]])
  }
  context.fillStyle = palette.lighthouseCap
  context.fillRect(-9.5, -77, 19, 3)
  context.fillRect(-5.5, -88, 11, 11)
  context.fillRect(-2, -8, 4, 10)
  fillPolygon(context, [[-7.5, -88], [0, -97], [7.5, -88]])
  context.fillStyle = palette.lighthouseOff
  context.fillRect(-3.4, -86, 6.8, 7)
  if (lit > 0.01) {
    context.globalAlpha = lit
    context.fillStyle = palette.lighthouseLamp
    context.fillRect(-3.4, -86, 6.8, 7)
    context.globalAlpha = 1
  }
  if (rays > 0.02) drawFlashRays(context, view, rays)
}

/**
 * The flash: three clean strokes on each side of the lantern.
 * @param context The canvas, at the lighthouse's scale.
 * @param view The scene.
 * @param strength The flash, from 0 to 1.
 */
function drawFlashRays(context: Context, view: SceneView, strength: number): void {
  context.strokeStyle = view.palette.lighthouseLamp
  context.lineWidth = 1.6
  context.lineCap = 'round'
  context.globalAlpha = strength
  context.beginPath()
  for (const angle of [-0.42, 0, 0.42, 2.72, Math.PI, 3.56]) {
    // The horizontal rays reach further than the slanted ones.
    const reach = angle === 0 || angle === Math.PI ? 15.5 : 13.5
    context.moveTo(Math.cos(angle) * 9.5, -82.5 + Math.sin(angle) * 9.5)
    context.lineTo(Math.cos(angle) * reach, -82.5 + Math.sin(angle) * reach)
  }
  context.stroke()
  context.globalAlpha = 1
}
