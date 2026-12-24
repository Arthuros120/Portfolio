import { ROWS } from '../core/constants'
import { pierGeometry } from '../core/pier'
import { surface, toScreen } from '../core/sea'
import type { SceneView } from '../core/types/view'
import { buoyScale, buoyX } from '../draw/buoys/place'
import { isBuoy } from '../model/kinds'

/**
 * The marker under the pointer: a buoy first, they are in front, then a pier.
 * @param view The scene.
 * @param x Where the click landed.
 * @param y Its height.
 * @returns The stop, or -1.
 */
export function pickStop(view: SceneView, x: number, y: number): number {
  const scale = buoyScale(view)
  const buoy = view.stops.findIndex((stop, index) => {
    if (!isBuoy(stop)) return false
    const centre = buoyX(view, index)
    const top = surface(view, ROWS.buoys, centre)
    return Math.abs(x - centre) < 24 * scale + 6 && y > top - 66 * scale && y < top + 16
  })
  if (buoy >= 0) return buoy
  const pier = pierGeometry(view)
  const deck = view.geometry.rowBase[ROWS.boat]! + 2
  return view.stops.findIndex((stop, index) => {
    if (isBuoy(stop)) return false
    const across = x - toScreen(view, view.geometry.stopX[index]!)
    const onDeck = Math.abs(across) < pier.length + 6 && y > deck + pier.top - 10 * pier.unit && y < deck + 16
    const onOffice = Math.abs(across - pier.officeX) < pier.officeHalf + 8 && y > deck + pier.top - pier.officeHeight - 24 * pier.unit && y < deck
    return onDeck || onOffice
  })
}
