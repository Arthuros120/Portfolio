/**
 * The CV download in the visitor's language (Spec 16): its file, the label with format and size, the update date. The
 * size and the file's language come from the build (shared/content/cv.ts).
 * @returns The CV as a computed, or null before the content is there and while no CV is offered.
 */
export function useCv() {
  const { locale, t } = useI18n()
  const { data: cv } = useContentData('cv')
  return computed(() => {
    const lang = locale.value as 'fr' | 'en'
    const entry = cv.value?.[lang]
    if (!entry || cv.value?.offered === false) return null
    const parts = [entry.language && entry.language !== lang ? t('cv.pdfIn', { language: t(`cv.language.${entry.language}`) }) : 'PDF']
    if (entry.size) parts.push(new Intl.NumberFormat(lang, { style: 'unit', unit: 'kilobyte', maximumFractionDigits: 0 }).format(Math.max(1, Math.round(entry.size / 1000))))
    const details = parts.join(', ')
    const updated = /^\d/.test(entry.updated)
      ? new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(entry.updated))
      : null
    return {
      file: entry.file,
      /** What a download is saved as: the site's own name for the file. */
      fileName: entry.file.split('/').pop()!,
      details,
      label: t('cv.label', { details }),
      updated,
      updatedOn: updated && entry.updated,
    }
  })
}
