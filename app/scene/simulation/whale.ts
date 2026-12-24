import { ISLET_STOPS, ISLETS_PARALLAX } from '../core/constants'
import { pierGeometry } from '../core/pier'
import { toScreen } from '../core/sea'
import type { SceneView } from '../core/types/view'
import { isBuoy } from '../model/kinds'
import { isResting } from './rest'

/** Seconds from her first breath to the last ring of her dive. */
const WHALE_SECONDS = 8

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
  // The islets are drawn only when they fit (draw/coast/islets.ts): then they take their room too.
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
  const idle = isResting(simulation)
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
