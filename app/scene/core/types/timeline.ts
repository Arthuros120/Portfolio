/** Where the periods of the steps end along the voyage, and how their lines sit side by side. */
export interface Timeline {
  /** For each stop, the place in stops where its period ends (1.5 is half-way between stops 1 and 2). */
  reach: number[]
  /** For each stop, its period runs on to the port to come. */
  open: boolean[]
  /** For each buoy period, its line among the four under the front row, from 1. */
  lanes: number[]
  /** For each stop, the other steps that ran at the same time. */
  parallels: Set<number>[]
}
