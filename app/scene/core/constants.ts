/**
 * The five rows of waves of the scene, from the horizon to the foreground (mockup scene-source). Each list holds one
 * value per row. What is far moves less: the parallax gives the depth.
 */
export const ROWS = {
  count: 5,
  /** The row of the sailboat and the ports. */
  boat: 2,
  /** The row of the buoys, in the foreground. */
  buoys: 4,
  /** Height of each row, as a share of the scene's height. */
  heights: [0.515, 0.565, 0.62, 0.73, 0.835],
  /** Amplitude of the waves, in pixels at full scale. */
  amplitudes: [5, 8, 13, 15, 17],
  /** Wavelength, in pixels at full scale. */
  wavelengths: [96, 136, 190, 236, 284],
  /** Sharpness of the crests (trochoid factor). */
  sharpness: [0.5, 0.56, 0.62, 0.64, 0.66],
  /** Speed of the waves, in pixels per second; the sign gives the direction. */
  velocities: [-8, 14, -38, 26, -32],
  /** How far the crests lean forward, as a share of the amplitude. */
  leans: [0, 0.15, 0.4, 0.42, 0.45],
  /** How much the row bobs up and down, in pixels at full scale. */
  bobbing: [1, 1.5, 2.5, 2.8, 3],
  /** Share of the camera's scroll that the row follows. */
  parallax: [0.3, 0.55, 1, 1.08, 1.16],
} as const

/** The row where fish and dolphins leap and the bottle floats, in front of the boat. */
export const LEAP_ROW = 3

/** Seconds of one gust: the boat crosses one step. */
export const CROSSING_SECONDS = 1.7

/** Delay between a click and the gust that answers it, in seconds. */
export const GUST_DELAY = 0.26

/** Seconds of the sunset or sunrise when the theme changes. */
export const NIGHT_FALL_SECONDS = 1.6

/** Share of the camera's scroll the islets follow: faster than the coast, slower than the buoys. */
export const ISLETS_PARALLAX = 0.8

/** The islets stand half a step after these stops (draw/coast/islets.ts); the whale keeps clear of them. */
export const ISLET_STOPS = [1, 2, 3, 5, 6] as const
