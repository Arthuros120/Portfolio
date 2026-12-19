// Writes app/utils/skillMarks.ts: the SVG bodies of the tools section's marks, taken from the bundled Iconify sets
// (Simple Icons, CC0; Lucide, ISC). Inline SVG paints cheaply; Nuxt Icon's CSS masks cost the first load about 120 ms
// of blocking time (issue 34). Run `node scripts/skill-marks.mjs` after changing the list below.
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const sets = {
  'simple-icons': require('@iconify-json/simple-icons/icons.json'),
  'lucide': require('@iconify-json/lucide/icons.json'),
}
// The `icon` keys of content/skills.yaml. Grok Build shows the Cursor mark (Arthur, 2026-12-17); AWS and Codex have
// no free mark and RAG is not a brand: neutral pictograms (mockup v8). ub-mode has none: its initials are shown.
const marks = {
  'typescript': 'simple-icons:typescript',
  'javascript': 'simple-icons:javascript',
  'php': 'simple-icons:php',
  'nuxt': 'simple-icons:nuxt',
  'vue': 'simple-icons:vuedotjs',
  'adonisjs': 'simple-icons:adonisjs',
  'nodejs': 'simple-icons:nodedotjs',
  'symfony': 'simple-icons:symfony',
  'postgresql': 'simple-icons:postgresql',
  'docker': 'simple-icons:docker',
  'git': 'simple-icons:git',
  'gitlab-ci': 'simple-icons:gitlab',
  'aws': 'lucide:cloud',
  'github-actions': 'simple-icons:githubactions',
  'terraform': 'simple-icons:terraform',
  'azure': 'simple-icons:microsoftazure',
  'azure-devops': 'simple-icons:azuredevops',
  'sonarqube': 'simple-icons:sonarqube',
  'checkmarx': 'simple-icons:checkmarx',
  'jira': 'simple-icons:jira',
  'confluence': 'simple-icons:confluence',
  'claude': 'simple-icons:claude',
  'codex': 'lucide:square-terminal',
  'grok-build': 'simple-icons:cursor',
  'n8n': 'simple-icons:n8n',
  'crewai': 'simple-icons:crewai',
  'pytorch': 'simple-icons:pytorch',
  'rag': 'lucide:search',
}
const lines = Object.entries(marks).map(([key, name]) => {
  const [set, icon] = name.split(':')
  const body = sets[set].icons[icon]?.body
  if (!body || /['\\]/.test(body)) throw new Error(`no icon ${name}, or one that needs escaping`)
  return `  '${key}': '${body}',`
})
const header = readFileSync(new URL(import.meta.url)).toString().split('\n').slice(0, 3).join('\n')
writeFileSync(new URL('../app/utils/skillMarks.ts', import.meta.url), `${header.replaceAll('Writes app/utils/skillMarks.ts', 'Written by scripts/skill-marks.mjs, do not edit').replaceAll('the list below', 'its list')}
/** SVG bodies on a 24 × 24 view box, by the \`icon\` key of skills.yaml. */
export const SKILL_MARKS: Record<string, string> = {
${lines.join('\n')}
}
`)
