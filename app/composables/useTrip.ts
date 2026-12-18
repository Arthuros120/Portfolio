/** The sea crossing shown while the page travels to Contact or back to the scene (Spec 02). */
export interface Trip {
  /** 1 going down the page, -1 going up. */
  direction: 1 | -1
  /** Duration in ms. */
  duration: number
  /** True while the sea goes down at the end. */
  out?: boolean
}

/**
 * The running sea crossing, shared by the travel plugin and TripLayer.
 * @returns The trip state, null when no crossing runs.
 */
export const useTrip = () => useState<Trip | null>('trip', () => null)
