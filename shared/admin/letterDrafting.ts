// The first draft of a letter by a language model (Spec 26): what its dialog and its route share.

/** How many drafts a day he can ask for, failed ones included: each may be billed. */
export const DAILY_DRAFT_CAP = 20

/** The most characters of an offer sent to the model. */
export const OFFER_BOUND = 20_000

/** Why no draft was written; the letter is then as it was. */
export type DraftRefusal
  /** The cap of the day is reached. */
  = | 'cap'
  /** The letter has changed since it was read. */
    | 'stale'
  /** The model refused, was cut, was too slow, or could not be reached. */
    | 'failed'

/** What the dialog opens with. */
export interface LetterDrafting {
  /** The text of the offer kept on the application; empty without one. */
  offer: string
  /** The drafts already asked for today. */
  today: number
}
