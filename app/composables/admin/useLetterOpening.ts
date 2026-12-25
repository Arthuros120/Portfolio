/**
 * Opens the letter of an application from another screen, and creates it first when there is none (Specs 26 and 28).
 * @param target The application and its letter, once they are read.
 * @returns What opens it, whether it is opening, and whether that failed.
 */
export function useLetterOpening(target: () => { id: string, letterId?: string | null } | null | undefined) {
  const { request } = useAdminArea()
  const isOpening = ref(false)
  const hasOpeningFailed = ref(false)

  /** Opens the letter. */
  async function openLetter(): Promise<void> {
    const application = target()
    if (!application || isOpening.value) return
    isOpening.value = true
    hasOpeningFailed.value = false
    try {
      const id = application.letterId ?? (await request<{ id: string }>('letters', { method: 'POST', body: { applicationId: application.id } })).id
      await navigateTo(`/admin/lettres/${id}`)
    }
    catch {
      hasOpeningFailed.value = true
    }
    isOpening.value = false
  }
  return { isOpening, hasOpeningFailed, openLetter }
}
