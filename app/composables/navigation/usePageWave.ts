/** Where the wave of a page change stands: rising over the page, hiding it, or falling back from the new one. */
export type PageWavePhase = 'rising' | 'covering' | 'falling'

/** Past this time in ms a phase ends by itself: a tab in the background plays no animation, so none would end it. */
const PHASE_LIMIT = 1200
/** Past this time in ms the wave falls even if the new page has not come: a slow network must not hide the site. */
const COVER_LIMIT = 5000

/**
 * The wave that hides the screen while the page changes (Spec 02), shared by the route middleware, which raises it, the
 * plugin, which lowers it, and PageWave, which draws it and ends each phase with its animation.
 * @returns The phase, null when no page is changing, with `raise` and `lower`.
 */
export function usePageWave() {
  const phase = useState<PageWavePhase | null>('page-wave', () => null)

  /**
   * Moves to the next phase after a while, unless something else did it before.
   * @param from The phase to leave.
   * @param next Leaves it.
   * @param delay The time to wait in ms.
   */
  function limit(from: PageWavePhase, next: () => void, delay: number) {
    const timer = setTimeout(next, delay)
    const stop = watch(phase, () => {
      if (phase.value === from) return
      clearTimeout(timer)
      stop()
    }, { flush: 'sync' })
  }

  /**
   * Raises the wave.
   * @returns A promise kept once the page is hidden.
   */
  function raise(): Promise<void> {
    if (phase.value === 'covering') return Promise.resolve()
    if (phase.value !== 'rising') {
      phase.value = 'rising'
      limit('rising', () => (phase.value = 'covering'), PHASE_LIMIT)
    }
    return new Promise((resolve) => {
      const stop = watch(phase, () => {
        stop()
        limit('covering', lower, COVER_LIMIT)
        resolve()
      }, { flush: 'sync' })
    })
  }

  /** Lowers the wave, if there is one. */
  function lower() {
    if (!phase.value || phase.value === 'falling') return
    phase.value = 'falling'
    limit('falling', () => (phase.value = null), PHASE_LIMIT)
  }

  return { phase, raise, lower }
}
