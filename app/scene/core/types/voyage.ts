import type { SceneStop } from './stops'

/** What the boat needs to know of the voyage. */
export interface Crossing {
  goal: number
  stops: SceneStop[]
  reduced: boolean
}

/** What the simulation asks of the engine while it runs. */
export interface Voyage {
  /** The stop the boat is heading to, or resting at. */
  goal: number
  /** The visitor asked for reduced motion: every change is instant. */
  reduced: boolean
  /** The stops abroad. */
  abroadStops: number[]
  /** Every stop of the voyage. */
  stops: SceneStop[]
  /**
   * Called when the boat passes or reaches a stop.
   * @param index The stop.
   * @param more More stops follow in this move.
   * @param direction 1 forward, -1 back.
   */
  onReach: (index: number, more: boolean, direction: number) => void
}
