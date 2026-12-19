import damageAboard from './damage-aboard'
import dryDock from './dry-dock'
import lostBearings from './lost-bearings'
import restrictedWaters from './restricted-waters'
import type { PageBandArt } from './types'
import type { ErrorCode } from './errors'

// Apart from errors.ts: Nuxt bundles the error page with the app's entry, and the drawings must not weigh on every
// visit (Spec 18 script budget). Only ErrorBand.vue, loaded with the error, imports them.
/** Each error's drawing: the compass gone mad, the storm, the floats across the way, the boat ashore. */
export const ERROR_BANDS: Record<ErrorCode, PageBandArt> = {
  404: lostBearings,
  500: damageAboard,
  403: restrictedWaters,
  503: dryDock,
}
