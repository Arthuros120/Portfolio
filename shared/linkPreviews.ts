import type { Content } from './content/schemas'
import { orderedSteps } from './content/steps'
import { detailWords, documentTitle, homePath, OG_IMAGE, sharingTags, type PageView } from './seo'

/** The folder of the variants of the home page, among the public files. */
export const PREVIEW_FOLDER = '/_previews'

/** One variant of the home page: its view and its file. */
export interface LinkPreview { lang: 'fr' | 'en', view: PageView, file: string }

/**
 * Lists the views a shared link can open above the home page (Spec 29): every project and every visible step, in both
 * languages.
 * @param content The validated content.
 * @param imageAlt The alternative text of the site's image, per language.
 * @param withImage Whether the build holds the sharing images.
 * @returns The views and their files.
 */
export function linkPreviews(content: Pick<Content, 'projects' | 'path' | 'profile'>, imageAlt: Record<'fr' | 'en', string>, withImage: boolean): LinkPreview[] {
  const items = [
    ...content.projects.projects.map(item => ({ key: 'project' as const, item })),
    ...orderedSteps(content.path.path).map(item => ({ key: 'step' as const, item })),
  ]
  return (['fr', 'en'] as const).flatMap(lang => items.map(({ key, item }) => ({
    lang,
    view: {
      ...detailWords(item, lang),
      name: content.profile.name,
      path: homePath(lang, key, item.id),
      image: withImage ? { path: OG_IMAGE[lang], alt: imageAlt[lang] } : undefined,
    },
    file: `${PREVIEW_FOLDER}/${lang}/${key}-${item.id}.html`,
  })))
}

/**
 * Escapes a text for an attribute or a title.
 * @param text The text, from the content files.
 * @returns The text, safe in HTML.
 */
const escaped = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/**
 * Gives a page the title and the sharing tags of another view. Every tag must be there once already: a missing one
 * stops the build, since the preview would be wrong in silence.
 * @param html The prerendered page.
 * @param view The view whose tags it takes.
 * @returns The page; everything but those tags is unchanged.
 */
export function withSharingTags(html: string, view: PageView): string {
  const end = html.indexOf('</head>')
  let head = html.slice(0, end)
  /**
   * Replaces the text between two marks of the head.
   * @param pattern What finds it, once: the part before, then the part after.
   * @param text The new text.
   * @param tag The tag's name, for the error.
   */
  const replace = (pattern: RegExp, text: string, tag: string) => {
    if ([...head.matchAll(pattern)].length !== 1) throw new Error(`link previews: ${tag} is not once in the home page`)
    head = head.replace(pattern, (_match, before: string, after: string) => `${before}${escaped(text)}${after}`)
  }
  replace(/(<title>)[^<]*(<\/title>)/g, documentTitle(view), 'title')
  for (const tag of sharingTags(view)) {
    const attribute = 'name' in tag ? `name="${tag.name}"` : `property="${tag.property}"`
    replace(new RegExp(`(<meta ${attribute} content=")[^"]*(")`, 'g'), tag.content, attribute)
  }
  return head + html.slice(end)
}

/**
 * Whether a results page would cut the view's title or description: the pack's own thresholds (Spec 29), advised for a
 * view that is not indexed by itself.
 * @param view The view.
 * @returns True beyond 60 characters for the title, or outside 120 to 160 for the description.
 */
export const outOfRange = (view: PageView) => documentTitle(view).length > 60 || view.description.length < 120 || view.description.length > 160
