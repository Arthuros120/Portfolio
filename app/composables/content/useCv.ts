import { manifest } from '#cv-manifest'
import { CV_FILES, cvPath, mainCv, type CvFile } from '#shared/cv/files'

/**
 * Whether the site offers its CV (Spec 16), and what the build says of the files. Read alone, as `useContentData` reads
 * a whole file: the rest of `cv.yaml` is for the printed CVs, and would travel in the payload of every page.
 * @returns The async data: null before it is there.
 */
export function useCvOffer() {
  return useAsyncData('cv-offer', async () => {
    if (!import.meta.server) return null
    const offered = (await queryCollection('cv').select('offered').first())?.offered ?? false
    // A withdrawn CV is not named, not even in the data of the page.
    return offered ? { offered, builtOn: manifest?.builtOn, files: manifest?.files.map(({ id, pages, bytes }) => ({ id, pages, bytes })) } : { offered }
  }, {
    getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  })
}

/**
 * The CV download in the visitor's language (Spec 16): the one-page file in the style of the site, then the three
 * others, printed at build (Spec 23).
 * @returns The CV as a computed, or null before the content is there and while no CV is offered.
 */
export function useCv() {
  const { t } = useI18n()
  const language = useLang()
  const { data: offer } = useCvOffer()

  /**
   * Describes a file as a link needs it.
   * @param file The file.
   * @returns Its address, the name it is saved as, and its format; its weight and its pages are left out of a build made
   * without the files.
   */
  function describe(file: CvFile) {
    const printed = offer.value?.files?.find(({ id }) => id === file.id)
    const size = printed && Math.ceil(printed.bytes / 1024)
    return {
      id: file.id,
      kind: `${file.style}-${file.length}`,
      style: file.style,
      file: cvPath(file),
      fileName: file.fileName,
      details: printed ? t(printed.pages > 1 ? 'cv.longDetails' : 'cv.details', { size, pages: printed.pages }) : 'PDF',
    }
  }

  return computed(() => {
    if (!offer.value?.offered) return null
    const main = mainCv(language.value)
    const { builtOn } = offer.value
    const link = describe(main)
    return {
      ...link,
      label: t('cv.label', { details: link.details }),
      updated: builtOn ? { date: builtOn, text: t('cv.updated', { date: longDate(builtOn, language.value) }) } : null,
      others: CV_FILES.filter(file => file.locale === language.value && file.id !== main.id).map(describe),
    }
  })
}

/** One of the files, as `useCv` describes it. */
export type CvLink = NonNullable<ReturnType<typeof useCv>['value']>['others'][number]
