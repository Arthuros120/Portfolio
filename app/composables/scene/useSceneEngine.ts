// The host is small and joins the page's chunk: one request less (Spec 18); the engine itself loads in the worker.
import { SceneHost } from '~/scene/engine/host'
import type { SceneStop } from '~/scene/core/types/stops'
import type { SceneMotion, SceneStatus } from '~/scene/core/types/view'

/** What the scene's component gives its engine. */
export interface SceneEngineOptions {
  /** The stops of the voyage, read when the engine starts. */
  stops: () => SceneStop[]
  /** Whether motion is reduced (Spec 13). */
  reduced: Readonly<Ref<boolean>>
  /** The room the HTML layers take over the picture. */
  measure: () => { textZone: number, minimapBottom: number }
  /** Called each time the engine tells where the boat is. */
  onStatus: (status: SceneStatus) => void
  /** Called up to once per frame with what follows the picture: it is written on the elements, never in a ref. */
  onMotion: (motion: SceneMotion) => void
}

/**
 * Runs the scene's engine for as long as its component is mounted (Spec 04), in step with the theme, the reduced motion
 * and the modals.
 * @param canvas The canvas it draws on.
 * @param options What the component gives it.
 * @returns The boat's status, whether the first frame is drawn, and the actions on the boat.
 */
export function useSceneEngine(canvas: Readonly<Ref<HTMLCanvasElement | null>>, options: SceneEngineOptions) {
  const colorMode = useColorMode()
  const modalOpen = useAnyModalOpen()
  let engine: SceneHost | undefined
  // Where the boat is, for the page and its tests; the HTML layers of the scene read it too.
  const status = ref<SceneStatus>({ position: 0, target: 0, busy: false, portGone: false, boatBottom: 0, demo: false, demoX: 0, demoY: 0, used: false, speakers: '' })
  /** Whether the engine has drawn its first frame: until then the frame shows a skeleton of the sea (Spec 04). */
  const drawn = ref(false)

  /** Starts the engine in a worker, or on the page where the browser has no OffscreenCanvas. */
  function start() {
    if (!canvas.value) return
    engine = new SceneHost(canvas.value, {
      stops: options.stops(),
      position: 0,
      night: colorMode.value === 'dark',
      reduced: options.reduced.value,
      measure: options.measure,
      onStatus: (next) => {
        drawn.value = true
        status.value = next
        options.onStatus(next)
      },
      onMotion: options.onMotion,
    })
    engine.setPaused(modalOpen.value)
  }

  onMounted(() => {
    // The scene waits for an idle moment after the first paint: it must not delay what the first screen shows
    // (Spec 04, the identity text stays the LCP).
    if ('requestIdleCallback' in window) requestIdleCallback(() => start(), { timeout: 2000 })
    else setTimeout(start, 200)
  })
  onBeforeUnmount(() => engine?.destroy())

  watch(() => colorMode.value, mode => engine?.setNight(mode === 'dark'))
  watch(options.reduced, value => engine?.setReduced(value))
  // The scene pauses behind a modal (Spec 04).
  watch(modalOpen, open => engine?.setPaused(open))

  /**
   * Sails to a stop, passing every stop on the way.
   * @param index The stop.
   */
  function sailTo(index: number) {
    engine?.goTo(index)
  }

  /**
   * A gust from behind or a headwind: one step forward or back. The engine ignores it while the boat is under way.
   * @param direction 1 forward, -1 back.
   */
  function wind(direction: number) {
    engine?.wind(direction)
  }

  /**
   * Raises the wind where the visitor clicked in the picture.
   * @param x The click, from the left of the scene.
   * @param y The click, from its top.
   */
  function windAt(x: number, y: number) {
    engine?.windAt(x, y)
  }

  return { status, drawn, sailTo, wind, windAt }
}
