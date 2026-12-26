import type { Palette } from '../palette'
import type { Geometry } from './geometry'
import type { Simulation } from './simulation'
import type { SceneStop } from './stops'
import type { Timeline } from './timeline'

/** What the scene tells the page when it changes: a few times per crossing, so the page may render again each time. */
export interface SceneStatus {
  /** The stop the boat is at, or has just passed. */
  position: number
  /** The stop the boat is heading to. */
  target: number
  /** The boat is under way: the controls wait for its arrival. */
  busy: boolean
  /** The departure port's HTML layer (Spec 03) has faded out: it leaves the tab order. */
  portGone: boolean
  /** The bottom of the moored boat, in pixels from the top of the canvas: the sail control sits under it. */
  boatBottom: number
  /** The demonstration is on, and where it clicks, in pixels from the top left of the canvas. */
  demo: boolean
  demoX: number
  demoY: number
  /** The visitor has used the scene: the sail control stops inviting the click. */
  used: boolean
  /**
   * The heads of the people who speak at the current stop, once the boat is there (Spec 20): `x,y,side` in pixels
   * from the top left of the canvas, side -1 left of the boat, joined by `;`. A string, so an unchanged list sends
   * nothing. Empty under way and where nobody speaks.
   */
  speakers: string
}

/**
 * What moves on the page with the picture, at each frame of a crossing (issue 228). The page writes it straight on the
 * elements that move: going through Vue, it rendered the whole scene sixty times a second.
 */
export interface SceneMotion {
  /**
   * The departure port's HTML layer slides with the pier: its shift in pixels and what is left of it, from 1 at the
   * quay to 0 by mid-crossing.
   */
  portShift: number
  portPresence: number
  /** How far the camera has gone, from 0 at the departure to 1 at the port to come: the mini-map's boat. */
  progress: number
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
