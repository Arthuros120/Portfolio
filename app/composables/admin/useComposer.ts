import { mainCv } from '#shared/cv/files'
import type { CvFileId } from '#shared/cv/files'
import type { Composer, MailDraft, MailPreview, MailRefusal } from '#shared/admin/mails'

/** What a save or a sending is refused for: a reason of the server, or its mail server that failed. */
export type ComposerRefusal = MailRefusal | 'provider'

/**
 * Reads in an error why an e-mail was refused.
 * @param error What the request threw.
 * @returns The reason, or null for any other failure.
 */
export function refusalOf(error: unknown): MailRefusal | null {
  const { status, data } = error as { status?: number, data?: { data?: { reason?: MailRefusal } } }
  return status === 409 ? data?.data?.reason ?? null : null
}

/** How long after the last key a draft is saved and drawn again, in milliseconds. */
const SAVE_DELAY = 600

/**
 * Holds the e-mail he writes: its draft is saved as he types, and each save brings back the e-mail as it would leave
 * (Spec 22).
 * @param composer What the screen opened with.
 * @param contactId The person he writes to.
 * @param reload Reads the screen again, when the e-mail is no longer a draft.
 * @returns The draft, what the server made of it, and what saves it at once.
 */
export function useComposer(composer: Composer, contactId: Ref<string>, reload: () => void) {
  const { request } = useAdminArea()
  const person = computed(() => composer.people.find(({ id }) => id === contactId.value)!)
  const mail = computed(() => composer.mails.find(mail => mail.contactId === contactId.value))
  const subjects = [composer.subjects.fr, composer.subjects.en].flatMap(byTemplate => Object.values(byTemplate))

  /**
   * Opens the draft of the person, or a new one for where the application stands.
   * @returns The draft.
   */
  function opened(): MailDraft {
    if (mail.value) {
      const { template, language, subject, preheader, message, brief, cvFile, metOn } = mail.value
      return { template, language, subject, preheader, message, brief, cvFile, metOn }
    }
    const { template } = composer
    const { language } = person.value
    return { template, language, subject: composer.subjects[language][template] ?? '', preheader: '', message: '', brief: true, cvFile: template === 'application' ? mainCv(language).id : null, metOn: null }
  }

  const draft = reactive(opened())
  const preview = shallowRef<MailPreview | null>(null)
  const hasFailed = ref(false)
  const refusal = ref<ComposerRefusal | null>(null)
  let timer: ReturnType<typeof setTimeout> | undefined
  let saving: Promise<void> | undefined
  let isChanged = true

  /**
   * Saves the draft as it is now; what is typed meanwhile is saved after.
   * @returns Once the preview is the one of the saved text; it throws when the save fails.
   */
  async function saveOnce(): Promise<void> {
    isChanged = false
    try {
      preview.value = await request<MailPreview>(`applications/${composer.application.id}/mail`, { method: 'PUT', body: { ...draft, contactId: contactId.value } })
      hasFailed.value = false
    }
    catch (error) {
      isChanged = true
      const reason = refusalOf(error)
      if (reason === 'already') return reload()
      if (reason) refusal.value = reason
      else hasFailed.value = !(error instanceof PasskeyDismissed)
      throw error
    }
  }

  /**
   * Saves what is not saved yet, one request at a time so that the last text is the one kept.
   * @returns Once the preview is the one of what is typed; it throws when a save fails.
   */
  async function flush(): Promise<void> {
    clearTimeout(timer)
    while (saving || isChanged) {
      saving ??= saveOnce().finally(() => (saving = undefined))
      await saving
    }
  }

  /**
   * Saves now, and says a failure under the message rather than here.
   * @returns Nothing: the caller has nothing to wait for.
   */
  const save = () => void flush().catch(() => {})

  watch(draft, () => {
    isChanged = true
    refusal.value = null
    clearTimeout(timer)
    timer = setTimeout(save, SAVE_DELAY)
  })
  // Another template or language brings its own subject, unless he wrote one, and the CV that goes with it.
  watch(() => [draft.template, draft.language] as const, ([template, language], [before]) => {
    if (!draft.subject.trim() || subjects.includes(draft.subject)) draft.subject = composer.subjects[language][template] ?? ''
    if (template !== before) draft.cvFile = template === 'application' ? mainCv(language).id : null
    else if (draft.cvFile) draft.cvFile = draft.cvFile.replace(/(?:fr|en)$/, language) as CvFileId
  })
  onMounted(save)
  // Leaving the screen before the delay is over loses nothing.
  onBeforeUnmount(() => {
    clearTimeout(timer)
    if (isChanged && preview.value) save()
  })
  return { person, draft, preview, hasFailed, refusal, flush, save }
}
