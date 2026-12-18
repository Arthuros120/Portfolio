import { drawMill } from './coast'
import type { IslandPen } from './island-pen'

// The islands of the land, ported from the mockup v10 board: open-air stage, factory and electricity grid. Each one
// draws in the island's own box (see IslandPen).

/**
 * Music: an open-air stage. Its roof, its spotlights that light up at night, two walls of speakers, the DJ's desk and,
 * at the back, a big record as a sign; further away, the crowd and a string of flags.
 * @param pen The island's pen.
 */
export function drawClub(pen: IslandPen): void {
  const { pale, shade, detail, sign } = pen.tones
  const context = pen.context
  pen.ground()
  pen.box(detail, 22, -6, 106, 6)
  for (const x of [5, 129]) {
    pen.box(shade, x, -36, 16, 36)
    pen.dot(pale, x + 8, -26.5, 4.4)
    pen.dot(pale, x + 8, -12.5, 5.8)
  }
  pen.box(shade, 34, -62, 82, 56)
  pen.box(detail, 28, -68, 94, 6)
  pen.polygon(detail, [28, -68, 75, -81, 122, -68])
  pen.box(detail, 30, -62, 2.6, 56)
  pen.box(detail, 117.4, -62, 2.6, 56)
  for (const x of [46, 65.5, 84.5, 104]) {
    pen.box(detail, x - 2.2, -62, 4.4, 5)
    pen.lit(x - 2.2, -62, 4.4, 5)
  }
  pen.dot(sign, 75, -39, 14.5)
  pen.dot(detail, 75, -39, 5)
  pen.dot(sign, 75, -39, 1.4)
  context.strokeStyle = detail
  context.lineWidth = 0.9
  context.beginPath()
  context.arc(75, -39, 10.4, 0, Math.PI * 2)
  context.stroke()
  pen.box(pale, 55, -18, 40, 12)
  pen.box(detail, 52, -20.4, 46, 2.6)
  pen.lit(58, -14.5, 34, 3)
  pen.surroundings(() => {
    for (const [x, colour] of [[160, detail], [171, shade], [183, detail], [195, shade], [206, detail]] as const) {
      pen.dot(colour, x, -12.6, 2.7)
      pen.roundBox(colour, [x - 2.9, -9.4, 5.8, 9.4], [2, 2, 0, 0])
    }
    pen.box(detail, 233, -40, 1.8, 40)
    pen.bunting([122, -66, 180, -36, 233, -39], [6, 0.12, 0.15])
  })
}

/**
 * Industry: a factory with a saw-tooth roof, its smoking chimney, and the storekeeper's trolley by its crates.
 * @param pen The island's pen.
 */
export function drawPlant(pen: IslandPen): void {
  const { pale, shade, detail, sign } = pen.tones
  const context = pen.context
  const time = pen.view.simulation.time
  pen.ground()
  pen.polygon(detail, [6, 0, 8.5, -80, 15.5, -80, 18, 0])
  pen.box(sign, 8.7, -73, 6.6, 3)
  pen.box(detail, 7.3, -82.6, 9.4, 2.6)
  for (let puff = 0; puff < 3; puff++) {
    // Each puff rises and grows, then fades; with reduced motion they stay where they are.
    const age = pen.view.reduced ? 0.2 + puff * 0.3 : (time * 0.2 + puff / 3) % 1
    context.globalAlpha = Math.min(1, age * 5) * (1 - age) * 0.85
    pen.dot(shade, 14 + 30 * age + Math.sin(age * 5 + puff) * 2.5, -88 - 22 * age, 4 + 8 * age)
  }
  context.globalAlpha = 1
  pen.box(shade, 26, -22, 84, 22)
  for (let tooth = 0; tooth < 4; tooth++) {
    const x = 26 + tooth * 21
    pen.polygon(shade, [x, -22, x, -35, x + 21, -22])
    pen.box(pale, x + 1.6, -33, 2.4, 9.5)
    pen.lit(x + 1.6, -33, 2.4, 9.5)
  }
  pen.box(detail, 58, -15, 18, 15)
  pen.box(pale, 32, -16, 16, 5)
  pen.box(pale, 86, -16, 16, 5)
  pen.box(detail, 113, -7, 8, 7)
  pen.box(shade, 113.5, -14.5, 7, 7)
  pen.roundBox(detail, [124, -9.6, 13, 6.8], 1.5)
  pen.box(detail, 138, -21.5, 1.7, 21.5)
  pen.box(detail, 139, -4.6, 9.5, 1.5)
  pen.box(shade, 140.6, -12.4, 7.6, 7.6)
  pen.polyline(detail, 1.4, [125.3, -9.6, 126.2, -18.4, 134.6, -18.4, 135.6, -9.6])
  pen.dot(detail, 127, -2.4, 2.5)
  pen.dot(detail, 134.6, -2.4, 2.5)
}

/** The pylon of the grid island stands here, in the island's box. */
const PYLON = 84

/**
 * Energy (Spec 04: more wind turbines and the electricity grid): turbines, a pylon, a substation and its lightning
 * sign; then the line runs from pole to pole to the houses, whose windows light up at night.
 * @param pen The island's pen.
 */
export function drawGrid(pen: IslandPen): void {
  const { detail, sign } = pen.tones
  const context = pen.context
  pen.ground()
  context.strokeStyle = pen.tones.mill
  drawMill(context, pen.view, [20, 0], 78, 0.4, 1.15)
  drawMill(context, pen.view, [52, 0], 58, 1.7, 1.15)
  drawPylon(pen)
  pen.roundBox(detail, [104, -19, 10, 19], 1.5)
  pen.roundBox(detail, [117, -16.5, 10, 16.5], 1.5)
  pen.polyline(detail, 1.3, [106.5, -19, 106.5, -22.5])
  pen.polyline(detail, 1.3, [111.5, -19, 111.5, -22.5])
  pen.polyline(detail, 1.3, [122, -16.5, 122, -20])
  pen.box(pen.tones.shade, 99, -7, 34, 7)
  context.strokeStyle = detail
  context.lineWidth = 0.9
  context.beginPath()
  for (let x = 101.5; x < 133; x += 5) {
    context.moveTo(x, -7)
    context.lineTo(x, 0)
  }
  context.stroke()
  pen.box(detail, 141.1, -15, 1.8, 15)
  pen.roundBox(detail, [133, -32, 18, 18], 4)
  pen.polygon(sign, [143.6, -29.6, 138.6, -22.1, 141.5, -22.1, 140.1, -16.4, 145.6, -24.6, 142.6, -24.6])
  drawWires(pen, [[-18, -36, PYLON - 13, -42.2, 5], [-18, -47, PYLON - 9, -53.2, 5], [PYLON + 13, -42.2, 106.5, -22.5, 4], [PYLON + 9, -53.2, 122, -20, 7]])
  pen.surroundings(() => drawGridSurroundings(pen))
}

/**
 * The lattice pylon of the grid island, its two cross-arms and its insulators.
 * @param pen The island's pen.
 */
function drawPylon(pen: IslandPen): void {
  const context = pen.context
  context.strokeStyle = pen.tones.detail
  context.lineWidth = 1.3
  context.beginPath()
  context.moveTo(PYLON - 7, 0)
  context.lineTo(PYLON - 1.6, -58)
  context.lineTo(PYLON, -66)
  context.lineTo(PYLON + 1.6, -58)
  context.lineTo(PYLON + 7, 0)
  for (let level = 0; level < 4; level++) {
    const lower = 7 - 1.35 * level
    const upper = 7 - 1.35 * (level + 1)
    context.moveTo(PYLON - lower, -level * 14.5)
    context.lineTo(PYLON + upper, -(level + 1) * 14.5)
    context.moveTo(PYLON + lower, -level * 14.5)
    context.lineTo(PYLON - upper, -(level + 1) * 14.5)
  }
  context.moveTo(PYLON - 13, -44)
  context.lineTo(PYLON + 13, -44)
  context.moveTo(PYLON - 9, -55)
  context.lineTo(PYLON + 9, -55)
  context.stroke()
  for (const [x, y] of [[PYLON - 13, -42.2], [PYLON + 13, -42.2], [PYLON - 9, -53.2], [PYLON + 9, -53.2]] as const) pen.dot(pen.tones.detail, x, y, 1.3)
}

/**
 * Sagging wires between their ends.
 * @param pen The island's pen.
 * @param wires Each wire: its start, its end and how far it sags.
 */
function drawWires(pen: IslandPen, wires: [number, number, number, number, number][]): void {
  const context = pen.context
  context.strokeStyle = pen.tones.detail
  context.lineWidth = 1
  context.beginPath()
  for (const [startX, startY, endX, endY, sag] of wires) {
    context.moveTo(startX, startY)
    context.quadraticCurveTo((startX + endX) / 2, (startY + endY) / 2 + sag, endX, endY)
  }
  context.stroke()
}

/**
 * Around the grid island: one more turbine, the poles of the distribution line and the houses it feeds.
 * @param pen The island's pen.
 */
function drawGridSurroundings(pen: IslandPen): void {
  const { pale, shade, detail } = pen.tones
  pen.context.strokeStyle = pen.tones.mill
  drawMill(pen.context, pen.view, [228, 0], 62, 2.9, 1.15)
  drawWires(pen, [[122, -20, 166, -34.4, 6], [178, -34.4, 202, -34.4, 4], [214, -34.4, 238, -34.4, 4], [250, -34.4, 270, -30, 3], [172, -31, 189, -20.5, 2], [208, -31, 225, -20.5, 2]])
  for (const x of [172, 208, 244]) {
    pen.box(detail, x - 0.9, -34, 1.8, 34)
    pen.box(detail, x - 7, -32.6, 14, 1.5)
    for (const offset of [-6, 0, 6]) pen.dot(detail, x + offset, -34.4, 1.2)
  }
  for (const x of [180, 216]) {
    pen.box(shade, x, -12, 18, 12)
    pen.polygon(detail, [x - 2, -12, x + 9, -21, x + 20, -12])
    pen.box(pale, x + 3, -8.6, 4.4, 4.4)
    pen.lit(x + 3, -8.6, 4.4, 4.4)
    pen.box(detail, x + 11, -7, 4, 7)
  }
}
