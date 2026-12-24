import { TAU } from '../../core/math'
import type { Palette } from '../../core/palette'
import type { Context } from '../../core/types/canvas'

/**
 * The fisherman's trap: a cage with a round back, strung with net, on its bottom board, and the bridle that holds it
 * to the rope. The current step's is blue.
 * @param context The canvas.
 * @param palette The colours.
 * @param current The current step's trap.
 * @param place Where it sits, and its tilt.
 * @param size Its size.
 */
export function drawTrap(context: Context, palette: Palette, current: boolean, place: [number, number, number], size: number): void {
  const half = size * 1.5
  const height = size * 0.98
  const mesh = size * 0.62
  context.save()
  context.translate(place[0], place[1] + height * 0.3)
  context.rotate(place[2])
  context.lineWidth = Math.max(1, size * 0.14)
  context.beginPath()
  context.moveTo(-half * 0.45, -height)
  context.lineTo(-half - size, -height * 0.3)
  context.lineTo(-half, height * 0.55)
  context.stroke()
  /** Traces the cage. */
  const traceCage = () => {
    context.beginPath()
    if (context.roundRect) context.roundRect(-half, -height, 2 * half, 2 * height, [height * 1.05, height * 1.05, 1.5, 1.5])
    else context.rect(-half, -height, 2 * half, 2 * height)
  }
  traceCage()
  context.fillStyle = current ? palette.markerOn : palette.buoy
  context.fill()
  context.save()
  context.clip()
  context.lineWidth = Math.max(0.7, size * 0.09)
  context.beginPath()
  for (let x = -half - 2 * height; x < half + 2 * height; x += mesh) {
    context.moveTo(x, height)
    context.lineTo(x + 2 * height, -height)
    context.moveTo(x, -height)
    context.lineTo(x + 2 * height, height)
  }
  context.globalAlpha *= current ? 0.75 : 0.9
  context.stroke()
  context.restore()
  traceCage()
  context.lineWidth = Math.max(1.1, size * 0.17)
  context.stroke()
  context.lineWidth = Math.max(1.6, size * 0.3)
  context.beginPath()
  context.moveTo(-half, height)
  context.lineTo(half, height)
  context.stroke()
  context.restore()
}

/**
 * The anchor, lying at the end of its chain: on the left, where the chain takes hold, its ring; then the stock, the
 * shank and the two flukes.
 * @param context The canvas.
 * @param place Where its ring is.
 * @param size Its size.
 */
export function drawAnchor(context: Context, place: [number, number], size: number): void {
  const ring = size * 0.34
  const length = size * 3.1
  const radius = size * 1.08
  const centre = length - radius
  const flukeLength = size * 0.62
  const flukeWidth = size * 0.36
  const open = 0.34
  const stock = ring + size * 0.52
  context.save()
  context.translate(...place)
  context.rotate(-Math.PI / 2 + 0.2)
  context.lineWidth = Math.max(1.4, size * 0.27)
  context.beginPath()
  context.moveTo(ring, 0)
  context.arc(0, 0, ring, 0, TAU)
  context.moveTo(0, ring)
  context.lineTo(0, length)
  context.moveTo(-size * 0.7, stock)
  context.lineTo(size * 0.7, stock)
  context.moveTo(radius * Math.cos(open), centre + radius * Math.sin(open))
  context.arc(0, centre, radius, open, Math.PI - open)
  context.stroke()
  context.beginPath()
  for (const side of [1, -1]) {
    const tip: [number, number] = [side * radius * Math.cos(open), centre + radius * Math.sin(open)]
    const along: [number, number] = [side * Math.sin(open), -Math.cos(open)]
    const across: [number, number] = [side * Math.cos(open), Math.sin(open)]
    context.moveTo(tip[0] + along[0] * flukeLength, tip[1] + along[1] * flukeLength)
    context.lineTo(tip[0] + across[0] * flukeWidth - along[0] * flukeLength * 0.2, tip[1] + across[1] * flukeWidth - along[1] * flukeLength * 0.2)
    context.lineTo(tip[0] - across[0] * flukeWidth - along[0] * flukeLength * 0.2, tip[1] - across[1] * flukeWidth - along[1] * flukeLength * 0.2)
    context.closePath()
  }
  context.fill()
  context.restore()
}

/**
 * The step's number at the end of its line: the same badge as on its marker, white, or blue for the current step.
 * @param context The canvas.
 * @param palette The colours.
 * @param line The step's number, whether it is current, and the colour of its line.
 * @param line.index The step's number.
 * @param line.current The current step.
 * @param line.colour The colour of its line.
 * @param place Its centre.
 * @param radius Its radius.
 */
export function drawMedal(context: Context, palette: Palette, line: { index: number, current: boolean, colour: string }, place: [number, number], radius: number): void {
  context.save()
  context.beginPath()
  context.arc(...place, radius, 0, TAU)
  context.fillStyle = line.current ? palette.markerOn : palette.buoy
  context.fill()
  context.lineWidth = Math.max(1.1, radius * 0.2)
  context.strokeStyle = line.current ? palette.hull : line.colour
  context.stroke()
  context.fillStyle = line.current ? palette.buoyOnText : palette.buoyText
  context.font = `700 ${(radius * 1.42).toFixed(1)}px ui-sans-serif, system-ui, sans-serif`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(String(line.index), place[0], place[1] + radius * 0.08)
  context.restore()
}
