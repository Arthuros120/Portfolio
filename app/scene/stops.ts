import type { Step } from '#shared/content/path'
import { isAbroad, orderedSteps } from '#shared/content/steps'
import type { SceneStop } from './types'

/**
 * The stops of the voyage: the departure pier, the visible steps of the path ordered by start date, then the final
 * port of call, which is not a step (Spec 04).
 * @param path The steps of `path.yaml`.
 * @returns One stop per place the boat calls at.
 */
export function toSceneStops(path: Step[]): SceneStop[] {
  const steps = orderedSteps(path).filter(step => !step.hidden)
  return [
    { kind: 'start', it: false, abroad: false },
    ...steps.map(step => ({ kind: step.kind, it: step.it, abroad: isAbroad(step) })),
    // The final port of call is a job to come in IT (mockup scene-source).
    { kind: 'call', it: true, abroad: false },
  ]
}
