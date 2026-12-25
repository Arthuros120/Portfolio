import { cvPath, mainCv } from '#shared/cv/files'

/**
 * Whether the site offers its CV (Spec 16). Read alone, as `useContentData` reads a whole file: the rest of `cv.yaml`
 * is for the printed CVs, and would travel in the payload of every page.
 * @returns The async data: null before it is there.
 */
export function useCvOffer() {
  return useAsyncData('cv-offer', () => (import.meta.server ? queryCollection('cv').select('offered').first() : Promise.resolve(null)), {
    getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  })
}

/**
 * The CV download in the visitor's language (Spec 16): the one-page file in the style of the site, generated at build
 * (Spec 23).
 * @returns The CV as a computed, or null before the content is there and while no CV is offered.
 */
export function useCv() {
  const { t } = useI18n()
  const language = useLang()
  const { data: offer } = useCvOffer()
  return computed(() => {
    if (!offer.value?.offered) return null
    const file = mainCv(language.value)
    const details = 'PDF'
    return {
      file: cvPath(file),
      /** What a download is saved as: the site's own name for the file. */
      fileName: file.fileName,
      details,
      label: t('cv.label', { details }),
    }
  })
}
