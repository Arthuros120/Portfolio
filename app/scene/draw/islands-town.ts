import { hash } from '../engine/math'
import type { IslandPen } from './island-pen'

// The islands of the town, ported from the mockup v10 board: fast food, DIY store, school and software office. Each one
// draws in the island's own box (see IslandPen).

/**
 * Fast food: a seaside kiosk with a giant burger on its roof, a terrace with parasols and, around it, beach huts.
 * @param pen The island's pen.
 */
export function drawFood(pen: IslandPen): void {
  const { pale, shade, detail, sign } = pen.tones
  pen.ground()
  const flutter = pen.sway(5, 1.3)
  pen.box(detail, 13, -46, 2, 46)
  pen.polygon(shade, [15, -46, 30, -42 + flutter, 15, -38])
  pen.box(shade, 30, -27, 74, 27)
  pen.box(detail, 24, -32, 86, 5)
  pen.box(sign, 44, -21, 46, 11)
  pen.box(detail, 41, -10, 52, 2.2)
  pen.box(detail, 58, -37, 2, 5)
  pen.box(detail, 76, -37, 2, 5)
  drawBurger(pen)
  for (const [x, colour, radius] of [[122, detail, 11], [143, shade, 10]] as const) {
    pen.box(detail, x - 0.8, -17, 1.6, 17)
    pen.dome(colour, x, -16.5, radius, 6.5)
    pen.box(detail, x - 6, -7.2, 12, 1.7)
  }
  pen.surroundings(() => {
    for (const [index, x] of [164, 186, 208].entries()) {
      const [wall, stripe] = index % 2 ? [shade, pale] : [pale, shade]
      pen.box(wall, x, -15, 16, 15)
      pen.box(stripe, x + 3.4, -15, 2.4, 15)
      pen.box(stripe, x + 10.2, -15, 2.4, 15)
      pen.polygon(detail, [x - 2, -15, x + 8, -24, x + 18, -15])
    }
    pen.polyline(shade, 2.2, [236, 0, 238, -27])
    pen.dome(shade, 238, -24.5, 15, 9)
    pen.bunting([110, -31.5, 141, -25, 172, -24], [5, 0.14, 0.18])
  })
}

/**
 * The giant burger on the kiosk's roof: two buns, the salad between them, sesame seeds on top.
 * @param pen The island's pen.
 */
function drawBurger(pen: IslandPen): void {
  const { detail, sign } = pen.tones
  const context = pen.context
  pen.roundBox(detail, [52, -43, 32, 6], [2, 2, 3, 3])
  pen.roundBox(detail, [50, -49.6, 36, 4.6], 2.3)
  pen.dome(detail, 68, -53.6, 17, 12)
  context.strokeStyle = sign
  context.lineWidth = 1.7
  context.beginPath()
  context.moveTo(51, -51.6)
  for (let wave = 0; wave < 6; wave++) context.quadraticCurveTo(53.85 + wave * 5.7, -51.6 + (wave % 2 ? 1.5 : -1.5), 56.7 + wave * 5.7, -51.6)
  context.stroke()
  for (const [x, y] of [[61, -59.4], [68, -62], [75, -59.4]] as const) pen.dot(sign, x, y, 1)
}

/**
 * DIY store: a big shop, a hammer on its pediment, stacked planks and a ladder.
 * @param pen The island's pen.
 */
export function drawDiy(pen: IslandPen): void {
  const { pale, shade, detail, sign } = pen.tones
  const context = pen.context
  pen.ground()
  pen.box(detail, 2, -4.5, 20, 4.5)
  pen.box(detail, 3, -10, 18, 4.5)
  pen.box(detail, 5, -15.5, 14, 4.5)
  pen.box(shade, 26, -30, 112, 30)
  pen.box(detail, 26, -32.5, 112, 2.5)
  pen.box(detail, 59, -64.5, 46, 32)
  // The hammer: its face left, its split claw right, its handle; it sits in the middle of the pediment, air all around.
  context.save()
  context.translate(80.7, -46.4)
  context.rotate(0.72)
  context.scale(0.9, 0.9)
  pen.roundBox(sign, [-1.5, -8, 3, 19.5], 1.5)
  pen.roundBox(sign, [-8.4, -11.6, 3, 7.2], 0.8)
  context.fillRect(-5.6, -10.4, 2.4, 4.8)
  pen.roundBox(sign, [-3.4, -11, 6.2, 6], 0.8)
  context.beginPath()
  context.moveTo(2.2, -11)
  context.quadraticCurveTo(7.6, -11.2, 9, -5.4)
  context.lineTo(7.7, -5)
  context.quadraticCurveTo(6.6, -8.4, 2.2, -7.6)
  context.closePath()
  context.fill()
  context.restore()
  pen.box(sign, 73, -13, 18, 13)
  pen.box(detail, 69, -16, 26, 2.4)
  pen.box(detail, 81.4, -13, 1.2, 13)
  for (const x of [32, 112]) {
    pen.box(pale, x, -21, 20, 6.5)
    pen.lit(x, -21, 20, 6.5)
  }
  context.strokeStyle = detail
  context.lineWidth = 1.4
  context.beginPath()
  context.moveTo(35.5, 0)
  context.lineTo(41, -23)
  context.moveTo(42, 0)
  context.lineTo(47.5, -23)
  for (let rung = 1; rung < 5; rung++) {
    const t = rung / 5
    context.moveTo(35.5 + 5.5 * t, -23 * t)
    context.lineTo(42 + 5.5 * t, -23 * t)
  }
  context.stroke()
}

/**
 * Education: the same school for every diploma. A front with columns, steps, an arched door and, on the pediment, the
 * graduate cap; a flag on the ridge, two wings whose windows light up at night.
 * @param pen The island's pen.
 */
export function drawSchool(pen: IslandPen): void {
  const { pale, shade, detail, sign } = pen.tones
  pen.ground()
  for (const left of [8, 108]) {
    pen.box(shade, left, -27, 34, 27)
    pen.box(detail, left - 2, -29.2, 38, 2.2)
    for (let row = 0; row < 2; row++) {
      for (let column = 0; column < 3; column++) {
        const x = left + 4 + column * 10
        const y = -23 + row * 10
        pen.box(pale, x, y, 6, 5.5)
        if (hash(x * 0.37 + row * 2.1) > 0.45) pen.lit(x, y, 6, 5.5)
      }
    }
  }
  pen.box(detail, 35, -2.2, 80, 2.2)
  pen.box(detail, 38.5, -4.4, 73, 2.2)
  pen.box(pale, 42, -40, 66, 35.6)
  pen.roundBox(sign, [69, -25, 12, 20.6], [6, 6, 0, 0])
  for (const x of [45, 57, 88, 100]) {
    pen.box(shade, x, -38, 5, 33.6)
    pen.box(detail, x - 1.1, -40, 7.2, 2)
    pen.box(detail, x - 1.1, -6.4, 7.2, 2)
  }
  pen.box(detail, 39, -43.5, 72, 3.5)
  pen.polygon(detail, [36.5, -43.5, 75, -69, 113.5, -43.5])
  pen.box(detail, 74.2, -86, 1.6, 17.5)
  pen.polygon(shade, [75.8, -86, 89, -82.5 + pen.sway(4.4, 1.2), 75.8, -79])
  // The graduate cap: its board, its crown, its hanging tassel.
  pen.polygon(sign, [62, -53.6, 75, -58.6, 88, -53.6, 75, -48.6])
  pen.roundBox(sign, [68.2, -51.4, 13.6, 5.6], [0, 0, 3, 3])
  pen.polyline(sign, 1.2, [84.5, -52.2, 84.5, -46.6])
  pen.box(sign, 83.5, -46.8, 2, 2.6)
}

/**
 * Software: an office tower, a low wing and, on its roof, a sign that speaks the language of code.
 * @param pen The island's pen.
 */
export function drawSoftware(pen: IslandPen): void {
  const { pale, shade, detail, sign } = pen.tones
  const context = pen.context
  pen.ground()
  pen.box(shade, 24, -74, 46, 74)
  pen.box(detail, 46.2, -88, 1.6, 14)
  pen.box(detail, 54, -78, 10, 4)
  for (let row = 0; row < 8; row++) {
    for (let column = 0; column < 4; column++) {
      const x = 29 + column * 10
      const y = -68 + row * 8.4
      pen.box(pale, x, y, 6, 4.4)
      if (hash(row * 4.3 + column * 1.7) > 0.52) pen.lit(x, y, 6, 4.4)
    }
  }
  pen.box(pale, 70, -34, 76, 34)
  pen.box(shade, 76, -27.5, 64, 4.6)
  pen.box(shade, 76, -18, 64, 4.6)
  pen.lit(76, -27.5, 26, 4.6)
  pen.lit(112, -18, 28, 4.6)
  pen.box(sign, 102, -9.5, 12, 9.5)
  pen.box(detail, 96, -39, 2, 5)
  pen.box(detail, 122, -39, 2, 5)
  pen.roundBox(detail, [88, -58, 44, 19], 2.5)
  // </> on the sign.
  context.strokeStyle = sign
  context.lineWidth = 2.3
  context.beginPath()
  context.moveTo(99.5, -53)
  context.lineTo(94, -48.5)
  context.lineTo(99.5, -44)
  context.moveTo(106.8, -43.2)
  context.lineTo(113.2, -53.8)
  context.moveTo(120.5, -53)
  context.lineTo(126, -48.5)
  context.lineTo(120.5, -44)
  context.stroke()
}
