/** A full turn, in radians. */
export const TAU = Math.PI * 2

/**
 * Keeps a value between two bounds.
 * @param value The value.
 * @param low The lower bound.
 * @param high The upper bound.
 * @returns The value, clamped.
 */
export function clamp(value: number, low: number, high: number): number {
  return value < low ? low : value > high ? high : value
}

/**
 * Smoothstep: an S-curve from 0 to 1, flat at both ends.
 * @param progress Where we are, clamped to 0..1.
 * @returns The eased value.
 */
export function smooth(progress: number): number {
  const bounded = clamp(progress, 0, 1)
  return bounded * bounded * (3 - 2 * bounded)
}

/**
 * The easing of a crossing: a smoothstep pulled towards an ease-out, so the boat leaves briskly and lands softly.
 * @param progress Where the crossing is, from 0 to 1.
 * @returns The eased progress.
 */
export function ease(progress: number): number {
  const curve = progress * progress * (3 - 2 * progress)
  return curve + (1 - (1 - progress) ** 3 - curve) * 0.55
}

/**
 * A stable pseudo-random number for an integer seed, so a drawing keeps its shape from frame to frame.
 * @param seed Any number.
 * @returns A number from 0 to 1.
 */
export function hash(seed: number): number {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}

/**
 * Moves a value towards a target by at most a step, in both directions.
 * @param value The current value.
 * @param target The value to reach.
 * @param step The largest change allowed.
 * @returns The new value.
 */
export function approach(value: number, target: number, step: number): number {
  return value + clamp(target - value, -step, step)
}
