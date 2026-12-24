import { join } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'
import { micromark } from 'micromark'
import { measureCv, type CvEntry } from '../shared/content/cv'

/** What the transforms read of `path.yaml`: the recommendations of each step. */
interface PathContent { path?: { recommendations?: { consent?: string }[] }[] }

/** What the transforms read of `projects.yaml`: each project's description, by locale. */
interface ProjectsContent { projects?: { description: Record<string, string> }[] }

/** Prepares the content at build, once Nuxt Content has parsed each file and before anything reaches a page. */
export default defineNuxtModule({
  meta: { name: 'content-transform' },
  /**
   * Hooks each collection's transform on the parsing of its file.
   * @param _options The module options (none).
   * @param nuxt The Nuxt instance.
   */
  setup(_options, nuxt) {
    const publicDir = join(nuxt.options.rootDir, 'public')
    // After a change here, delete `.data/content`: Nuxt Content keeps the parsed files there.
    nuxt.hook('content:file:afterParse', ({ collection, content }) => {
      // The size of the CV files, for their download label (Spec 16).
      if (collection.name === 'cv') measureCv(content as unknown as Record<'fr' | 'en', CvEntry>, publicDir)
      if (collection.name === 'path') dropConsents(content as PathContent)
      if (collection.name === 'projects') renderDescriptions(content as ProjectsContent)
    })
  },
})

/**
 * Drops the consent date of every recommendation: it proves the author's agreement to Arthur and never reaches a page
 * (Spec 20).
 * @param content The parsed `path.yaml`, changed in place.
 */
function dropConsents(content: PathContent) {
  for (const step of content.path ?? []) {
    for (const recommendation of step.recommendations ?? []) delete recommendation.consent
  }
}

/**
 * Turns the Markdown of the project descriptions into HTML (Spec 05: headings and styled text, no Markdown parser
 * shipped to the browser). micromark escapes raw HTML, so the YAML cannot inject markup.
 * @param content The parsed `projects.yaml`, changed in place.
 */
function renderDescriptions(content: ProjectsContent) {
  for (const project of content.projects ?? []) {
    project.description = Object.fromEntries(Object.entries(project.description).map(([locale, text]) => [locale, micromark(text)]))
  }
}
