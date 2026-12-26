import { letterWords } from '#shared/admin/letterDocument'
import type { LetterDraft, LetterStanding, OpenedLetter } from '#shared/admin/letterRows'
import { letterSubject } from '#shared/admin/letterStart'

/** How long after the last key a letter is saved, in milliseconds. */
const SAVE_DELAY = 600

/** How long after a failure it is saved again by itself, in milliseconds. */
const RETRY_DELAY = 10_000

/**
 * Holds the letter he writes: it is saved as he types, and what could not be saved stays in the fields and leaves again
 * by itself, or when the connection is back (Spec 26).
 * @param letter What the editor opened with.
 * @returns The draft, where the letter stands, whether its last save failed or it changed elsewhere, and what saves it at once or gives it up.
 */
export function useLetterEditor(letter: OpenedLetter) {
  const { request } = useAdminArea()
  const { style, language, subject, greeting, closing } = letter
  const draft = reactive<LetterDraft>({ style, language, subject, greeting, paragraphs: [...letter.paragraphs], closing })
  const standing = shallowRef<LetterStanding>(letter)
  const hasFailed = ref(false)
  /** Changed since it was read here: only a new reading can go on. */
  const isStale = ref(false)
  /** The text of a save that got no answer: it may be the one the server holds. */
  let unanswered: LetterDraft | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let saving: Promise<void> | undefined
  let isChanged = false

  /**
   * Tells a letter changed elsewhere from a save that went through while its answer was lost.
   * @param sent The text of that save.
   * @returns Whether the server holds that very text, now taken as the last one read.
   */
  async function isOwnSave(sent: LetterDraft): Promise<boolean> {
    const held = await request<OpenedLetter>(`letters/${letter.id}`)
    const isSame = (Object.keys(sent) as (keyof LetterDraft)[]).every(field => JSON.stringify(held[field]) === JSON.stringify(sent[field]))
    if (isSame) standing.value = held
    return isSame
  }

  /**
   * Saves the letter as it is now; what is typed meanwhile is saved after.
   * @returns Once it is saved; it throws when the save fails.
   */
  async function saveOnce(): Promise<void> {
    isChanged = false
    const sent = { ...draft, paragraphs: [...draft.paragraphs] }
    /**
     * Sends it, over the last change read.
     * @returns Where the letter stands then.
     */
    const send = () => request<LetterStanding>(`letters/${letter.id}`, { method: 'PUT', body: { ...sent, readAt: standing.value.updatedAt } })
    try {
      standing.value = await send().catch(async (error: { status?: number }) => {
        if (error.status === 409 && unanswered && await isOwnSave(unanswered)) return send()
        throw error
      })
      unanswered = undefined
      hasFailed.value = false
    }
    catch (error) {
      isChanged = true
      hasFailed.value = true
      const { status = 0 } = error as { status?: number }
      if (status === 409) isStale.value = true
      if (!status || status >= 500) unanswered = sent
      // Again by itself only when the site did not answer, or asked to wait: a refusal, or a passkey dialog he closed,
      // would come back.
      if (!(error instanceof PasskeyDismissed) && (!status || status >= 500 || status === 429)) schedule(RETRY_DELAY)
      throw error
    }
  }

  /**
   * Saves what is not saved yet, one request at a time so that the last text is the one kept.
   * @returns Once all of it is saved; it throws when a save fails.
   */
  async function flush(): Promise<void> {
    clearTimeout(timer)
    if (isStale.value) throw new Error('This letter has changed elsewhere')
    while (saving || isChanged) {
      saving ??= saveOnce().finally(() => (saving = undefined))
      await saving
    }
  }

  /**
   * Saves now; a failure is said on the screen rather than here.
   * @returns Nothing: the caller has nothing to wait for.
   */
  const save = () => void flush().catch(() => {})

  /**
   * Saves when the connection is back. A save that left before may still be failing: it is waited for, since joining it
   * would fail with it.
   * @returns Once the save has left.
   */
  async function resume(): Promise<void> {
    await saving?.catch(() => {})
    save()
  }

  /**
   * Saves later.
   * @param delay In how long, in milliseconds.
   */
  function schedule(delay: number) {
    clearTimeout(timer)
    timer = setTimeout(save, delay)
  }

  /** Gives up what is not saved, for a letter that is deleted. */
  function discard() {
    isChanged = false
    clearTimeout(timer)
  }

  watch(draft, () => {
    isChanged = true
    schedule(SAVE_DELAY)
  })
  // The other language brings its own subject and formulas, unless he wrote his; the paragraphs are his to translate.
  watch(() => draft.language, (chosen, before) => {
    const [old, own] = [letterWords(before), letterWords(chosen)]
    if (draft.subject === letterSubject(letter, before)) draft.subject = letterSubject(letter, chosen)
    if (draft.greeting === old.greeting) draft.greeting = own.greeting
    if (draft.closing === old.closing) draft.closing = own.closing
  })

  /**
   * Has the browser ask before it closes a page whose text is not saved.
   * @param event The closing.
   */
  function holdPage(event: BeforeUnloadEvent) {
    if (isChanged || saving) event.preventDefault()
  }
  // Another screen of the area waits for the text, and does not open while it cannot be saved; a letter deleted elsewhere
  // has nothing left to save.
  const release = useRouter().beforeEach(async () => flush().then(() => true, (error: { status?: number }) => error.status === 404))
  onMounted(() => {
    addEventListener('beforeunload', holdPage)
    addEventListener('online', resume)
  })
  onBeforeUnmount(() => {
    release()
    removeEventListener('beforeunload', holdPage)
    removeEventListener('online', resume)
    clearTimeout(timer)
  })
  return { draft, standing, hasFailed, isStale, flush, save, discard }
}
