import type { RouterConfig } from 'nuxt/schema'

// One page with modals in the query (Spec 02): a change of query alone (a modal opening or closing)
// never moves the page, even when the URL keeps a section anchor. Otherwise: the saved position
// on Back / Forward, then the anchor, then the top, as Nuxt does by default; the first load keeps the browser's own.
export default <RouterConfig>{
  /**
   * Where the page goes after a navigation.
   * @param to The new route.
   * @param from The previous route.
   * @param savedPosition The position saved for Back and Forward, if any.
   * @returns The position to scroll to, or false to stay.
   */
  scrollBehavior(to, from, savedPosition) {
    // The first navigation keeps the browser's own position: it has already jumped to the address's anchor, which
    // the server never sees, so the route rendered first has none (issue 128).
    if (!from.matched.length) return false
    if (to.path === from.path && to.hash === from.hash) return false
    // Anchors land under the sticky header: the offset is the html scroll-padding-top.
    /**
     * Where the page goes: the saved position, the anchor or the top.
     * @returns The position to scroll to.
     */
    const position = () => savedPosition ?? (to.hash ? { el: to.hash, top: Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0 } : { top: 0 })
    if (to.path === from.path) return position()
    // Another page: its sections and its height exist only once it is drawn, as Nuxt's own behaviour waits for.
    return new Promise((resolve) => {
      useNuxtApp().hooks.hookOnce('page:finish', () => {
        requestAnimationFrame(() => resolve(position()))
      })
    })
  },
}
