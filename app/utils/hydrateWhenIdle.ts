import { defineAsyncComponent, hydrateOnIdle, hydrateOnInteraction, type Component, type HydrationStrategy } from 'vue'

/** Hydrations still waiting, so a navigation can run them first (see `hydrateDeferred`). */
const waiting = new Set<() => void>()

/** Events that hydrate the component at once, before the browser is idle; Vue replays the one that did. */
const interactions = ['pointerdown', 'click', 'focusin', 'keydown'] as const

/**
 * Hydrates once the browser is idle, or at the first interaction with the component if that comes first, so an
 * early click on a control is not lost.
 *
 * @param hydrate - Vue's hydration of the component.
 * @param forEach - Runs a callback on each root element of the component.
 * @returns The teardown of both waits.
 */
const idleOrInteraction: HydrationStrategy = (hydrate, forEach) => {
  let hydrated = false
  /** Hydrates the component the first time either wait ends, and stops the other wait. */
  const hydrateOnce = () => {
    if (hydrated) return
    hydrated = true
    teardown()
    hydrate()
  }
  waiting.add(hydrateOnce)
  const stopIdle = hydrateOnIdle()(hydrateOnce, forEach)
  const stopInteraction = hydrateOnInteraction([...interactions])(hydrateOnce, forEach)
  /** Stops both waits. */
  function teardown() {
    waiting.delete(hydrateOnce)
    stopIdle?.()
    stopInteraction?.()
  }
  return teardown
}

/**
 * Wraps a component that the bundle already holds so that it hydrates in its own task, once the browser is idle
 * or at the first interaction with it. The server renders it as usual, so the markup and the no-JavaScript page do
 * not change. The first hydration was one long task (Spec 18's TBT budget, issue 102); moving the header, the step list
 * and the footer out of it cuts that task without a new chunk, because the loader returns the statically imported
 * component.
 *
 * @param component - The component, imported statically.
 * @returns An async wrapper that renders the same component.
 */
export function hydrateWhenIdle<Props extends Component>(component: Props): Props {
  return defineAsyncComponent({ loader: () => Promise.resolve(component), hydrate: idleOrInteraction }) as Props
}

/**
 * Hydrates every component still waiting. Vue skips the hydration of a component that its parent updates first,
 * which leaves a dead, stale piece of page: the language redirect of a first visit does that to the header. So the
 * router calls this before each navigation, while the page still matches the server's markup.
 */
export function hydrateDeferred() {
  for (const hydrate of [...waiting]) hydrate()
}
