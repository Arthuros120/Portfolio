import { NavigationFailureType, isNavigationFailure } from 'vue-router'

/**
 * Lowers the wave of a page change (Spec 02) once the new page is on the screen, or once it is known that none will
 * come. app/middleware/page-wave.global.ts raises it.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const { lower } = usePageWave()
  const swipedBack = useSwipedBack()
  const router = useRouter()

  /** Lowers the wave after the new page has been painted, so the work of mounting it stays hidden and does not cut the fall. */
  function reveal() {
    requestAnimationFrame(() => requestAnimationFrame(lower))
  }

  nuxtApp.hook('page:finish', reveal)
  nuxtApp.hook('app:error', reveal)
  router.onError(lower)
  router.afterEach((_to, _from, failure) => {
    swipedBack.value = false
    // Cancelled means that another navigation took over: the wave is now its own.
    if (failure && !isNavigationFailure(failure, NavigationFailureType.cancelled)) lower()
  })
  // Capture phase: before the router reads the same event.
  addEventListener('popstate', (event: PopStateEvent) => {
    swipedBack.value = event.hasUAVisualTransition ?? false
  }, { capture: true })
})
