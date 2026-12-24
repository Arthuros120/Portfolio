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

/** Everything that moves, updated every frame by simulation/simulation.ts. */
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
