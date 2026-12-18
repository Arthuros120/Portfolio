import type { KINDS } from '#shared/content/path'
import type { Palette } from './palette'

/**
 * The kind of a stop of the voyage: the departure pier, a step of the path (Spec 06), or the final port of call that
 * is not a step (Spec 04).
 */
export type StopKind = 'start' | typeof KINDS[number] | 'call'

/** One stop of the voyage, as the scene needs it: no text, the HTML carries every fact (Spec 04, Semantics). */
export interface SceneStop {
  kind: StopKind
  /** An IT step: a Mac sits on the boat. */
  it: boolean
  /** A step abroad: the home coast is left behind. */
  abroad: boolean
}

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

/** A crossing under way: from one place of the world to another, through the stops it passes. */
export interface Move {
  from: number
  to: number
  /** Seconds since the gust. */
  elapsed: number
  duration: number
  /** 1 forward, -1 back. */
  direction: number
  /** The stops still to pass, each reached when the boat goes by. */
  marks: { x: number, index: number }[]
  /** A multi-step move through the mini-map: the big wave carries the boat. */
  chained: boolean
}

/** A gust waiting for its moment. */
export interface QueuedMove {
  to: number
  at: number
  duration: number
  chained: boolean
}

/** Everything that moves, updated every frame by simulation.ts. */
export interface Simulation {
  /** Seconds since the scene started. */
  time: number
  /** The boat's place in the world, and the camera's, which follows it. */
  boatX: number
  camera: number
  /** Share of the voyage done, from 0 to 1. */
  progress: number
  /** Phase of each row of waves. */
  phases: number[]
  /** The wind of the gusts, and where it is heading. */
  gale: number
  galeTarget: number
  /** Turns of what the wind spins (wind turbines). */
  spin: number
  move: Move | null
  queue: QueuedMove[]
  /** Seconds since the boat stopped. */
  idle: number
  /** Speed of the boat, in pixels per second. */
  velocity: number
  /** Night from 0 to 1, where it is heading, and its eased value. */
  night: number
  nightTarget: number
  darkness: number
  /** Height of the sun and of the moon, from the horizon (0) to the top of the sky (1): they rise along the voyage. */
  sunHeight: number
  moonHeight: number
  /** How far abroad the voyage is, from 0 to 1: the home coast is left behind. */
  abroad: number
  /** What is left of the departure port's layer, from 1 at the pier to 0 by mid-crossing. */
  portPresence: number
  /** The big wave of long moves: its strength, eased, aimed, its direction, its height factor and its place. */
  bigWave: number
  bigWaveEased: number
  bigWaveTarget: number
  bigWaveDirection: number
  bigWaveStrength: number
  bigWaveX: number
}

/** What the scene tells the page when it changes. */
export interface SceneStatus {
  /** The stop the boat is at, or has just passed. */
  position: number
  /** The stop the boat is heading to. */
  target: number
  /** The boat is under way: the controls wait for its arrival. */
  busy: boolean
}

/** What a drawing needs: the sizes, the motion and the colours of this frame. */
export interface SceneView {
  geometry: Geometry
  simulation: Simulation
  palette: Palette
  /** Reduced motion: lights stay steady, nothing swings. */
  reduced: boolean
}
