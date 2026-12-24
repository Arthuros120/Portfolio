import { ROWS } from './constants'
import { clamp } from './math'
import type { FarLayout, Geometry, Stage, Wake } from './types/geometry'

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

/** What the far layout reads of the geometry. */
type FarBasis = Pick<Geometry, 'width' | 'wide' | 'scale' | 'softScale' | 'focusX' | 'boatLength' | 'textRight'>

/**
 * A stage for the sector islands from a left edge and the room there: the whole illustration (250 wide) if it fits at
 * three quarters of its scale or more, its heart (150 wide) otherwise.
 * @param left Left edge.
 * @param room Room available.
 * @param side 1 right of the boat, -1 left of it.
 * @param softScale The scale of the landscape.
 * @returns The stage.
 */
function fitStage(left: number, room: number, side: number, softScale: number): Stage {
  const fullScale = Math.min(softScale, room / 250)
  const full = fullScale >= softScale * 0.76
  return { left, scale: full ? fullScale : Math.min(softScale, room / 150), full, side }
}

/**
 * Where the islands of running periods stay: in the boat's wake, left of it, before its sails and clear of the text
 * and of the sun. Only when the stage is right of the boat; on narrow screens there is no room behind it, and an
 * island shows at its own step only (Arthur, 2026-12-14).
 * @param basis The geometry so far.
 * @param stage The stage.
 * @param sunRight Right edge of the sun on narrow screens.
 * @returns The wake, or null.
 */
function wakeFor(basis: FarBasis, stage: Stage | null, sunRight: number): Wake | null {
  if (!stage || stage.side < 0) return null
  const softScale = basis.softScale
  const wakeRight = basis.focusX - basis.boatLength * 0.47 - 14 * softScale
  const left = basis.wide ? basis.textRight : sunRight
  const scale = Math.min(0.55 * stage.scale, (wakeRight - left) / 190)
  if (scale < 0.25) return null
  return { x: wakeRight - 150 * scale, scale, glide: true, recede: Math.min(70 * softScale, wakeRight - 150 * scale - left), rise: 12 * stage.scale }
}

/**
 * The far plane, set around the boat so nothing passes behind its sails. The home coast stands right of the boat: its
 * lighthouse near the edge (near the sun when the text holds the left of the sky), its wind turbines on its left. It
 * barely drifts over the whole voyage. On phones the turbines go; on very wide screens everything stays within the
 * page's content width.
 * @param basis The geometry so far.
 * @returns The far layout.
 */
function farLayoutFor(basis: FarBasis): FarLayout {
  const { width, wide, softScale, focusX, boatLength } = basis
  const mills = width >= 560
  const sunRadius = 10 + 28 * Math.min(1, basis.scale)
  const half = Math.min(width / 2, 640)
  const sunX = wide ? focusX + half - sunRadius - 24 : Math.max(sunRadius + 22, focusX - half * 0.66)
  const lighthouseX = wide ? sunX - sunRadius - 30 * softScale : focusX + half - 26 * softScale
  const coastDrift = Math.min(26 * softScale, half * 0.05)
  const rightLeft = focusX + boatLength * 0.29 + 30 * softScale
  const right = fitStage(rightLeft, lighthouseX - coastDrift - (mills ? 118 : 14) * softScale - 12 * softScale - rightLeft, 1, softScale)
  let stage: Stage | null = right
  if (!wide && !right.full) {
    const left = fitStage(8, focusX - boatLength * 0.36 - 8, -1, softScale)
    if (left.full || left.scale > right.scale) stage = left
  }
  if (stage.scale < 0.3) stage = null
  const wake = wakeFor(basis, stage, sunX + sunRadius + 8)
  // Abroad, the lighthouse of the home coast moves between the wake and the sails.
  const wakeRight = focusX - boatLength * 0.47 - 14 * softScale
  const lighthouseAwayX = !stage || stage.side < 0 ? null : wake?.glide ? wakeRight + 5 * softScale : focusX - boatLength * 0.5 - 34 * softScale
  return {
    sunRadius,
    sunX,
    coastDrift,
    lighthouseX,
    lighthouseAwayX,
    mills: mills ? [[-52 * softScale, 56], [-100 * softScale, 44]] : [],
    stage,
    wake,
  }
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
  const focusX = width * 0.5
  const textLeft = wide ? Math.max(16, width / 2 - 624) - 14 : -1
  const textRight = wide ? textLeft + Math.min(400, width * 0.31) + 28 : -1
  const far = farLayoutFor({ width, wide, scale, softScale, focusX, boatLength, textRight })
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
    focusX,
    stopX: [...Array(stopCount).keys()].map(index => index * spacing),
    rowBase,
    amplitude,
    wavelength: ROWS.wavelengths.map(value => value * softScale),
    bobbing,
    floatGap,
    buoyLineDepth,
    portLineDepth: amplitude[ROWS.boat]! + bobbing[ROWS.boat]! + 5,
    textLeft,
    textRight,
    identityRight: wide ? width / 2 - 98 : -1,
    pinScale: wide ? clamp(sceneHeight / 520, 0.85, 1) : 1,
    // On narrow screens the sun rises on the left: the click comes closer to the boat so it does not land on it.
    demoX: Math.max(34, focusX - boatLength * (wide ? 1.15 : 0.84)),
    demoY: rowBase[ROWS.boat]! - boatLength * (wide ? 0.5 : 0.64),
    far,
  }
}
