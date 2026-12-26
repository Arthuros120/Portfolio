import type { Content } from './content/schemas'
import type { Step } from './content/path'

/** The site's one public base URL (Spec 15): canonical, hreflang, Open Graph, sitemap and JSON-LD derive from it. */
export const SITE_URL = 'https://arthurhamelin.fr'

/**
 * The sharing image of each locale, 1200×630, a static file in `public/` (Spec 15). Arthur provides them; the
 * placeholder guard blocks a production build while one is missing (Spec 14).
 */
export const OG_IMAGE = { fr: '/og/og-fr.png', en: '/og/og-en.png' } as const

/**
 * The sharing image of a project (Spec 29), drawn by assets/brand/build.py.
 * @param id The project's id.
 * @param lang The language.
 * @returns The file's address.
 */
export const projectImage = (id: string, lang: Lang) => `/og/project-${id}-${lang}.png`

/** A project of `projects.yaml`. */
type Project = Content['projects']['projects'][number]

/** The two languages of the site. */
type Lang = 'fr' | 'en'

/** What a public page, or an open project or step, says to a search engine and to an application that previews its link. */
export interface PageView {
  /** The title of the preview, without the name of the site (Apple's rule: `og:site_name` carries it). */
  title: string
  description: string
  /** The name that signs the document's title; the home page has it in its title already. */
  name: string
  isHome?: boolean
  /** The view's own path, with its `project` or `step` parameter and nothing else. */
  path: string
  /** The sharing image, absent from a build without the files. */
  image?: { path: string, alt: string }
}

/**
 * The preview of a project or a step (Spec 29): a project has an image of its own, a step keeps the site's.
 * @param item The project or the step.
 * @param lang The language.
 * @param site What the site gives every view: his name, and its image when the build holds the files.
 * @returns The view, without its address.
 */
export function detailView(item: Project | Step, lang: Lang, site: Pick<PageView, 'name' | 'image'>): Omit<PageView, 'path'> {
  const name = item.title[lang]
  // Only a project's kind is a text; a step's is a word of the data model.
  if (typeof item.kind === 'string') return { ...site, title: name, description: item.summary?.[lang] ?? name }
  const kind = item.kind?.[lang]
  return {
    ...site,
    title: kind ? `${name} — ${kind}` : name,
    description: item.summary?.[lang] ?? name,
    image: site.image && { path: projectImage(item.id, lang), alt: `${kind ? `${name}, ${kind}` : name}. ${site.name}.` },
  }
}

/**
 * The address of the home page of a language, with an item open or not (Spec 02).
 * @param lang The language.
 * @param key The parameter that opens the item.
 * @param id The item's id.
 * @returns The path and its query.
 */
export function homePath(lang: Lang, key?: 'project' | 'step', id?: string): string {
  const path = lang === 'fr' ? '/' : '/en'
  return key && id ? `${path}?${key}=${encodeURIComponent(id)}` : path
}

/**
 * The title of the document: the view's own part first, then the name (Spec 29).
 * @param view The view.
 * @returns The title.
 */
export const documentTitle = (view: PageView) => view.isHome ? view.title : `${view.title} · ${view.name}`

/** One `<meta>` tag. */
export type SharingTag = { name: string, content: string } | { property: string, content: string }

/**
 * Where the sharing tags stand in the head: after the title (10), before the first script (25) and the inlined styles,
 * since some crawlers read only the start of a page (Spec 29). Unhead's own aliases do not move them that far.
 */
export const SHARING_PRIORITY = 12

/**
 * The sharing tags of a view (Spec 29), in the order of the page. The composable writes them in the pages, and the
 * build writes them again in the variants of the home page (modules/link-previews.ts): one list for both.
 * @param view The view.
 * @returns The `<meta>` tags; without image, none points to a missing file and the Twitter card is the small one.
 */
export function sharingTags(view: PageView): SharingTag[] {
  const image = view.image && `${SITE_URL}${view.image.path}`
  return [
    { name: 'description', content: view.description },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: view.name },
    { property: 'og:title', content: view.title },
    { property: 'og:description', content: view.description },
    // The address of the view, when its canonical is the home page: a platform groups the shares by this address.
    { property: 'og:url', content: view.path === '/' ? SITE_URL : `${SITE_URL}${view.path}` },
    ...(view.image && image
      ? [
          { property: 'og:image', content: image },
          { property: 'og:image:type', content: 'image/png' },
          { property: 'og:image:width', content: '1200' },
          { property: 'og:image:height', content: '630' },
          { property: 'og:image:alt', content: view.image.alt },
        ]
      : []),
    { name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' },
    { name: 'twitter:title', content: view.title },
    { name: 'twitter:description', content: view.description },
    ...(view.image && image ? [{ name: 'twitter:image', content: image }, { name: 'twitter:image:alt', content: view.image.alt }] : []),
  ]
}
