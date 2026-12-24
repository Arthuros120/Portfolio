/**
 * Whether motion is reduced right now, by the system or by the accessibility panel (Spec 13). In a component that must
 * follow the setting, use `useA11y` instead.
 * @returns True when nothing may move by itself.
 */
export function motionReduced(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion')
}
