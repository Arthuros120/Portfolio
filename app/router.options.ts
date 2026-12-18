import type { RouterConfig } from 'nuxt/schema'

// One page with modals in the query (Spec 02): a change of query alone (a modal opening or closing)
// never moves the page, even when the URL keeps a section anchor. Otherwise: the saved position
// on Back / Forward, then the anchor, then the top, as Nuxt does by default.
export default <RouterConfig>{
  /**
   * Where the page goes after a navigation.
   * @param to The new route.
   * @param from The previous route.
   * @param savedPosition The position saved for Back and Forward, if any.
   * @returns The position to scroll to, or false to stay.
   */
  scrollBehavior(to, from, savedPosition) {
    if (to.path === from.path && to.hash === from.hash) return false
    if (savedPosition) return savedPosition
    // Anchors land under the sticky header: the offset is the html scroll-padding-top.
    if (to.hash) return { el: to.hash, top: Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0 }
    return { top: 0 }
  },
}
