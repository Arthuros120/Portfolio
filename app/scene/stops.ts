import type { Step } from '#shared/content/path'
import { isAbroad, orderedSteps, range } from '#shared/content/steps'
import type { SceneStop } from './types'

/** Words the scene writes on its lines, in the visitor's language. */
export interface StopWords {
  locale: 'fr' | 'en'
  /** The end of a step that is still running. */
  today: string
}

/**
 * Writes the end date of a step as the line shows it: `MM/YYYY`, or `YYYY` when only the year is known.
 * @param step The step.
 * @param today The word for a step that is still running.
 * @returns The date, or nothing for a milestone or a marker.
 */
function endLabelOf(step: Step, today: string): string {
  if (step.end === 'present') return today
  const match = /^(\d{4})(?:-(\d{2}))?$/.exec(step.end ?? '')
  if (!match) return ''
  return match[2] ? `${match[2]}/${match[1]}` : match[1]!
}

/**
 * One step as the scene needs it.
 * @param step The step.
 * @param words The visitor's language.
 * @returns Its stop.
 */
function stopOf(step: Step, words: StopWords): SceneStop {
  return {
    kind: step.kind,
    it: step.it,
    abroad: isAbroad(step),
    months: range(step),
    point: step.end === undefined,
    label: (step.short ?? step.title)[words.locale],
    endLabel: endLabelOf(step, words.today),
    // Education steps share one school (Spec 04), unless the step names another island.
    island: step.scene ?? (step.kind === 'education' ? 'school' : null),
  }
}

/**
 * The stops of the voyage: the departure pier, the visible steps of the path ordered by start date, then the final
 * port of call, which is not a step (Spec 04).
 * @param path The steps of `path.yaml`.
 * @param words The visitor's language, for the words written on the lines.
 * @returns One stop per place the boat calls at.
 */
export function toSceneStops(path: Step[], words: StopWords): SceneStop[] {
  const steps = orderedSteps(path).filter(step => !step.hidden)
  const bare = { months: null, point: true, label: '', endLabel: '' }
  return [
    { kind: 'start', it: false, abroad: false, ...bare, island: null },
    ...steps.map(step => stopOf(step, words)),
    // The final port of call is a job to come in IT (mockup scene-source).
    { kind: 'call', it: true, abroad: false, ...bare, island: 'call' },
  ]
}
