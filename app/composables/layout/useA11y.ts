/**
 * Accessibility panel settings (Spec 13), kept in localStorage like the theme (Spec 17: no cookie)
 * and applied as classes on <html>. The head script in config/inlineScripts.ts applies them before first
 * paint; this composable keeps them in step afterwards.
 */
export interface A11ySettings {
  dys: boolean
  size: 0 | 1 | 2
  hc: boolean
  /** null: follow the system setting. */
  rm: boolean | null
}

export const A11Y_KEY = 'a11y'
const defaults: A11ySettings = { dys: false, size: 0, hc: false, rm: null }

/**
 * Applies the settings as classes on <html>, with the same logic as the head script.
 * @param settings The visitor's accessibility settings.
 */
export function applyA11y(settings: A11ySettings) {
  const classes = document.documentElement.classList
  classes.toggle('dys', settings.dys)
  classes.toggle('fs1', settings.size === 1)
  classes.toggle('fs2', settings.size === 2)
  classes.toggle('hc', settings.hc)
  classes.toggle('reduce-motion', settings.rm === true)
}

/**
 * Reads the settings the visitor stored. Once for the whole app, from app.vue: this file then comes with the entry, not
 * in a request of its own (issue 231).
 */
export function useStoredA11y() {
  const settings = useState<A11ySettings>('a11y', () => ({ ...defaults }))
  onMounted(() => {
    try {
      settings.value = { ...defaults, ...JSON.parse(localStorage.getItem(A11Y_KEY) ?? '{}') }
    }
    catch {
      settings.value = { ...defaults }
    }
  })
}

/**
 * The accessibility settings, read from localStorage by `useStoredA11y`, with the actions of the panel.
 * @returns The settings, whether motion is reduced, and `set` and `reset`.
 */
export function useA11y() {
  const settings = useState<A11ySettings>('a11y', () => ({ ...defaults }))
  const systemReduced = ref(false)

  onMounted(() => {
    const motionQuery = matchMedia('(prefers-reduced-motion: reduce)')
    systemReduced.value = motionQuery.matches
    motionQuery.addEventListener('change', event => (systemReduced.value = event.matches))
  })

  /**
   * Changes some settings, stores them and applies them at once.
   * @param patch The settings to change.
   */
  function set(patch: Partial<A11ySettings>) {
    settings.value = { ...settings.value, ...patch }
    localStorage.setItem(A11Y_KEY, JSON.stringify(settings.value))
    applyA11y(settings.value)
  }

  /** Forgets every setting and goes back to the defaults. */
  function reset() {
    settings.value = { ...defaults }
    localStorage.removeItem(A11Y_KEY)
    applyA11y(settings.value)
  }

  /** The toggle mirrors the system setting until the visitor chooses. */
  const reduced = computed(() => settings.value.rm ?? systemReduced.value)

  return { settings, reduced, set, reset }
}
