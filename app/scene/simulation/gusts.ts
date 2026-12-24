import { ROWS } from '../core/constants'
import { clamp, TAU } from '../core/math'
import { toScreen } from '../core/sea'
import type { GustStroke } from '../core/types/simulation'
import type { SceneView } from '../core/types/view'

/**
 * One wind line: a gentle wave, a curl, then a gentle wave again. The points keep their distance from the start, so the
 * line can be drawn growing from one end and fading from the other.
 * @param length Its length.
 * @param curl The radius of the curl.
 * @param wobble Height of its waves.
 * @param offset Its height against the gust's centre.
 * @param delay When it starts after the gust.
 * @returns The stroke.
 */
function windStroke(length: number, curl: number, wobble: number, offset: number, delay: number): GustStroke {
  const points: [number, number][] = []
  const half = length * 0.5
  for (let along = 0; along < half; along += 5) points.push([along, Math.sin(along / 36) * wobble])
  const curlY = Math.sin(half / 36) * wobble
  for (let share = 0; share <= 1.001; share += 0.05) {
    const angle = share * TAU
    points.push([half + curl * Math.sin(angle) + share * curl * 1.2, curlY - curl * (1 - Math.cos(angle))])
  }
  const curlEnd = half + curl * 1.2
  for (let along = 5; along <= length - curlEnd; along += 5) points.push([curlEnd + along, curlY + Math.sin(along / 30) * wobble * 0.9])
  const distances = [0]
  for (let index = 1; index < points.length; index++) {
    const [x, y] = points[index]!
    const [previousX, previousY] = points[index - 1]!
    distances.push(distances[index - 1]! + Math.hypot(x - previousX, y - previousY))
  }
  return { points, distances, total: distances.at(-1)!, offset, delay }
}

/**
 * A gust: three wind lines rise behind the boat, or where the visitor clicked. Nothing with reduced motion.
 * @param view The scene.
 * @param direction 1 the wind blows forward, -1 back.
 * @param at Where the visitor clicked, on the screen.
 */
export function raiseGust(view: SceneView, direction: number, at?: [number, number]): void {
  const { geometry, simulation } = view
  if (view.reduced) return
  const unit = 0.6 + 0.4 * Math.min(1, geometry.scale)
  const boatX = toScreen(view, simulation.boatX)
  const x = at ? at[0] : clamp(boatX - direction * (geometry.boatLength * 0.85 + 150 * unit), 12, geometry.width - 12)
  const y = at ? clamp(at[1], geometry.top + 30, geometry.rowBase[ROWS.boat]! - 24) : simulation.boat.y - geometry.boatLength * 0.52
  simulation.gusts.push({
    x,
    y,
    direction,
    start: simulation.time,
    strokes: [
      windStroke(250 * unit, 12 * unit, 4, -28 * unit, 0),
      windStroke(310 * unit, 16 * unit, 5, 0, 0.07),
      windStroke(220 * unit, 10 * unit, 3.5, 26 * unit, 0.15),
    ],
  })
  if (simulation.gusts.length > 3) simulation.gusts.shift()
  simulation.galeTarget = 1
}
