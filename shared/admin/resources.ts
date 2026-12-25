/** The groups of the screen "Ressources" (Spec 30): the kit, the business card, then the four kinds of drawings. */
export const DRAWING_GROUPS = ['scene', 'interests', 'bands', 'projects'] as const
export const RESOURCE_GROUPS = ['kit', 'card', ...DRAWING_GROUPS] as const
export type DrawingGroup = typeof DRAWING_GROUPS[number]
export type ResourceGroup = typeof RESOURCE_GROUPS[number]
export type ResourceLocale = 'fr' | 'en'
export type ResourceTheme = 'light' | 'dark'

/** Which version of a resource a file is; null where the resource has only one. */
export interface ResourceVariant {
  language: ResourceLocale | null
  theme: ResourceTheme | null
  /** The LinkedIn banner with the address of the site. */
  hasAddress: boolean
}

/** One file to download. */
export interface ResourceFile extends ResourceVariant {
  /** What the route `/api/admin/resources/<id>` finds it by. */
  id: string
  format: 'png' | 'svg' | 'pdf' | 'html' | 'txt' | 'zip'
  /** The name it is saved under. */
  name: string
  bytes: number
}

/** One small picture; the business card has two, its front and its back. */
export interface ResourcePreview extends ResourceVariant {
  id: string
  width: number
  height: number
}

/** One card of the screen. */
export interface Resource {
  key: string
  group: ResourceGroup
  title: string
  /** Pixels, or millimetres for print; the drawings do not say it. */
  size?: string
  note?: string
  alt: string
  isWide?: boolean
  files: ResourceFile[]
  previews: ResourcePreview[]
}

/** What the build writes, and the only thing the screen and the download route read. */
export interface ResourceList {
  resources: Resource[]
  /** The whole kit, with the business card. */
  archive: ResourceFile
}

/** What `GET /api/admin/resources` answers: the list, and the CVs of the running version. */
export interface ResourcesAnswer extends ResourceList {
  cvs: { id: string, fileName: string, pages: number }[]
}

/**
 * Finds the files of a resource for the language and the theme chosen: a file without that variant suits all of them.
 * @param variants Its files, or its previews.
 * @param chosen What is chosen on the screen.
 * @param chosen.language The language.
 * @param chosen.theme The theme.
 * @param chosen.hasAddress Whether the address of the site is wanted.
 * @returns Those that match.
 */
export function matching<Variant extends ResourceVariant>(variants: Variant[], chosen: { language: ResourceLocale, theme: ResourceTheme, hasAddress: boolean }): Variant[] {
  return variants.filter(({ language, theme, hasAddress }) => (language ?? chosen.language) === chosen.language
    && (theme ?? chosen.theme) === chosen.theme && hasAddress === chosen.hasAddress)
}
