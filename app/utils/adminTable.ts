/** A column of `AdminTable`. */
export interface AdminColumn {
  /** Its name, which is also the slot that draws its cells. */
  key: string
  label: string
  /** Its share of the table, `27%`. */
  width?: string
  /**
   * On a phone: the title of the card, what stands at its right, a line of its own under them, or nothing at all. The
   * others go under, with their label.
   */
  card?: 'title' | 'aside' | 'line' | 'hidden'
  /** Its label is read aloud only. */
  isLabelHidden?: boolean
}
