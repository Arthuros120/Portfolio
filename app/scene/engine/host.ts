import { readSceneTokens } from '../core/palette'
import type { SceneStop } from '../core/types/stops'
import type { SceneMotion, SceneStatus } from '../core/types/view'
import type { EngineOptions, SceneEngine, SceneSize } from './engine'

/** The engine's methods the page may call, wherever the engine runs. */
export type EngineMethod = 'wind' | 'windAt' | 'goTo' | 'setPaused' | 'setReduced' | 'setNight' | 'setVisible' | 'resize' | 'destroy'

/** One call to the engine, as a message. */
export type EngineCall = { [Method in EngineMethod]: { kind: 'call', method: Method, args: Parameters<SceneEngine[Method]> } }[EngineMethod]

/** The first message to the worker: the canvas it draws on and what the engine needs. */
export interface WorkerStart {
  kind: 'start'
  canvas: OffscreenCanvas
  options: Omit<EngineOptions, 'onStatus' | 'onMotion'>
}

/** What the page sends to the worker. */
export type WorkerMessage = WorkerStart | EngineCall

/** What the worker sends to the page. */
export type SceneMessage = { kind: 'status', status: SceneStatus } | { kind: 'motion', motion: SceneMotion }

/** What the page gives the scene. */
export interface HostOptions {
  stops: SceneStop[]
  /** The stop the boat starts at. */
  position: number
  night: boolean
  reduced: boolean
  /** Reads what the page puts on top of the canvas (text zone, mini-map), in pixels. */
  measure: () => Pick<SceneSize, 'textZone' | 'minimapBottom'>
  /**
   * Called when the position, the target or the busy state changes.
   * @param status The new status.
   */
  onStatus: (status: SceneStatus) => void
  /**
   * Called when what follows the picture on the page has moved, up to once per frame.
   * @param motion Where it is now.
   */
  onMotion: (motion: SceneMotion) => void
}

/**
 * The page's side of the boat scene. The engine draws in a worker on an OffscreenCanvas wherever the browser can: every
 * frame of a canvas drawn on the main thread blocked it for 8 to 12 ms on a mid-range phone, which broke the total
 * blocking time budget (Spec 18). Elsewhere it loads the engine on the main thread. The host does what needs the DOM:
 * it reads the colour tokens, measures the box and watches whether the scene can be seen.
 */
export class SceneHost {
  private readonly canvas: HTMLCanvasElement
  private readonly options: HostOptions
  private readonly worker: Worker | null = null
  private engine: SceneEngine | null = null
  private readonly waiting: EngineCall[] = []
  private inView = true
  private destroyed = false
  private readonly resizeObserver: ResizeObserver
  private readonly intersectionObserver: IntersectionObserver
  private readonly onVisibility = () => this.showVisibility()

  /**
   * Starts the scene on its canvas: the first frame comes with the first measure of the box.
   * @param canvas The canvas, sized by the style sheet.
   * @param options What the page gives the scene.
   */
  constructor(canvas: HTMLCanvasElement, options: HostOptions) {
    this.canvas = canvas
    this.options = options
    const engineOptions: WorkerStart['options'] = {
      stops: options.stops.map(plainStop),
      position: options.position,
      night: options.night,
      reduced: options.reduced,
      coarse: window.matchMedia('(pointer: coarse)').matches,
      tokens: readSceneTokens(document.documentElement),
    }
    if ('transferControlToOffscreen' in canvas && typeof Worker !== 'undefined') {
      const offscreen = canvas.transferControlToOffscreen()
      this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
      this.worker.addEventListener('message', ({ data }: MessageEvent<SceneMessage>) => {
        if (data.kind === 'status') options.onStatus(data.status)
        else options.onMotion(data.motion)
      })
      this.worker.postMessage({ kind: 'start', canvas: offscreen, options: engineOptions } satisfies WorkerStart, [offscreen])
    }
    else void this.loadEngine(engineOptions)
    // The observer measures the box once on its own: the first frame waits for the next rendering step.
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(canvas)
    this.intersectionObserver = new IntersectionObserver((entries) => {
      this.inView = entries.at(-1)!.isIntersecting
      this.showVisibility()
    })
    this.intersectionObserver.observe(canvas)
    document.addEventListener('visibilitychange', this.onVisibility)
  }

  /**
   * A gust from behind (1) moves the boat one step forward, a headwind (-1) one step back.
   * @param direction 1 forward, -1 back.
   */
  wind(direction: number): void {
    this.call({ kind: 'call', method: 'wind', args: [direction] })
  }

  /**
   * A click in the scene: the wind rises where the visitor clicked.
   * @param x Where the click landed, in pixels from the left of the canvas.
   * @param y Its height, in pixels from the top of the canvas.
   */
  windAt(x: number, y: number): void {
    this.call({ kind: 'call', method: 'windAt', args: [x, y] })
  }

  /**
   * Sails straight to a stop.
   * @param index The stop.
   */
  goTo(index: number): void {
    this.call({ kind: 'call', method: 'goTo', args: [index] })
  }

  /**
   * Pauses the scene behind a modal, or resumes it.
   * @param paused True while a modal is open.
   */
  setPaused(paused: boolean): void {
    this.call({ kind: 'call', method: 'setPaused', args: [paused] })
  }

  /**
   * Turns reduced motion on or off.
   * @param reduced True for reduced motion.
   */
  setReduced(reduced: boolean): void {
    this.call({ kind: 'call', method: 'setReduced', args: [reduced] })
  }

  /**
   * Follows the theme.
   * @param night True for the dark theme.
   */
  setNight(night: boolean): void {
    this.call({ kind: 'call', method: 'setNight', args: [night] })
  }

  /** Stops the scene and lets go of the page. */
  destroy(): void {
    this.destroyed = true
    this.resizeObserver.disconnect()
    this.intersectionObserver.disconnect()
    document.removeEventListener('visibilitychange', this.onVisibility)
    this.engine?.destroy()
    this.worker?.terminate()
  }

  /**
   * Loads the engine on the main thread, for browsers with no OffscreenCanvas, and replays the calls made meanwhile.
   * @param engineOptions What the engine needs.
   */
  private async loadEngine(engineOptions: WorkerStart['options']): Promise<void> {
    const { SceneEngine } = await import('./engine')
    if (this.destroyed) return
    this.engine = new SceneEngine(this.canvas, { ...engineOptions, onStatus: this.options.onStatus, onMotion: this.options.onMotion })
    for (const call of this.waiting.splice(0)) this.call(call)
  }

  /**
   * Sends one call to the engine, wherever it runs.
   * @param call The method and its arguments.
   */
  private call(call: EngineCall): void {
    if (this.destroyed) return
    if (this.worker) this.worker.postMessage(call satisfies WorkerMessage)
    else if (this.engine) runCall(this.engine, call)
    else this.waiting.push(call)
  }

  /** Measures the box and what covers it, and gives the size to the engine. */
  private resize(): void {
    const size: SceneSize = {
      width: this.canvas.clientWidth,
      height: this.canvas.clientHeight,
      pixelRatio: Math.min(2, window.devicePixelRatio || 1),
      ...this.options.measure(),
    }
    this.call({ kind: 'call', method: 'resize', args: [size] })
  }

  /** The scene can be seen when it is in view and the tab is shown. */
  private showVisibility(): void {
    this.call({ kind: 'call', method: 'setVisible', args: [this.inView && document.visibilityState !== 'hidden'] })
  }
}

/**
 * A plain copy of a stop, so the worker can receive it: the page's stops are reactive proxies, which cannot be cloned
 * for a worker, and a copy through JSON would turn the end of a running period (Infinity) into null.
 * @param stop The stop.
 * @returns Its copy.
 */
function plainStop(stop: SceneStop): SceneStop {
  return { ...stop, months: stop.months ? [stop.months[0], stop.months[1]] : null }
}

/**
 * Runs one call on the engine.
 * @param engine The engine.
 * @param call The method and its arguments.
 */
export function runCall(engine: SceneEngine, call: EngineCall): void {
  // The union of calls is checked where it is built; here every method takes its own arguments.
  ;(engine[call.method] as (...values: unknown[]) => void).apply(engine, call.args)
}
