import type { Ref } from 'vue'
import type { Content } from '#shared/content/schemas'
import { OG_IMAGE, SITE_URL } from '#shared/seo'

/**
 * Sets the home page's search and sharing tags (Spec 15): title `Arthur Hamelin — <role> à <city>`, a description built from the
 * profile, Open Graph and Twitter card tags with the locale's 1200×630 image, and a `rel="me"` link per social profile.
 * Canonical and `hreflang` come from the app's locale head, for every page. Without the images (a preview build may
 * lack them), no image tag points to a missing file and the Twitter card is the small one.
 * @param profile The profile content.
 * @param social The social profile links.
 */
export function useHomeSeo(profile: Ref<Content['profile'] | null | undefined>, social: Ref<Content['social'] | null | undefined>) {
  const { locale, t } = useI18n()
  const lang = computed(() => locale.value as 'fr' | 'en')
  // Name, role and city in the title, about 45 characters: what a search for him or for the job types (decision 77).
  const title = computed(() => profile.value && t('seo.title', {
    name: profile.value.name,
    role: profile.value.role[lang.value],
    location: profile.value.location[lang.value],
  }))
  // About 150 characters of facts from the content (role, city, studies) rather than the summary, which only invites to
  // sail and says nothing to a search engine (decision 77).
  const description = computed(() => profile.value && t('seo.description', {
    name: profile.value.name,
    // Mid-sentence, the role loses the capital it has as a title, an acronym keeps its own.
    role: profile.value.role[lang.value].replace(/^\p{Lu}(?=\p{Ll})/u, letter => letter.toLowerCase()),
    location: profile.value.location[lang.value],
  }))
  const withImage = useRuntimeConfig().public.ogImages
  const image = computed(() => withImage ? `${SITE_URL}${OG_IMAGE[lang.value]}` : undefined)

  useSeoMeta({
    title,
    description,
    ogType: 'website',
    ogSiteName: () => profile.value?.name,
    ogTitle: title,
    ogDescription: description,
    ogImage: image,
    ogImageWidth: withImage ? 1200 : undefined,
    ogImageHeight: withImage ? 630 : undefined,
    ogImageAlt: () => withImage ? t('seo.imageAlt') : undefined,
    twitterCard: withImage ? 'summary_large_image' : 'summary',
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: image,
  })
  const profiles = computed(() => [social.value?.github, social.value?.linkedin, social.value?.instagram].filter(href => href != null))
  useHead(() => ({ link: profiles.value.map(href => ({ rel: 'me', href })) }))
}
