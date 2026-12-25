/** A column of `AdminTable`. */
export interface AdminColumn {
  /** Its name, which is also the slot that draws its cells. */
  key: string
  label: string
  /** Its share of the table, `27%`. */
  width?: string
  /** On a phone: the title of the card, or what stands at its right. The others go under, with their label. */
  card?: 'title' | 'aside'
  /** Its label is read aloud only. */
  isLabelHidden?: boolean
}
