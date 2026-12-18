import type { RouterConfig } from 'nuxt/schema'

// One page with modals in the query (Spec 02): a change of query alone (a modal opening or closing)
// never moves the page, even when the URL keeps a section anchor. Otherwise: the saved position
// on Back / Forward, then the anchor, then the top, as Nuxt does by default.
export default <RouterConfig>{
  scrollBehavior(to, from, savedPosition) {
    if (to.path === from.path && to.hash === from.hash) return false
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash }
    return { top: 0 }
  },
}
