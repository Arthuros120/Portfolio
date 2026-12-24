import { smooth } from '../../core/math'
import type { Palette } from '../../core/palette'
import type { Context } from '../../core/types/canvas'
import type { IslandKind, SceneStop } from '../../core/types/stops'
import type { Timeline } from '../../core/types/timeline'
import type { SceneView } from '../../core/types/view'
import { drawAbroadCity, drawCallCity } from './away'
import { drawClub, drawGrid, drawPlant } from './land'
import { IslandPen, type IslandTones } from './pen'
import { drawDiy, drawFood, drawSchool, drawSoftware } from './town'

/** How each island is drawn, in its own box. */
const DRAWINGS: Record<IslandKind, (pen: IslandPen, dig: number) => void> = {
  'school': drawSchool,
  'food': drawFood,
  'diy': drawDiy,
  'software': drawSoftware,
  'plant': drawPlant,
  'grid': drawGrid,
  'club': drawClub,
  'abroad-city': drawAbroadCity,
  'call': drawCallCity,
}

/** One island of the voyage: the stops it stands at, and the periods that keep it up once the boat has left. */
interface PlannedIsland {
  kind: IslandKind
  stops: number[]
  /** Each period that runs past its stop: the stop, the stop it runs to, whether the next stop has the same island, and the last of the stops in a row that share it. */
  periods: [number, number, boolean, number][]
  /** The first stop of its periods: islands of the wake are drawn in that order. */
  order: number
}

/** An island as the view shows it now. */
interface IslandLayer {
  island: PlannedIsland
  /** Its plane: 0 on the stage, 1 in the wake. */
  plane: number
  /** How far it has risen, from 0 to 1. */
  up: number
  /** The way sailed since the boat left it, in stops. */
  age: number
}

const plans = new WeakMap<Timeline, PlannedIsland[]>()

/**
 * The islands of the voyage, read once from the stops and the periods.
 * @param stops The stops.
 * @param timeline Where their periods end.
 * @returns One entry per island kind, in the order of their first stop.
 */
function planOf(stops: SceneStop[], timeline: Timeline): PlannedIsland[] {
  const known = plans.get(timeline)
  if (known) return known
  const byKind = new Map<IslandKind, PlannedIsland>()
  const last = stops.length - 1
  for (const [index, stop] of stops.entries()) {
    if (!stop.island) continue
    const island = byKind.get(stop.island) ?? { kind: stop.island, stops: [], periods: [], order: 0 }
    byKind.set(stop.island, island)
    island.stops.push(index)
    const end = Math.min(last, Math.floor(timeline.reach[index]! + 1e-6))
    if (end <= index) continue
    if (!island.periods.length) island.order = index
    let row = index
    while (stops[row + 1]?.island === stop.island) row++
    island.periods.push([index, end, stops[end + 1]?.island === stop.island, row])
  }
  const list = [...byKind.values()]
  plans.set(timeline, list)
  return list
}

/**
 * How far an island is risen on the stage near the boat's place: fully at its stops, gone half a stop away.
 * @param island The island.
 * @param position The view's place, in stops.
 * @param after Only its stops after this one count.
 * @returns How far it is risen, from 0 to 1.
 */
function nearness(island: PlannedIsland, position: number, after: number): number {
  let near = 0
  for (const stop of island.stops) if (stop > after) near = Math.max(near, smooth((1 - Math.abs(position - stop)) * 2 - 1))
  return near
}

/**
 * How far a period keeps its island up in the wake: up while it runs, then it sinks in a third of a crossing (half a
 * crossing when the next stop raises the same island in front).
 * @param island The island.
 * @param position The view's place, in stops.
 * @returns How far it is up, and the last stop the boat left it at; -1 when none holds it.
 */
function holding(island: PlannedIsland, position: number): [number, number] {
  let held = 0
  let left = -1
  for (const [, end, again, row] of island.periods) {
    if (position <= row) continue
    const up = position <= end ? 1 : smooth(1 - (position - end) / (again ? 0.5 : 0.3))
    if (up > held) [held, left] = [up, row]
  }
  return [held, left]
}

/**
 * Where each island is for the view's place (Spec 04). On the stage, an island rises at its stop and between stops in
 * a row that share it. Where there is a wake, the island the boat leaves scrolls behind the sails and stays there while
 * one of its periods runs; without one (narrow screens), an island shows at its own stop only.
 * @param view The scene.
 * @returns The islands to draw, in drawing order: the wake first, from the farthest.
 */
export function layersOf(view: SceneView): IslandLayer[] {
  const { geometry, simulation, stops, timeline } = view
  const position = simulation.camera / geometry.spacing
  const here = Math.max(0, Math.floor(position))
  const glide = geometry.far.wake?.glide ?? false
  const layers: IslandLayer[] = []
  for (const island of planOf(stops, timeline)) {
    const between = stops[here]?.island === island.kind && stops[here + 1]?.island === island.kind ? 1 : 0
    const [held, left] = glide ? holding(island, position) : [0, -1]
    // The island the boat has just left is no longer on stage: it is the one scrolling by. A later stop can raise it again in front.
    const near = Math.max(between, nearness(island, position, held < 0.004 ? -1 : left))
    if (held >= 0.004) layers.push({ island, plane: Math.min(1, position - left), up: held, age: position - left })
    if (near >= 0.004) layers.push({ island, plane: 0, up: near, age: 0 })
  }
  return layers.sort((first, second) => Number(second.plane > 0) - Number(first.plane > 0) || second.age - first.age || first.island.order - second.island.order)
}

/**
 * Reads a colour of the palette.
 * @param colour As `rgb(r,g,b)`.
 * @returns Its channels.
 */
function channels(colour: string): number[] {
  return (colour.match(/\d+/g) ?? []).map(Number)
}

/**
 * The tones of an island for its plane: those of the far plane in front; in the wake the same ones, melted into the
 * sky of the horizon, with dimmer windows at night.
 * @param palette The palette.
 * @param plane The island's plane, from 0 on stage to 1 in the wake.
 * @returns Its tones.
 */
function tonesOf(palette: Palette, plane: number): IslandTones {
  const fade = plane < 0.004 ? 0 : plane * palette.opacity.distance
  const sky = channels(palette.sky[2]!)
  /**
   * Melts one colour into the sky.
   * @param colour The colour.
   * @returns The faded colour.
   */
  const melt = (colour: string) => fade ? `rgb(${channels(colour).map((channel, index) => Math.round(channel + (sky[index]! - channel) * fade)).join(',')})` : colour
  return {
    pale: melt(palette.city[0]!),
    shade: melt(palette.city[1]!),
    detail: melt(palette.palm),
    sign: melt(palette.sign),
    coast: melt(palette.coast),
    mill: melt(palette.mill),
    lit: 1 - 0.5 * plane,
  }
}

/**
 * Draws the islands of one plane. The wake's are drawn before the hills, those on stage after them. From the stage to
 * the wake, the island the boat passes shrinks, rises a little and fades; in the wake, it moves further back at each
 * later step, less and less: always backwards, never towards the boat.
 * @param context The canvas.
 * @param view The scene.
 * @param wake True for the islands of the wake, false for those on stage.
 */
export function drawIslands(context: Context, view: SceneView, wake: boolean): void {
  const { stage, wake: place } = view.geometry.far
  if (!stage) return
  const ground = view.geometry.rowBase[0]! + 7
  for (const layer of layersOf(view)) {
    if ((layer.plane > 0.5) !== wake) continue
    const { plane, age } = layer
    let [scale, x, rise] = [stage.scale, stage.left, 0]
    if (plane && place) {
      const recede = age > 1 ? 1 - 0.5 ** (age - 1) : 0
      scale = (stage.scale + (place.scale - stage.scale) * plane) * (1 - 0.34 * recede)
      x = stage.left + (place.x - stage.left) * plane - place.recede * recede
      rise = place.rise * (plane + 0.3 * recede)
    }
    context.save()
    context.translate(x, ground - rise + (1 - layer.up) * 132 * scale)
    context.scale(scale, scale)
    // On stage the island unfolds its surroundings where the stage has room for them; it folds them up as it leaves.
    const unfold = stage.full ? 1 - smooth(plane * 2.5) : 0
    const dig = rise / scale
    DRAWINGS[layer.island.kind](new IslandPen(context, view, { tones: tonesOf(view.palette, plane), unfold, dig }), dig)
    context.restore()
  }
}
