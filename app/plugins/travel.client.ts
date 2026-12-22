/**
 * Anchor navigation (Spec 02, mockup board Main `travel`). Every same-page anchor scrolls in the
 * page instead of jumping; Contact and the returns to the scene (top, `#path`) are the "big" travels that raise the
 * sea and send the boat across (TripLayer). Duration follows the distance (1.1 to 2.4 s for a big
 * travel). Links stay real anchors: without JavaScript they jump. Focus lands where the travel ends,
 * the hash is written at the end. A wheel or a touch hands the page back; a second activation or
 * Esc ends the travel at once. Reduced motion: instant jump, same focus rule.
 */
export default defineNuxtPlugin(() => {
  const router = useRouter()
  const trip = useTrip()
  let frame = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let finish: (() => void) | null = null

  /**
   * Whether motion is reduced, by the system or by the accessibility panel (Spec 13).
   * @returns True when travels must jump.
   */
  const reduced = () =>
    matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion')
  /**
   * The height kept free under the sticky header, read from the CSS (Spec 02).
   * @returns The scroll padding in pixels.
   */
  const offset = () => Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0

  /**
   * Where the page must scroll to reach an anchor.
   * @param id The anchor's id, or `top`.
   * @returns The scroll position in pixels, or null when the anchor is not on the page.
   */
  function targetOf(id: string) {
    if (id === 'top') return 0
    const target = document.getElementById(id)
    if (!target) return null
    const max = document.documentElement.scrollHeight - innerHeight
    return Math.min(max, Math.max(0, target.getBoundingClientRect().top + scrollY - offset()))
  }

  /**
   * Ends a travel: focus goes to the section's title, then the hash is written.
   * @param id The anchor's id, or `top`.
   */
  function land(id: string) {
    const landing = id === 'top' ? document.getElementById('content') : document.querySelector<HTMLElement>(`#${CSS.escape(id)} :is(h2, h1)`) ?? document.getElementById(id)
    if (landing) {
      if (!landing.matches('a, button, input, select, textarea, [tabindex]')) landing.setAttribute('tabindex', '-1')
      landing.focus({ preventScroll: true })
    }
    if (id === 'contact') moor()
    const route = router.currentRoute.value
    const hash = id === 'top' ? '' : `#${id}`
    if (route.hash !== hash) router.push({ query: route.query, hash })
  }

  /**
   * Moves the contact port's boat (Spec 09). On the page, not through Vue: the contact section hydrates only when it is
   * used (Spec 18 TBT budget), and the travel must move its boat before that.
   * @param state Gone while the travel runs, sailing in when it lands, or back at its pontoon.
   */
  function dock(state: 'away' | 'arriving' | 'moored') {
    const port = document.querySelector('#contact .port')
    port?.classList.toggle('port--away', state === 'away')
    port?.classList.toggle('port--arriving', state === 'arriving')
  }

  /**
   * At the contact, the boat sails into the port and moors; with reduced motion it is already there.
   */
  function moor() {
    if (reduced()) {
      dock('moored')
      return
    }
    dock('away')
    // Two frames: the port must paint the boat gone before the arrival starts, or the animation does not restart.
    requestAnimationFrame(() => requestAnimationFrame(() => dock('arriving')))
  }

  /**
   * Stops the running travel.
   * @param complete True to jump to its end and land; false to leave the page where it is.
   */
  function stop(complete: boolean) {
    cancelAnimationFrame(frame)
    frame = 0
    const done = finish
    finish = null
    if (complete && done) {
      done()
      return
    }
    if (trip.value) trip.value = null
    // A travel to the contact handed back halfway: the boat waits at its pontoon.
    if (document.querySelector('#contact .port--away')) dock('moored')
  }

  /**
   * Scrolls to an anchor, with the sea crossing for the big travels.
   * @param id The anchor's id, or `top`.
   */
  function travel(id: string) {
    const to = targetOf(id)
    if (to == null) return
    stop(false)
    clearTimeout(timer)
    const from = scrollY
    const distance = to - from
    // The mockup's big travels: to the contact, and back up to the scene (the logo, Parcours, the floating return).
    const big = id === 'contact' || id === 'top' || id === 'path'
    if (reduced() || Math.abs(distance) < 12) {
      scrollTo({ top: to, behavior: 'instant' })
      land(id)
      return
    }
    const duration = Math.round(big ? Math.min(2400, 1100 + Math.abs(distance) * 0.3) : Math.min(900, 380 + Math.abs(distance) * 0.18))
    const direction = distance > 0 ? 1 : -1
    /**
     * Cubic ease in and out.
     * @param progress Time elapsed, from 0 to 1.
     * @returns Distance covered, from 0 to 1.
     */
    const ease = (progress: number) => (progress < 0.5 ? 4 * progress ** 3 : 1 - Math.pow(-2 * progress + 2, 3) / 2)
    const start = performance.now()
    if (big) trip.value = { direction, duration }
    // The boat leaves the port while the page sails to it, and comes in when the travel lands.
    if (id === 'contact') dock('away')
    /** Jumps to the end, lands, and lowers the sea of a big travel. */
    finish = () => {
      scrollTo({ top: to, behavior: 'instant' })
      land(id)
      if (big) {
        trip.value = { direction, duration, out: true }
        timer = setTimeout(() => (trip.value = null), 420)
      }
    }
    /**
     * One frame of the travel.
     * @param now The frame's time, from requestAnimationFrame.
     */
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      scrollTo({ top: from + distance * ease(progress), behavior: 'instant' })
      if (progress < 1) frame = requestAnimationFrame(step)
      else stop(true)
    }
    frame = requestAnimationFrame(step)
  }

  // Capture phase: runs before NuxtLink, whose own navigation then sees the event as handled.
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = (event.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null
    if (!link) return
    const id = decodeURIComponent(link.hash.slice(1)) || 'top'
    if (id === 'content') return // the skip link keeps the browser's own behaviour
    event.preventDefault()
    if (frame) return stop(true)
    travel(id)
  }, { capture: true })

  /** A wheel or a touch hands the page back to the visitor. */
  const handBack = () => {
    if (frame) stop(false)
  }
  addEventListener('wheel', handBack, { passive: true })
  addEventListener('touchstart', handBack, { passive: true })
  addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape' && frame) stop(true)
  })
})
