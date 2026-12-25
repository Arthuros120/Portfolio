import type { Browser, Page } from '@playwright/test'

/** One event of a Chromium trace, with what the counts read. */
interface TraceEvent {
  name: string
  args: { elementCount?: number, data?: { stackTrace?: unknown[] }, beginData?: { stackTrace?: unknown[] } }
}

/** What Chromium did while something ran in the page. */
export interface PageWork {
  /** The elements whose style was computed again. */
  restyled: number
  /** Layouts a script forced by reading a size after a change. */
  forcedLayouts: number
  paints: number
}

/**
 * Counts the work of the page while something runs. Counts, not durations: a shared CI runner is too irregular for
 * durations, and the counts are the same on every machine (issue 224).
 * @param browser The browser, traced as a whole: nothing else may run in it.
 * @param run What to measure.
 * @returns The counts.
 */
export async function countWork(browser: Browser, run: () => Promise<unknown>): Promise<PageWork> {
  const session = await browser.newBrowserCDPSession()
  const events: TraceEvent[] = []
  session.on('Tracing.dataCollected', chunk => events.push(...chunk.value as unknown as TraceEvent[]))
  await session.send('Tracing.start', {
    transferMode: 'ReportEvents',
    traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.stack'] },
  })
  await run()
  const complete = new Promise(resolve => session.once('Tracing.tracingComplete', resolve))
  await session.send('Tracing.end')
  await complete
  await session.detach()
  return {
    restyled: events.filter(event => event.name === 'UpdateLayoutTree').reduce((total, event) => total + (event.args.elementCount ?? 0), 0),
    forcedLayouts: events.filter(event => event.name === 'Layout' && event.args.beginData?.stackTrace?.length).length,
    paints: events.filter(event => event.name === 'Paint').length,
  }
}

/**
 * Starts counting the frames the scene draws, in its worker: each one sets the canvas's transform once.
 * @param page The page.
 * @returns A function that gives the number of frames drawn since.
 */
export async function countSceneFrames(page: Page): Promise<() => Promise<number>> {
  const [worker] = page.workers()
  if (!worker) throw new Error('The scene has no worker')
  await worker.evaluate(() => {
    const counter = globalThis as unknown as { sceneFrames: number }
    counter.sceneFrames = 0
    const drawing = OffscreenCanvasRenderingContext2D.prototype
    const original = drawing.setTransform as (...values: unknown[]) => void
    drawing.setTransform = function (this: OffscreenCanvasRenderingContext2D, ...values: unknown[]) {
      // The scene may prepare pictures on canvases of its own: only the largest one is the scene.
      if (this.canvas.width >= 1000) counter.sceneFrames++
      original.apply(this, values)
    } as typeof drawing.setTransform
  })
  return () => worker.evaluate(() => (globalThis as unknown as { sceneFrames: number }).sceneFrames)
}
