import type { SceneView } from './types/view'

/** The sizes of a pier, the same for every port. */
export interface PierGeometry {
  length: number
  unit: number
  /** Top of the deck under the boat's row, and its thickness. */
  top: number
  thickness: number
  /** The harbour office: its centre, half its width and its height. */
  officeX: number
  officeHalf: number
  officeHeight: number
  /** The two bollards the mooring lines are made fast to. */
  bollards: [number, number]
}

/**
 * The sizes of a pier: a little shorter than the boat on each side of the stop, the harbour office on its left.
 * @param view The scene.
 * @returns The pier's geometry.
 */
export function pierGeometry(view: SceneView): PierGeometry {
  const length = view.geometry.boatLength * 0.97
  const unit = view.geometry.softScale
  const officeHalf = Math.min(15 * unit, length * 0.125)
  return {
    length,
    unit,
    top: -30 * unit,
    thickness: 9 * unit,
    officeX: -length + officeHalf + 4 * unit,
    officeHalf,
    officeHeight: 22 * unit,
    bollards: [-length * 0.62, length * 0.74],
  }
}
