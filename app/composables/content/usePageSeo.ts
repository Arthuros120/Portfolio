import type { MaybeRefOrGetter } from 'vue'
import { documentTitle, OG_IMAGE, SHARING_PRIORITY, sharingTags, type PageView } from '#shared/seo'

/**
 * Sets the title, the description and the sharing tags of a public view (Specs 15, 29): the one place that writes
 * them, so that no view can miss a tag. Canonical and `hreflang` come from the app's locale head, for every page.
 * @param view The view's words, address and image; nothing is written while its content is not there.
 */
export function usePageSeo(view: MaybeRefOrGetter<PageView | null | undefined>) {
  useHead(() => {
    const shown = toValue(view)
    if (!shown) return {}
    return {
      title: documentTitle(shown),
      meta: sharingTags(shown).map(tag => ({ ...tag, tagPriority: SHARING_PRIORITY })),
    }
  })
}

/**
 * The site's sharing image in the visitor's language (Spec 15).
 * @returns The image, or undefined in a preview build that lacks the files.
 */
export function useSiteImage() {
  const { t } = useI18n()
  const lang = useLang()
  const exists = useRuntimeConfig().public.ogImages
  return computed(() => exists ? { path: OG_IMAGE[lang.value], alt: t('seo.imageAlt') } : undefined)
}
