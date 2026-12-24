import { ROWS } from '../../core/constants'
import { toScreen } from '../../core/sea'
import type { SceneView } from '../../core/types/view'

/**
 * Where a buoy floats, on the screen: buoys sit on the front row and scroll with it.
 * @param view The scene.
 * @param index The stop.
 * @returns Its place.
 */
export function buoyX(view: SceneView, index: number): number {
  return toScreen(view, view.geometry.stopX[index]!, ROWS.parallax[ROWS.buoys])
}

/**
 * The size of the buoys.
 * @param view The scene.
 * @returns Their scale.
 */
export function buoyScale(view: SceneView): number {
  return (0.7 + 0.3 * Math.min(1, view.geometry.scale)) * view.geometry.pinScale
}
