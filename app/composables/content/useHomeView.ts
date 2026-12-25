import type { MaybeRefOrGetter, Ref } from 'vue'
import type { Content } from '#shared/content/schemas'
import type { Step } from '#shared/content/path'
import { detailWords, homePath, type PageView } from '#shared/seo'

/** What the home page can show: itself, or the project or the step its address opens. */
interface HomeContent {
  profile: Ref<Content['profile'] | null | undefined>
  projects: MaybeRefOrGetter<Content['projects']['projects'] | undefined>
  /** The visible steps: a hidden one is never opened. */
  steps: MaybeRefOrGetter<Step[]>
}

/**
 * The words of the home page for the search engines, the previews and the browser's tab (Spec 29): those of the open
 * project or step, so that the tab, the history and a bookmark name it, or the page's own. The build prerenders the
 * page without anything open; the variants for the crawlers come from modules/link-previews.ts.
 * @param content The profile, the projects and the steps of the page.
 * @returns The view, null while the profile is not there.
 */
export function useHomeView(content: HomeContent) {
  const { t } = useI18n()
  const lang = useLang()
  const image = useSiteImage()
  const { id: projectId } = useDetailModal('project')
  const { id: stepId } = useDetailModal('step')
  return computed<PageView | null>(() => {
    const profile = content.profile.value
    if (!profile) return null
    const page = { name: profile.name, image: image.value }
    const project = projectId.value && toValue(content.projects)?.find(({ id }) => id === projectId.value)
    if (project) return { ...page, ...detailWords(project, lang.value), path: homePath(lang.value, 'project', project.id) }
    const step = stepId.value && toValue(content.steps).find(({ id }) => id === stepId.value)
    if (step) return { ...page, ...detailWords(step, lang.value), path: homePath(lang.value, 'step', step.id) }
    const role = profile.role[lang.value]
    const words = { name: profile.name, location: profile.location[lang.value] }
    return {
      ...page,
      isHome: true,
      // Name, role and city in the title, about 45 characters: what a search for him or for the job types (decision 77).
      title: t('seo.title', { ...words, role }),
      // About 150 characters of facts from the content (role, city, studies) rather than the summary, which only
      // invites to sail and says nothing to a search engine (decision 77). Mid-sentence, the role loses the capital it
      // has as a title, an acronym keeps its own.
      description: t('seo.description', { ...words, role: role.replace(/^\p{Lu}(?=\p{Ll})/u, letter => letter.toLowerCase()) }),
      path: homePath(lang.value),
    }
  })
}
