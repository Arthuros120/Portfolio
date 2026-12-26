import { defineAsyncComponent, hydrateOnIdle, hydrateOnInteraction, hydrateOnVisible, type Component, type HydrationStrategy } from 'vue'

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
const idleOrInteraction: HydrationStrategy = (hydrate, forEach) => deferred(hydrate, forEach, true)

/**
 * Hydrates at the first interaction with the component only: a pointer over it, a press, a focus or a key.
 *
 * @param hydrate - Vue's hydration of the component.
 * @param forEach - Runs a callback on each root element of the component.
 * @returns The teardown of the wait.
 */
const onUse: HydrationStrategy = (hydrate, forEach) => deferred(hydrate, forEach, false)

/**
 * The waits of both strategies, registered for `hydrateDeferred`.
 *
 * @param hydrate - Vue's hydration of the component.
 * @param forEach - Runs a callback on each root element of the component.
 * @param idle - Whether an idle browser hydrates it too.
 * @returns The teardown of the waits.
 */
function deferred(hydrate: () => void, forEach: Parameters<HydrationStrategy>[1], idle: boolean) {
  let hydrated = false
  /** Hydrates the component the first time either wait ends, and stops the other wait. */
  const hydrateOnce = () => {
    if (hydrated) return
    hydrated = true
    teardown()
    hydrate()
  }
  waiting.add(hydrateOnce)
  const stopIdle = idle ? hydrateOnIdle()(hydrateOnce, forEach) : undefined
  const stopInteraction = hydrateOnInteraction(idle ? [...interactions] : ['pointerover', ...interactions])(hydrateOnce, forEach)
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
 * Like `hydrateWhenIdle`, for a component that does nothing until it is used: it hydrates only at the first
 * interaction with it, never during the load. The tools section's 29 tiles cost the first load about 140 ms of
 * blocking time otherwise (issue 34).
 *
 * @param component - The component, imported statically.
 * @returns An async wrapper that renders the same component.
 */
export function hydrateWhenUsed<Props extends Component>(component: Props): Props {
  return defineAsyncComponent({ loader: () => Promise.resolve(component), hydrate: onUse }) as Props
}

/**
 * Like `hydrateWhenIdle`, for a component further down: it hydrates 400 px before it enters the screen, so what it
 * loads is there when the visitor arrives, and never during the load.
 *
 * @param component - The component, imported statically.
 * @returns An async wrapper that renders the same component.
 */
export function hydrateWhenNear<Props extends Component>(component: Props): Props {
  return defineAsyncComponent({ loader: () => Promise.resolve(component), hydrate: hydrateOnVisible({ rootMargin: '400px' }) }) as Props
}

/**
 * Hydrates every component still waiting. Vue skips the hydration of a component that its parent updates first,
 * which leaves a dead, stale piece of page: the language redirect of a first visit does that to the header. So the
 * router calls this before each navigation, while the page still matches the server's markup.
 */
export function hydrateDeferred() {
  for (const hydrate of [...waiting]) hydrate()
}
