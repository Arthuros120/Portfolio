/** Time between two frames at rest and under way, in milliseconds: 30 and 60 frames per second (Spec 04). */
const REST_INTERVAL = 1000 / 30
const SAILING_INTERVAL = 1000 / 60

/** A display is never exactly on time: without this margin, one of 60 Hz would fall to 20 frames per second at rest. */
const TOLERANCE = 2

/** The resolutions the scene can fall back to, from the sharpest. */
const RESOLUTIONS = [2, 1.5, 1]

/** The draws watched before judging a machine, and the median duration, in milliseconds, over which it cannot follow. */
export const WATCHED_DRAWS = 60
const SLOW_DRAW = 12

/**
 * Whether the scene draws on this frame of the display. It goes by the time elapsed, not by a count of frames: a
 * 120 Hz display would otherwise make it draw twice as often as a 60 Hz one.
 * @param elapsed The time since the last draw, in milliseconds.
 * @param calm Whether nothing moves but the sea at rest.
 * @returns True when a draw is due.
 */
export function shouldDraw(elapsed: number, calm: boolean): boolean {
  return elapsed >= (calm ? REST_INTERVAL : SAILING_INTERVAL) - TOLERANCE
}

/**
 * The resolution a machine can follow: one step lower when its draws are too slow, never higher again, so that the
 * picture does not flicker between two sharpnesses.
 * @param durations How long the last draws took, in milliseconds.
 * @param current The resolution they were drawn at.
 * @returns The resolution to draw at from now on.
 */
export function nextResolution(durations: number[], current: number): number {
  if (durations.length < WATCHED_DRAWS) return current
  const median = [...durations].sort((left, right) => left - right)[Math.floor(durations.length / 2)]!
  if (median <= SLOW_DRAW) return current
  return RESOLUTIONS.find(resolution => resolution < current) ?? current
}
