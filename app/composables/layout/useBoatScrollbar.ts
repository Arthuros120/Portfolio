import type { HeaderDock } from './useHeaderDock'

/** A press that moves less than this is a click on the line, not a pull. */
const PULL = 4

/**
 * The docked boat as the page's scrollbar (Spec 25): pulled along its line it takes the page with it, at once; a click
 * on the line sends the page there. The pointer handlers only note the place asked, in pixels: one scroll is written per
 * frame at most, and nothing is read from the layout.
 * @param dock The docked line.
 * @returns Whether the boat is held, and the handlers of the line.
 */
export function useBoatScrollbar(dock: HeaderDock) {
  const held = ref(false)
  let pointer: { id: number, start: number, offset: number, isOnBoat: boolean } | null = null
  let place = 0
  let frame = 0
  let arrival: AbortController | null = null

  /** Follows the hand at each frame while the boat is held: the page may also grow under it as its parts are drawn. */
  function follow() {
    const top = dock.scrollAt(place)
    // The browser rounds the position it is given: less than a pixel away, there is nothing to write.
    if (Math.abs(top - scrollY) >= 1) scrollTo({ top, behavior: 'instant' })
    frame = requestAnimationFrame(follow)
  }

  /** Lets the boat go: the page stays where it is. */
  function release() {
    pointer = null
    held.value = false
    cancelAnimationFrame(frame)
  }

  /**
   * Sends the page to a place of the line. The parts of the page drawn on the way may change its length, so the end
   * of the move is checked once, unless the visitor has taken the page elsewhere meanwhile.
   * @param target The place on the screen.
   */
  function sail(target: number) {
    const top = dock.scrollAt(target)
    const isInstant = motionReduced()
    scrollTo({ top, behavior: isInstant ? 'instant' : 'smooth' })
    if (isInstant) return
    arrival = new AbortController()
    addEventListener('scrollend', () => {
      if (Math.abs(scrollY - top) < 2) scrollTo({ top: dock.scrollAt(target), behavior: 'instant' })
    }, { once: true, signal: arrival.signal })
  }

  /**
   * Notes a press. The distance to the boat is kept, so that grabbing it never moves the page.
   * @param event The press.
   */
  function press(event: PointerEvent) {
    if (pointer || !event.isPrimary || event.button !== 0) return
    (event.currentTarget as Element).setPointerCapture(event.pointerId)
    // A move still ending would bring the page back to the place asked before.
    arrival?.abort()
    // Read now: once captured, every event names the line as its target.
    const isOnBoat = (event.target as Element).matches('.boat-scrollbar__boat')
    pointer = { id: event.pointerId, start: event.clientX, offset: dock.boatAt(scrollY) - event.clientX, isOnBoat }
  }

  /**
   * Pulls the boat once the press has moved.
   * @param event The move.
   */
  function pull(event: PointerEvent) {
    if (event.pointerId !== pointer?.id) return
    if (!held.value && Math.abs(event.clientX - pointer.start) < PULL) return
    place = event.clientX + pointer.offset
    if (held.value) return
    held.value = true
    frame = requestAnimationFrame(follow)
  }

  /**
   * Ends the press: a pull leaves the page where the last frame put it, a click on the line sends it there.
   * @param event The release.
   */
  function drop(event: PointerEvent) {
    if (event.pointerId !== pointer?.id) return
    const isClick = !held.value && !pointer.isOnBoat
    // The last move may not have had its frame yet.
    if (held.value) scrollTo({ top: dock.scrollAt(place), behavior: 'instant' })
    release()
    if (isClick) sail(event.clientX)
  }

  onBeforeUnmount(() => {
    release()
    arrival?.abort()
  })
  return { held, press, pull, drop, release }
}
