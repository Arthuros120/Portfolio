/**
 * Accessibility panel settings (Spec 13), kept in localStorage like the theme (Spec 17: no cookie)
 * and applied as classes on <html>. The head script in nuxt.config.ts applies them before first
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

/** The same logic as the head script, for the browser. */
export function applyA11y(s: A11ySettings) {
  const c = document.documentElement.classList
  c.toggle('dys', s.dys)
  c.toggle('fs1', s.size === 1)
  c.toggle('fs2', s.size === 2)
  c.toggle('hc', s.hc)
  c.toggle('reduce-motion', s.rm === true)
}

export function useA11y() {
  const settings = useState<A11ySettings>('a11y', () => ({ ...defaults }))
  const systemReduced = ref(false)

  onMounted(() => {
    try {
      settings.value = { ...defaults, ...JSON.parse(localStorage.getItem(A11Y_KEY) ?? '{}') }
    }
    catch {
      settings.value = { ...defaults }
    }
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    systemReduced.value = mq.matches
    mq.addEventListener('change', e => (systemReduced.value = e.matches))
  })

  function set(patch: Partial<A11ySettings>) {
    settings.value = { ...settings.value, ...patch }
    localStorage.setItem(A11Y_KEY, JSON.stringify(settings.value))
    applyA11y(settings.value)
  }

  function reset() {
    settings.value = { ...defaults }
    localStorage.removeItem(A11Y_KEY)
    applyA11y(settings.value)
  }

  /** The toggle mirrors the system setting until the visitor chooses. */
  const reduced = computed(() => settings.value.rm ?? systemReduced.value)

  return { settings, reduced, set, reset }
}
