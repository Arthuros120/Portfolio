// Draws the tools section's marks, taken from the bundled Iconify sets (Simple Icons, CC0; Lucide, ISC), as one sprite,
// app/assets/drawings/skill-marks.svg, and writes their order in app/utils/drawings/skillMarks.ts. One image for all: a
// mask per mark made the browser open 87 SVG documents in one long task (issue 231). Run `node scripts/skill-marks.mjs`
// after changing the list below.
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const sets = {
  'simple-icons': require('@iconify-json/simple-icons/icons.json'),
  'lucide': require('@iconify-json/lucide/icons.json'),
}
// The `icon` keys of content/skills.yaml. AWS, Codex and Evidence have no free mark, SQL, RAG, BMAD
// and the architecture methods are not brands: neutral pictograms (mockup v8). A tile for two tools shows the first one's mark. ub-mode has none: its initials are shown.
const marks = {
  'typescript': 'simple-icons:typescript',
  'javascript': 'simple-icons:javascript',
  'php': 'simple-icons:php',
  'python': 'simple-icons:python',
  'sql': 'lucide:database',
  'html': 'simple-icons:html5',
  'css': 'simple-icons:css',
  'scss': 'simple-icons:sass',
  'less': 'simple-icons:less',
  'go': 'simple-icons:go',
  'kotlin': 'simple-icons:kotlin',
  'java': 'simple-icons:openjdk',
  'rust': 'simple-icons:rust',
  'csharp': 'simple-icons:csharp',
  'r': 'simple-icons:r',
  'zsh': 'simple-icons:zsh',
  'nuxt': 'simple-icons:nuxt',
  'vue': 'simple-icons:vuedotjs',
  'adonisjs': 'simple-icons:adonisjs',
  'nodejs': 'simple-icons:nodedotjs',
  'symfony': 'simple-icons:symfony',
  'react': 'simple-icons:react',
  'django': 'simple-icons:django',
  'tauri': 'simple-icons:tauri',
  'postgresql': 'simple-icons:postgresql',
  'duckdb': 'simple-icons:duckdb',
  'dbt': 'simple-icons:dbt',
  'evidence': 'lucide:chart-column',
  'snowflake': 'simple-icons:snowflake',
  'redis': 'simple-icons:redis',
  'spark': 'simple-icons:apachespark',
  'neo4j': 'simple-icons:neo4j',
  'docker': 'simple-icons:docker',
  'git': 'simple-icons:git',
  'gitlab-ci': 'simple-icons:gitlab',
  'github-actions': 'simple-icons:githubactions',
  'aws': 'lucide:cloud',
  'azure': 'simple-icons:microsoftazure',
  'azure-devops': 'simple-icons:azuredevops',
  'terraform': 'simple-icons:terraform',
  'kubernetes': 'simple-icons:kubernetes',
  'linux': 'simple-icons:linux',
  'raspberry-pi': 'simple-icons:raspberrypi',
  'arduino': 'simple-icons:arduino',
  'caddy': 'simple-icons:caddy',
  'nginx': 'simple-icons:nginx',
  'prometheus': 'simple-icons:prometheus',
  'grafana': 'simple-icons:grafana',
  'dotnet': 'simple-icons:dotnet',
  'nextjs': 'simple-icons:nextdotjs',
  'mongodb': 'simple-icons:mongodb',
  's3': 'simple-icons:amazons3',
  'sonarqube': 'simple-icons:sonarqube',
  'checkmarx': 'simple-icons:checkmarx',
  'playwright': 'simple-icons:playwright',
  'bruno': 'simple-icons:bruno',
  'oidc': 'simple-icons:openid',
  'jira': 'simple-icons:jira',
  'confluence': 'simple-icons:confluence',
  'odoo': 'simple-icons:odoo',
  'supabase': 'simple-icons:supabase',
  'scaleway': 'simple-icons:scaleway',
  'traefik': 'simple-icons:traefikproxy',
  'railway': 'simple-icons:railway',
  'figma': 'simple-icons:figma',
  'claude': 'simple-icons:claude',
  'codex': 'lucide:square-terminal',
  'cursor': 'simple-icons:cursor',
  'pytorch': 'simple-icons:pytorch',
  'rag': 'lucide:search',
  'mcp': 'simple-icons:modelcontextprotocol',
  'bmad': 'lucide:workflow',
  'mvc': 'lucide:layout-grid',
  'clean-architecture': 'lucide:layers',
  'microservices': 'lucide:boxes',
  'three-tier': 'lucide:server',
  'rest': 'lucide:arrow-left-right',
  'websocket': 'lucide:cable',
  'graphql': 'simple-icons:graphql',
  'normal-forms': 'lucide:table',
  'ddd': 'lucide:shapes',
  'event-driven': 'lucide:zap',
  'design-patterns': 'lucide:puzzle',
  'tdd': 'lucide:flask-conical',
  'solid': 'lucide:square-stack',
  'hexagonal': 'lucide:hexagon',
  'cqrs': 'lucide:split',
  'deployment-non-event': 'lucide:rocket',
}
/** The room of a mark in the sprite: 24 units drawn, 8 empty, so that a neighbour never shows at its edge. */
const PITCH = 32
const names = Object.keys(marks)
const drawings = names.map((key, index) => {
  const [set, icon] = marks[key].split(':')
  const body = sets[set].icons[icon]?.body
  if (!body) throw new Error(`no icon ${marks[key]}`)
  return `<g transform="translate(0 ${index * PITCH})">${body}</g>`
})
const height = names.length * PITCH
writeFileSync(new URL('../app/assets/drawings/skill-marks.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="${height}" viewBox="0 0 24 ${height}">
${drawings.join('\n')}
</svg>
`)
writeFileSync(new URL('../app/utils/drawings/skillMarks.ts', import.meta.url), `// Written by scripts/skill-marks.mjs, do not edit.
/** The marks of app/assets/drawings/skill-marks.svg from top to bottom, by the \`icon\` key of skills.yaml. */
export const SKILL_MARKS = [
${names.map(name => `  '${name}',`).join('\n')}
]
`)
