/**
 * Anchor navigation (Spec 02, mockup board Main `travel`). Every same-page anchor scrolls in the
 * page instead of jumping; Contact and the returns to the scene (top, `#path`) are the "big" travels that raise the
 * sea and send the boat across (TripLayer). Duration follows the distance (1.1 to 2.4 s for a big
 * travel). Links stay real anchors: without JavaScript they jump. Focus lands where the travel ends,
 * the hash is written at the end. A wheel or a touch hands the page back; a second activation or
 * Esc ends the travel at once. Reduced motion: instant jump, same focus rule.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  const trip = useTrip()
  let frame = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let finish: (() => void) | null = null

  /**
   * Ends a travel: focus goes to the section's title, then the hash is written.
   * @param id The anchor's id, or `top`.
   */
  function land(id: string) {
    focusLanding(id)
    if (id === 'contact') moorBoat()
    const route = router.currentRoute.value
    const hash = id === 'top' ? '' : `#${id}`
    if (route.hash !== hash) router.push({ query: route.query, hash })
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
    if (document.querySelector('#contact .port--away')) dockBoat('moored')
  }

  /**
   * Scrolls to an anchor, with the sea crossing for the big travels.
   * @param id The anchor's id, or `top`.
   */
  function travel(id: string) {
    const to = anchorTop(id)
    if (to == null) return
    stop(false)
    clearTimeout(timer)
    const from = scrollY
    const distance = to - from
    // The mockup's big travels: to the contact, and back up to the scene (the logo, Parcours, the floating return).
    const big = id === 'contact' || id === 'top' || id === 'path'
    if (motionReduced() || Math.abs(distance) < 12) {
      scrollTo({ top: to, behavior: 'instant' })
      land(id)
      return
    }
    const duration = travelDuration(distance, big)
    const direction = distance > 0 ? 1 : -1
    const start = performance.now()
    if (big) trip.value = { direction, duration }
    // The boat leaves the port while the page sails to it, and comes in when the travel lands.
    if (id === 'contact') dockBoat('away')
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
      scrollTo({ top: from + distance * easeInOut(progress), behavior: 'instant' })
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

  // Another page: the focus goes where the link led, as a travel does, or a screen reader would hear nothing of the
  // change. A change of language keeps its place.
  router.afterEach((to, from, failure) => {
    const isSamePage = nuxtApp.$routeBaseName(to) === nuxtApp.$routeBaseName(from)
    if (failure || nuxtApp.isHydrating || isSamePage || isStandalonePage(to.path)) return
    nuxtApp.hooks.hookOnce('page:finish', () => focusLanding(to.hash.slice(1) || 'top'))
  })

  /** A wheel or a touch hands the page back to the visitor. */
  const handBack = () => {
    if (frame) stop(false)
  }
  addEventListener('wheel', handBack, { passive: true })
  addEventListener('touchstart', handBack, { passive: true })
  // A mouse on the docked line pulls the page itself (Spec 25): the travel would fight it.
  addEventListener('pointerdown', (event) => {
    if ((event.target as Element | null)?.closest?.('.boat-scrollbar')) handBack()
  }, { passive: true })
  addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape' && frame) stop(true)
  })
})
