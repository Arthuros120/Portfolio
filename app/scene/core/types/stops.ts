import type { KINDS, SCENES } from '#shared/content/path'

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
