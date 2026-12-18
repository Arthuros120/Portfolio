import { ROWS } from './constants'
import { clamp } from './math'
import type { Geometry } from './types'

/** What the page says about the box of the scene, read by the engine on every resize. */
export interface Frame {
  width: number
  height: number
  pixelRatio: number
  /** Height of the text zone at the top of the banner, 0 on wide screens where the text sits in the sky. */
  textZone: number
  /** Bottom of the mini-map, 0 while there is none. */
  minimapBottom: number
}

/**
 * Length of the sailboat: it follows the width of the window, then its height. In a taller banner it grows a little,
 * to keep its place as the flagship (Spec 04).
 * @param width Width of the scene.
 * @param sceneHeight Height of the scene under its top.
 * @returns The length, in pixels.
 */
function boatLengthFor(width: number, sceneHeight: number): number {
  const byWidth = clamp(width * 0.16, 100, 185 + clamp((sceneHeight - 526) * 0.3, 0, 30))
  return Math.min(byWidth, (sceneHeight * ROWS.heights[ROWS.boat] - 18) / 1.382)
}

/**
 * Distance between two stops. It always holds two piers, so two ports never overlap. At rest the neighbouring buoys
 * stop clearly inside the banner when it is wide enough, out of frame otherwise: never behind an arrow.
 * @param width Width of the scene.
 * @param boatLength Length of the sailboat.
 * @returns The distance, in pixels.
 */
function spacingFor(width: number, boatLength: number): number {
  const inside = 0.431 * width - 86
  const smallest = boatLength * 2.05
  return inside >= smallest ? Math.min(460, inside) : Math.max(smallest, 0.431 * width + 21)
}

/**
 * Computes the sizes and places of the scene for its box.
 * @param frame The box of the scene and what the page put on top of it.
 * @param stopCount Number of stops of the voyage, departure and final port of call included.
 * @returns The geometry.
 */
export function computeGeometry(frame: Frame, stopCount: number): Geometry {
  const { width, height, pixelRatio, textZone, minimapBottom } = frame
  // Narrow screens keep the top of the sky for the text and play the scene below; wide screens start under the
  // mini-map. The style sheet decides, the scene adapts.
  const wide = textZone === 0
  const top = textZone || minimapBottom
  const sceneHeight = height - top
  const boatLength = boatLengthFor(width, sceneHeight)
  const scale = boatLength / 164
  const softScale = 0.55 + 0.45 * scale
  const spacing = spacingFor(width, boatLength)
  const amplitude = ROWS.amplitudes.map(value => value * softScale)
  const bobbing = ROWS.bobbing.map(value => value * softScale)
  const rowBase = ROWS.heights.map(share => top + sceneHeight * share)
  const floatGap = clamp(sceneHeight * 0.026, 7.5, 13)
  const buoyLineDepth = amplitude[ROWS.buoys]! + bobbing[ROWS.buoys]! + (floatGap >= 11 ? 8 : 6)
  // The row of the buoys rises if needed, so its four lines of floats always stay above the bottom of the banner.
  rowBase[ROWS.buoys] = Math.min(rowBase[ROWS.buoys]!, height - (buoyLineDepth + 3 * floatGap + Math.max(6.2, floatGap * 0.62) + 7))
  return {
    width,
    height,
    top,
    sceneHeight,
    pixelRatio,
    wide,
    boatLength,
    scale,
    softScale,
    boatScale: boatLength / 110,
    spacing,
    focusX: width * 0.5,
    stopX: [...Array(stopCount).keys()].map(index => index * spacing),
    rowBase,
    amplitude,
    wavelength: ROWS.wavelengths.map(value => value * softScale),
    bobbing,
    floatGap,
    buoyLineDepth,
    portLineDepth: amplitude[ROWS.boat]! + bobbing[ROWS.boat]! + 5,
  }
}
