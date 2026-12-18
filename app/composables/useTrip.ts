/** The sea crossing shown while the page travels to Contact or back to the scene (Spec 02). */
export interface Trip {
  /** 1 going down the page, -1 going up. */
  dir: 1 | -1
  /** Duration in ms. */
  T: number
  /** True while the sea goes down at the end. */
  out?: boolean
}

export const useTrip = () => useState<Trip | null>('trip', () => null)
