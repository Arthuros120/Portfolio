/**
 * Anchor navigation (Spec 02, mockup board Main `travel`). Every same-page anchor scrolls in the
 * page instead of jumping; Contact and the return to the top are the "big" travels that raise the
 * sea and send the boat across (TripLayer). Duration follows the distance (1.1 to 2.4 s for a big
 * travel). Links stay real anchors: without JavaScript they jump. Focus lands where the travel ends,
 * the hash is written at the end. A wheel or a touch hands the page back; a second activation or
 * Esc ends the travel at once. Reduced motion: instant jump, same focus rule.
 */
export default defineNuxtPlugin(() => {
  const router = useRouter()
  const trip = useTrip()
  let raf = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let finish: (() => void) | null = null

  const reduced = () =>
    matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion')
  const offset = () => Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0

  function targetOf(id: string) {
    if (id === 'top') return 0
    const el = document.getElementById(id)
    if (!el) return null
    const max = document.documentElement.scrollHeight - innerHeight
    return Math.min(max, Math.max(0, el.getBoundingClientRect().top + scrollY - offset()))
  }

  function land(id: string) {
    const el = id === 'top' ? document.getElementById('content') : document.querySelector<HTMLElement>(`#${CSS.escape(id)} :is(h2, h1)`) ?? document.getElementById(id)
    if (el) {
      if (!el.matches('a, button, input, select, textarea, [tabindex]')) el.setAttribute('tabindex', '-1')
      el.focus({ preventScroll: true })
    }
    const route = router.currentRoute.value
    const hash = id === 'top' ? '' : `#${id}`
    if (route.hash !== hash) router.push({ query: route.query, hash })
  }

  function stop(complete: boolean) {
    cancelAnimationFrame(raf)
    raf = 0
    const done = finish
    finish = null
    if (complete && done) done()
    else if (trip.value) trip.value = null
  }

  function travel(id: string) {
    const to = targetOf(id)
    if (to == null) return
    stop(false)
    clearTimeout(timer)
    const from = scrollY
    const dist = to - from
    const big = id === 'contact' || id === 'top'
    if (reduced() || Math.abs(dist) < 12) {
      scrollTo({ top: to, behavior: 'instant' })
      land(id)
      return
    }
    const T = Math.round(big ? Math.min(2400, 1100 + Math.abs(dist) * 0.3) : Math.min(900, 380 + Math.abs(dist) * 0.18))
    const dir = dist > 0 ? 1 : -1
    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
    const t0 = performance.now()
    if (big) trip.value = { dir, T }
    finish = () => {
      scrollTo({ top: to, behavior: 'instant' })
      land(id)
      if (big) {
        trip.value = { dir, T, out: true }
        timer = setTimeout(() => (trip.value = null), 420)
      }
    }
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / T)
      scrollTo({ top: from + dist * ease(k), behavior: 'instant' })
      if (k < 1) raf = requestAnimationFrame(step)
      else stop(true)
    }
    raf = requestAnimationFrame(step)
  }

  // Capture phase: runs before NuxtLink, whose own navigation then sees the event as handled.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null
    if (!a) return
    const id = decodeURIComponent(a.hash.slice(1)) || 'top'
    if (id === 'content') return // the skip link keeps the browser's own behaviour
    e.preventDefault()
    if (raf) return stop(true)
    travel(id)
  }, { capture: true })

  const handBack = () => raf && stop(false)
  addEventListener('wheel', handBack, { passive: true })
  addEventListener('touchstart', handBack, { passive: true })
  addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape' && raf) stop(true)
  })
})
