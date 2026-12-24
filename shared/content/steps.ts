import type { Step } from './path'

/**
 * Month index of a path date, to compare dates.
 * @param value `YYYY-MM`, `YYYY` (January for a start, December for an end), `present` or a marker.
 * @param edge Whether the date starts or ends a step.
 * @returns The month index, +Infinity for `present`, null for a marker.
 */
export function toMonth(value: string, edge: 'start' | 'end'): number | null {
  if (value === 'present') return Number.POSITIVE_INFINITY
  const match = /^(\d{4})(?:-(\d{2}))?$/.exec(value)
  if (!match) return null
  const month = match[2] ? Number(match[2]) : edge === 'start' ? 1 : 12
  return Number(match[1]) * 12 + month - 1
}

/**
 * Month range of a step; a step without `end` is a one-date milestone.
 * @param step The step's dates.
 * @returns First and last month, or null while a date is a marker.
 */
export function range(step: Pick<Step, 'start' | 'end'>): [number, number] | null {
  const start = toMonth(step.start, 'start')
  const end = step.end === undefined ? toMonth(step.start, 'end') : toMonth(step.end, 'end')
  return start === null || end === null ? null : [start, end]
}

/**
 * Rendered steps, ordered by start then end; steps with a marker date go last, in file order.
 * @param path Every step of `path.yaml`.
 * @returns The visible steps, in order.
 */
export function orderedSteps(path: Step[]): Step[] {
  /**
   * Sort key of a step.
   * @param step A step.
   * @returns Its month range, or infinity while a date is a marker.
   */
  const sortKey = (step: Step) => range(step) ?? [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]
  return path
    .filter(step => !step.hidden)
    .map((step, index) => ({ step, index, months: sortKey(step) }))
    .sort((first, second) => first.months[0] - second.months[0] || first.months[1] - second.months[1] || first.index - second.index)
    .map(entry => entry.step)
}

/**
 * Whether two steps share at least one month.
 * @param first A step.
 * @param second Another step.
 * @returns True when their month ranges meet.
 */
export function overlaps(first: Step, second: Step): boolean {
  const firstRange = range(first)
  const secondRange = range(second)
  return !!firstRange && !!secondRange && firstRange[0] <= secondRange[1] && secondRange[0] <= firstRange[1]
}

/**
 * Steps that overlap the given one, in path order.
 * @param path Every step of `path.yaml`.
 * @param step The step to compare with.
 * @returns The other visible steps that share a month with it.
 */
export function parallelSteps(path: Step[], step: Step): Step[] {
  return orderedSteps(path).filter(other => other !== step && overlaps(other, step))
}

/**
 * The titles of the steps that ran alongside one, for the line that names them.
 * @param path Every step of `path.yaml`.
 * @param step The step.
 * @param lang The visitor's language.
 * @returns The titles separated by commas, or an empty string.
 */
export function parallelTitles(path: Step[], step: Step, lang: 'fr' | 'en'): string {
  return parallelSteps(path, step).map(other => other.title[lang]).join(', ')
}

/**
 * Whether a step is still running.
 * @param step A step.
 * @returns True when it ends at `present`.
 */
export const isCurrent = (step: Step) => step.end === 'present'
/**
 * Whether a step took place outside France.
 * @param step A step.
 * @returns True when its country is not FR.
 */
export const isAbroad = (step: Step) => !!step.place && step.place.country !== 'FR'
/**
 * Whether the scene shows a crew on the boat for this step (Spec 04).
 * @param step A step.
 * @returns True for jobs.
 */
export const hasCrew = (step: Step) => step.kind === 'job'
/**
 * Scene illustration of a step, education defaulting to `school`.
 * @param step A step.
 * @returns The illustration, or undefined when the step has none.
 */
export const sceneOf = (step: Step) => step.scene ?? (step.kind === 'education' ? 'school' : undefined)

/**
 * Every recommendation of the path with its step, in the order of the steps, then of the data (Spec 20).
 * @param path Every step of `path.yaml`.
 * @returns The recommendations; an empty list hides the section and its menu link.
 */
export function recommendationsOf(path: Step[]) {
  return orderedSteps(path).flatMap(step => (step.recommendations ?? []).map(recommendation => ({ step, recommendation })))
}
