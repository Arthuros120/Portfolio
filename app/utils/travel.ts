// The parts of the anchor travels (app/plugins/travel.client.ts) that hold no state: where a travel goes, how long it
// takes, and what moves on the page when it lands.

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
export function anchorTop(id: string): number | null {
  if (id === 'top') return 0
  const target = document.getElementById(id)
  if (!target) return null
  const max = document.documentElement.scrollHeight - innerHeight
  return Math.min(max, Math.max(0, target.getBoundingClientRect().top + scrollY - offset()))
}

/**
 * How long a travel takes: it grows with the distance, up to 2.4 s for a big travel and 0.9 s for the others.
 * @param distance The pixels to scroll, negative going up.
 * @param big Whether the sea rises and the boat crosses (Spec 02).
 * @returns The duration in milliseconds.
 */
export function travelDuration(distance: number, big: boolean): number {
  return Math.round(big ? Math.min(2400, 1100 + Math.abs(distance) * 0.3) : Math.min(900, 380 + Math.abs(distance) * 0.18))
}

/**
 * Cubic ease in and out.
 * @param progress Time elapsed, from 0 to 1.
 * @returns Distance covered, from 0 to 1.
 */
export const easeInOut = (progress: number) => (progress < 0.5 ? 4 * progress ** 3 : 1 - Math.pow(-2 * progress + 2, 3) / 2)

/**
 * Gives the focus to the title of the section where a travel lands, or to the page's content at the top.
 * @param id The anchor's id, or `top`.
 */
export function focusLanding(id: string) {
  const landing = id === 'top' ? document.getElementById('content') : document.querySelector<HTMLElement>(`#${CSS.escape(id)} :is(h2, h1)`) ?? document.getElementById(id)
  if (!landing) return
  if (!landing.matches('a, button, input, select, textarea, [tabindex]')) landing.setAttribute('tabindex', '-1')
  landing.focus({ preventScroll: true })
}

/**
 * Moves the contact port's boat (Spec 09). On the page, not through Vue: the contact section hydrates only when it is
 * used (Spec 18 TBT budget), and the travel must move its boat before that.
 * @param state Gone while the travel runs, sailing in when it lands, or back at its pontoon.
 */
export function dockBoat(state: 'away' | 'arriving' | 'moored') {
  const port = document.querySelector('#contact .port')
  port?.classList.toggle('port--away', state === 'away')
  port?.classList.toggle('port--arriving', state === 'arriving')
}

/**
 * At the contact, the boat sails into the port and moors; with reduced motion it is already there.
 */
export function moorBoat() {
  if (motionReduced()) {
    dockBoat('moored')
    return
  }
  dockBoat('away')
  // Two frames: the port must paint the boat gone before the arrival starts, or the animation does not restart.
  requestAnimationFrame(() => requestAnimationFrame(() => dockBoat('arriving')))
}
