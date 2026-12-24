/**
 * Sizes and places of the scene for the current box, computed on every resize (layout.ts). The world is a line with
 * one stop every `spacing` pixels; the view stays centred on the current stop at `focusX`.
 */
export interface Geometry {
  width: number
  height: number
  /** Top of the scene: under the text zone on narrow screens, under the mini-map on wide ones. */
  top: number
  /** Height of the scene under `top`. */
  sceneHeight: number
  pixelRatio: number
  /** The text of the step sits in the sky beside the boat (from 75rem). */
  wide: boolean
  /** Length of the sailboat, in pixels. */
  boatLength: number
  /** Scale of the sailboat, 1 at a length of 164 pixels. */
  scale: number
  /** A softer scale for what surrounds the boat (waves, landscape). */
  softScale: number
  /** Scale of the drawings of the markers. */
  boatScale: number
  /** Distance between two stops in the world. */
  spacing: number
  /** Where the current stop sits on the screen. */
  focusX: number
  /** Place of each stop in the world. */
  stopX: number[]
  /** Rest height of each row of waves. */
  rowBase: number[]
  amplitude: number[]
  wavelength: number[]
  bobbing: number[]
  /** Gap between two lines of floats of the periods. */
  floatGap: number
  /** Depth of the first float line of the buoys, and of the ports, under their row. */
  buoyLineDepth: number
  portLineDepth: number
  /** The column the step text takes in the sky on wide screens (stars and clouds leave it free), -1 elsewhere. */
  textLeft: number
  textRight: number
  /** How far the name reaches at the departure port, on wide screens; -1 elsewhere. */
  identityRight: number
  /** Scale of the buoys: a little smaller in a low banner on wide screens. */
  pinScale: number
  /** Where the demonstration clicks: behind the boat, half-way up its sails. */
  demoX: number
  demoY: number
  far: FarLayout
}

/** Where the sector islands rise: right of the boat first, left of it when there is no room (narrow screens). */
export interface Stage {
  /** Left edge of the stage. */
  left: number
  scale: number
  /** The whole illustration fits, or only its heart. */
  full: boolean
  /** 1 right of the boat, -1 left of it. */
  side: number
}

/** Where the islands of running periods stay, in the boat's wake. */
export interface Wake {
  x: number
  scale: number
  /** The boat sails past the island, which keeps its place. */
  glide: boolean
  /** How far the island recedes at each later step. */
  recede: number
  /** How much higher it sits. */
  rise: number
}

/** The far plane, set around the boat so nothing sits behind its sails (layout.ts). */
export interface FarLayout {
  sunRadius: number
  sunX: number
  /** How far the home coast drifts over the whole voyage. */
  coastDrift: number
  lighthouseX: number
  /** Where the lighthouse goes when the home coast is left behind, abroad; null when it stays. */
  lighthouseAwayX: number | null
  /** The wind turbines: offset from the lighthouse and height. */
  mills: [number, number][]
  stage: Stage | null
  wake: Wake | null
}
