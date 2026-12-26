import type { ApplicationStatus } from '#shared/admin/applicationRows'
import type { StatusUndoInput } from '#shared/admin/applications'

/**
 * Changes the status of an application and offers to take it back (Spec 28, “Statuses”).
 * @param reload Reads the screen again, after the change and after it is taken back.
 * @returns What sends a change.
 */
export function useStatusMark(reload: () => unknown) {
  const { t } = useI18n()
  const { request } = useAdminArea()
  const { show } = useAdminToast()

  /**
   * Sends a change of status, then says it with “Annuler”.
   * @param id The application.
   * @param body The status and what goes with it.
   */
  async function mark(id: string, body: { status: ApplicationStatus } & Record<string, unknown>) {
    const path = `applications/${encodeURIComponent(id)}/status`
    const { undo } = await request<{ undo: StatusUndoInput }>(path, { method: 'POST', body })
    show({
      text: t('admin.applications.marked', { status: t(`admin.applications.status.${body.status}`) }),
      undo: async () => {
        await request(`${path}/undo`, { method: 'POST', body: { ...undo } })
        await reload()
      },
    })
    await reload()
  }
  return { mark }
}
