/**
 * Follows the scroll without reading the page's layout at each frame (Spec 18, #225). Positions are measured when the
 * page may have moved (its size, the window, another page or locale); while it only scrolls, `scrollY` is the only input.
 * @param measure Reads the positions in the page. Returns false when what it follows is not on the page: it is then
 * asked again at the next frame, as a page may arrive after its route.
 * @param update Applies the scroll position to the last measures, once per animation frame at most.
 */
export function useScrollFrame(measure: () => boolean, update: () => void) {
  let frame = 0
  let measured = false
  let observer: ResizeObserver | undefined

  /** One animation frame: measures if the page may have moved, then updates. */
  function tick() {
    frame = 0
    if (!measured) measured = measure()
    update()
  }

  /** Asks for one tick on the next animation frame, however many events come. */
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(tick)
  }

  /** Asks for new measures on the next animation frame. */
  const remeasure = () => {
    measured = false
    schedule()
  }

  onMounted(() => {
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', remeasure)
    observer = new ResizeObserver(remeasure)
    observer.observe(document.body)
    schedule()
  })
  onBeforeUnmount(() => {
    removeEventListener('scroll', schedule)
    removeEventListener('resize', remeasure)
    observer?.disconnect()
    cancelAnimationFrame(frame)
  })
  // A new page or locale brings other elements, sometimes in a page of the same size.
  const router = useRouter()
  onBeforeUnmount(router.afterEach(() => nextTick(remeasure)))
  onBeforeUnmount(useNuxtApp().hook('page:finish', () => nextTick(remeasure)))
}
