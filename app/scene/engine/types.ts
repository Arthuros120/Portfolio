import type { KINDS, SCENES } from '#shared/content/path'
import type { Palette } from './palette'
import type { Timeline } from '../model/timeline'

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
  /** First and last month of the step (last is +Infinity while it runs), null while a date is still a marker. */
  months: [number, number] | null
  /** A one-date milestone: no period line. */
  point: boolean
  /** The step's short name, and the end date written on the line of the current step ("05/2022", "today"). */
  label: string
  endLabel: string
  /** The island of its sector (Spec 04), the city to come for the final port of call; none for the departure. */
  island: IslandKind | null
  /** How many recommendations its people speak (Spec 20): crew members at a port, one character at a buoy. */
  voices: number
}

/** The islands of the sectors: the closed list of `path.yaml` (Spec 04), and the city to come of the final port. */
export type IslandKind = typeof SCENES[number] | 'call'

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

/** The sailboat and its helmsman: how they sit, lean and look, frame after frame. */
export interface BoatState {
  /** Height of the waterline on the screen. */
  y: number
  /** Heel under the gust, its speed, and the pitch that follows the slope of the wave. */
  angle: number
  angleVelocity: number
  pitch: number
  /** Which way the bow points, from -1 to 1 (the boat turns through 0), and where it is turning to. */
  face: number
  faceTarget: number
  /** Squash when the gust hits, from 1 back to 0. */
  squash: number
  /** The helmsman: his lean against the heel, the tiller, where he looks (1 ahead, -1 behind) and his waving arm. */
  lean: number
  tiller: number
  look: number
  wave: number
  /** When he last hailed. */
  hail: number
  /** His size, from the child of the departure (0) to the adult of the last step (1); the target, and the last spurt. */
  growth: number
  growthTarget: number
  spurtTime: number
  spurtDirection: number
  /** The Mac on the cabin and the graduate cap, from 0 (stowed) to 1, and where they are heading. */
  mac: number
  macTarget: number
  cap: number
  capTarget: number
  /** Fractions of a particle waiting to be thrown: bow and wake, then crest of the big wave. */
  wakeClock: number
  crestClock: number
}

/** A drop of spray (thrown, falling) or a patch of foam (lying on the water, drifting with the waves). */
export interface Particle {
  foam: boolean
  x: number
  y: number
  speedX: number
  speedY: number
  radius: number
  life: number
  lifetime: number
}

/** One line of a gust: a curl drawn along its length, kept as points with their distance from the start. */
export interface GustStroke {
  points: [number, number][]
  distances: number[]
  total: number
  offset: number
  delay: number
}

/** The wind lines of a gust, where the visitor clicked. */
export interface Gust {
  x: number
  y: number
  direction: number
  start: number
  strokes: GustStroke[]
}

/** A pebble thrown in the water: rings on the row it fell in, which drift with that row. */
export interface Splash {
  x: number
  row: number
  camera: number
  depth: number
  start: number
  size: number
}

/** The pointer of the demonstration, and whether it has clicked yet. */
export interface Demo {
  start: number
  hit: boolean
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
  boat: BoatState
  particles: Particle[]
  gusts: Gust[]
  splashes: Splash[]
  /** The demonstration under way, and when the next one starts; none once the visitor has used the scene. */
  demo: Demo | null
  demoNext: number | null
  used: boolean
  /** When the boat last reached each stop: its marker pops. */
  reached: number[]
  /** The mooring lines, from 0 (cast off) to 1 (tied to the pier). */
  moor: number
  /** The crew of the pier the boat is tied to, and when it arrived; the pier it just left, and when. */
  crewAt: number | null
  crewTime: number
  byeAt: number | null
  byeTime: number
  /** The demonstration has shown once: the whale may come at the departure too. */
  demoShown: boolean
  /** The fish leaping now, and when the next one may leap. */
  fish: Leap | null
  fishNext: number
  /** The whale surfacing now, when the next one may come, and how many came: every other one brings her calf. */
  whale: Whale | null
  whaleNext: number
  whaleCount: number
}

/** A fish leaping out of the water, away from the hull. */
export interface Leap {
  /** Its place on the screen, and the camera then: it stays in its place in the world. */
  x: number
  camera: number
  start: number
  /** 1 to the right, -1 to the left. */
  direction: number
}

/** The whale: she blows, glides, then sounds showing her tail; every other time her calf follows her. */
export interface Whale extends Leap {
  calf: boolean
  /** How fast she swims, in units per second: slower on a phone, for want of room. */
  speed: number
}

/** What the scene tells the page when it changes. */
export interface SceneStatus {
  /** The stop the boat is at, or has just passed. */
  position: number
  /** The stop the boat is heading to. */
  target: number
  /** The boat is under way: the controls wait for its arrival. */
  busy: boolean
  /**
   * The departure port's HTML layer (Spec 03) slides with the pier: its shift in pixels and what is left of it, from 1
   * at the quay to 0 by mid-crossing.
   */
  portShift: number
  portPresence: number
  /** The bottom of the moored boat, in pixels from the top of the canvas: the sail control sits under it. */
  boatBottom: number
  /** The visitor has used the scene: the sail control stops inviting the click. */
  used: boolean
  /** How far the camera has gone, from 0 at the departure to 1 at the port to come: the mini-map's boat. */
  progress: number
  /**
   * The heads of the people who speak at the current stop, once the boat is there (Spec 20): `x,y,side` in pixels
   * from the top left of the canvas, side -1 left of the boat, joined by `;`. A string, so an unchanged list sends
   * nothing. Empty under way and where nobody speaks.
   */
  speakers: string
}

/** What a drawing needs: the sizes, the motion and the colours of this frame. */
export interface SceneView {
  geometry: Geometry
  simulation: Simulation
  palette: Palette
  /** Reduced motion: lights stay steady, nothing swings. */
  reduced: boolean
  /** A touch screen: the demonstration shows a fingertip instead of a pointer. */
  coarse: boolean
  stops: SceneStop[]
  timeline: Timeline
  /** The stop the boat is at or has just passed, and the one it heads to. */
  position: number
  goal: number
}
