/**
 * Raises the wave before the page changes (Spec 02) and holds the navigation until it hides the screen. A global
 * middleware, because these run before the one of Nuxt i18n: the words of the old page would change in plain sight.
 * An anchor or a dialog is not a change of page. The private area and the pages to print have no wave.
 */
export default defineNuxtRouteMiddleware(async (to, from) => {
  if (import.meta.server || useNuxtApp().isHydrating || to.path === from.path) return
  if (isStandalonePage(to.path) || isStandalonePage(from.path)) return
  if (motionReduced() || document.hidden || useSwipedBack().value) return
  // The code of the next page loads while the wave rises.
  void preloadRouteComponents(to)
  await usePageWave().raise()
})
