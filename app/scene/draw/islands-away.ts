import { TAU, hash } from '../engine/math'
import type { IslandPen } from './island-pen'

// The islands away from home, ported from the mockup v10 board: the city abroad and the city to come of the final port
// of call. Each one draws in the island's own box (see IslandPen).

/** The towers of the city abroad: left, width, height, tone (0 pale, 1 shade) and roof (0 flat, 1 mast, 2 steps). */
const TOWERS = [[54, 14, 30, 0, 0], [65, 20, 52, 1, 0], [88, 13, 40, 0, 0], [98, 24, 76, 1, 1], [124, 16, 46, 0, 0], [137, 15, 62, 1, 2]]
  .map(([left, width, height, tone, roof]) => [58 + (left! - 54) * 0.875, width! * 0.875, height!, tone!, roof!] as const)

/**
 * Abroad (Spec 04, its own skyline): a tall city by the water, the cross of a sign on a roof, three palm trees on a
 * sandbank, a wading bird.
 * @param pen The island's pen.
 * @param dig How far the towers go under the waterline.
 */
export function drawAbroadCity(pen: IslandPen, dig: number): void {
  const { pale, shade, detail, sign } = pen.tones
  const context = pen.context
  for (const tone of [0, 1]) {
    context.fillStyle = tone ? shade : pale
    for (const [left, width, height, towerTone, roof] of TOWERS) {
      if (towerTone !== tone) continue
      context.fillRect(left, -height, width, height + 6 + dig)
      if (roof === 1) {
        context.fillRect(left + width / 2 - 5, -height - 6, 10, 7)
        context.fillRect(left + width / 2 - 1, -height - 19, 2, 14)
      }
      else if (roof === 2) {
        context.fillRect(left + 3, -height - 5, width - 6, 6)
        context.fillRect(left + 6, -height - 9, width - 12, 5)
      }
    }
  }
  drawTowerLights(pen)
  pen.box(detail, 72.5, -58, 1.5, 6)
  pen.box(detail, 79.5, -58, 1.5, 6)
  pen.dot(detail, 76.4, -65, 8.6)
  pen.box(sign, 71.2, -66.5, 10.4, 3)
  pen.box(sign, 74.9, -70.2, 3, 10.4)
  context.fillStyle = pen.tones.coast
  context.beginPath()
  context.moveTo(-18, 6 + dig)
  context.lineTo(-18, 6)
  context.bezierCurveTo(4, -20, 46, -20, 70, 6)
  context.lineTo(70, 6 + dig)
  context.closePath()
  context.fill()
  drawPalms(pen)
  drawWader(pen)
}

/**
 * At night, a few windows of the dark towers light up, scattered the same way every night.
 * @param pen The island's pen.
 */
function drawTowerLights(pen: IslandPen): void {
  if (pen.night <= 0.05) return
  const context = pen.context
  context.fillStyle = pen.view.palette.lighthouseLamp
  context.globalAlpha = pen.night * 0.75
  for (const [left, width, height, tone] of TOWERS) {
    if (!tone) continue
    const columns = Math.floor((width - 4) / 5)
    const rows = Math.floor((height - 8) / 7)
    for (let light = 0; light < 5; light++) {
      const column = Math.floor(hash(left + light * 3.7) * columns)
      const row = Math.floor(hash(left * 1.3 + light * 5.1) * rows)
      context.fillRect(left + 3 + column * 5, -height + 5 + row * 7, 2.4, 3.4)
    }
  }
  context.globalAlpha = 1
}

/**
 * Three palm trees on the sandbank; their fronds sway more in a gust.
 * @param pen The island's pen.
 */
function drawPalms(pen: IslandPen): void {
  const context = pen.context
  context.strokeStyle = pen.tones.detail
  for (const [footX, footY, height, lean] of [[4, -7, 24, -4], [23, -12, 33, 5], [43, -9, 21, -2]] as const) {
    const topX = footX + lean
    const topY = footY - height
    const swing = pen.sway(1.2, 0.035 + 0.06 * pen.view.simulation.gale, footX)
    context.lineWidth = 2.3
    context.beginPath()
    context.moveTo(footX, footY)
    context.quadraticCurveTo(footX + lean * 0.15, footY - height * 0.5, topX, topY)
    context.stroke()
    context.lineWidth = 2.5
    context.beginPath()
    for (const start of [-2.95, -2.35, -1.8, -1.3, -0.75, -0.2]) {
      const angle = start + swing
      context.moveTo(topX, topY)
      context.quadraticCurveTo(topX + Math.cos(angle) * 7.5, topY + Math.sin(angle) * 9.375 - 2.5, topX + Math.cos(angle) * 12.5, topY + Math.sin(angle) * 10 + 4.5)
    }
    context.stroke()
  }
}

/**
 * A wading bird, its feet in the water, slowly moving its neck.
 * @param pen The island's pen.
 */
function drawWader(pen: IslandPen): void {
  const context = pen.context
  const detail = pen.tones.detail
  const neck = pen.sway(0.8, 0.7)
  context.strokeStyle = detail
  context.lineWidth = 1.2
  context.beginPath()
  context.moveTo(-12.6, 4)
  context.lineTo(-12.6, -9)
  context.moveTo(-10.4, 4)
  context.lineTo(-10.4, -9)
  context.moveTo(-8.6, -12.4)
  context.bezierCurveTo(-5.4, -14, -9.6, -18, -6.6 + neck, -21.4)
  context.lineTo(-2.6 + neck, -20.2)
  context.stroke()
  context.fillStyle = detail
  context.beginPath()
  context.ellipse(-11.4, -11.4, 4.8, 2.9, -0.15, 0, TAU)
  context.fill()
  pen.dot(detail, -6.6 + neck, -21.6, 1.5)
}

/**
 * The next port of call: a city still in dotted lines, like the port that waits for it. A tower, a shop with a
 * question mark, and a crane setting down what comes next: it is still to be built.
 * @param pen The island's pen.
 */
export function drawCallCity(pen: IslandPen): void {
  const context = pen.context
  const ghost = pen.view.palette.ghost
  const hook = pen.sway(1.1, 2.2)
  context.translate(0, -14)
  context.strokeStyle = ghost
  context.globalAlpha = 0.62
  context.lineWidth = 1.5
  context.setLineDash([5, 3.8])
  context.beginPath()
  context.moveTo(-10, 0)
  context.lineTo(pen.length + 8, 0)
  traceLines(context, [[18, 0, 18, -60, 46, -60, 46, 0], [32, -60, 32, -73], [56, 0, 56, -24, 86, -24, 86, 0], [52, -24, 90, -24]])
  traceLines(context, [[122, 0, 122, -92], [106, -82, 150, -82], [108, -82, 122, -92, 146, -82], [141, -82, 141 + hook, -52]])
  context.stroke()
  pen.surroundings(() => {
    context.beginPath()
    traceLines(context, [[160, 0, 160, -30, 178, -19, 178, -30, 196, -19, 196, -30, 214, -19, 214, 0], [224, 0, 224, -44, 236, -44, 236, -30, 246, -30, 246, 0]])
    context.stroke()
  })
  context.setLineDash([])
  context.beginPath()
  context.rect(136.5 + hook, -52, 9, 8)
  context.moveTo(81, -37)
  context.arc(71, -37, 10, 0, TAU)
  context.stroke()
  context.fillStyle = ghost
  context.font = '600 14px ui-sans-serif, system-ui, sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText('?', 71, -36.3)
  context.globalAlpha = 1
}

/**
 * Adds open lines to the current path.
 * @param context The canvas.
 * @param lines Each line's points, as x and y one after the other.
 */
function traceLines(context: CanvasRenderingContext2D, lines: number[][]): void {
  for (const points of lines) {
    context.moveTo(points[0]!, points[1]!)
    for (let index = 2; index < points.length; index += 2) context.lineTo(points[index]!, points[index + 1]!)
  }
}
