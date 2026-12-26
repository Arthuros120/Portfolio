/** What the line at the bottom of the screen says after an action, with what takes the action back. */
export interface AdminToast {
  text: string
  /** It says that something was not done. */
  hasFailed?: boolean
  /** Takes the action back; without it the line only tells. */
  undo?: () => Promise<void>
}

// One line for the whole area (see useAdminArea.ts on why a state outside of a component is safe here).
const toast = shallowRef<AdminToast | null>(null)

/**
 * The line that confirms an action and offers “Annuler” (ergonomics of 2026-12-26): what is done at once can be taken
 * back, so that nothing but a deletion asks before.
 * @returns The line shown, what shows one and what removes it.
 */
export function useAdminToast() {
  /**
   * Shows a line, in place of the one before.
   * @param next What it says and takes back.
   */
  const show = (next: AdminToast) => {
    toast.value = next
  }
  /** Removes the line. */
  const dismiss = () => {
    toast.value = null
  }
  return { toast: readonly(toast), show, dismiss }
}
