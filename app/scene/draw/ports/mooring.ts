import { ROWS } from '../../core/constants'
import { smooth } from '../../core/math'
import { pierGeometry } from '../../core/pier'
import { toScreen } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'

/**
 * The mooring lines: at a pier, two lines run from the hull to the bollards. They are cast off as soon as the wind
 * rises.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawMooring(context: Context, view: SceneView): void {
  const { geometry, simulation } = view
  const share = smooth(simulation.moor)
  const stop = view.stops[view.goal]
  if (share < 0.02 || (stop?.kind !== 'start' && stop?.kind !== 'job')) return
  const pier = pierGeometry(view)
  const boatScale = geometry.boatScale
  const pierX = toScreen(view, geometry.stopX[view.goal]!)
  const deck = geometry.rowBase[ROWS.boat]! + 2 + pier.top - 7.8 * pier.unit
  const angle = simulation.boat.angle + simulation.boat.pitch
  const [cosine, sine] = [Math.cos(angle), Math.sin(angle)]
  const boatX = toScreen(view, simulation.boatX)
  context.strokeStyle = view.palette.hull
  context.lineWidth = Math.max(1, 1.1 * boatScale)
  context.lineCap = 'round'
  const lines: [number, number, number][] = [[-49.5, -16.6, pierX + pier.bollards[0]], [55, -22.4, pierX + pier.bollards[1]]]
  for (const [along, height, bollard] of lines) {
    const across = along * boatScale * simulation.boat.face
    const up = height * boatScale
    const cleat: [number, number] = [boatX + across * cosine - up * sine, simulation.boat.y + across * sine + up * cosine]
    const end: [number, number] = [cleat[0] + (bollard - cleat[0]) * share, cleat[1] + (deck - cleat[1]) * share]
    context.beginPath()
    context.moveTo(...cleat)
    context.quadraticCurveTo((cleat[0] + end[0]) / 2, Math.max(cleat[1], end[1]) + 6 * pier.unit * share, ...end)
    context.stroke()
  }
}
