// Writes app/utils/drawings/skillMarks.ts: the SVG bodies of the tools section's marks, taken from the bundled Iconify sets
// (Simple Icons, CC0; Lucide, ISC). Inline SVG paints cheaply; Nuxt Icon's CSS masks cost the first load about 120 ms
// of blocking time (issue 34). Run `node scripts/skill-marks.mjs` after changing the list below.
import { readFileSync, writeFileSync } from 'node:fs'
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
const lines = Object.entries(marks).map(([key, name]) => {
  const [set, icon] = name.split(':')
  const body = sets[set].icons[icon]?.body
  if (!body || /['\\]/.test(body)) throw new Error(`no icon ${name}, or one that needs escaping`)
  return `  '${key}': '${body}',`
})
const header = readFileSync(new URL(import.meta.url)).toString().split('\n').slice(0, 3).join('\n')
writeFileSync(new URL('../app/utils/drawings/skillMarks.ts', import.meta.url), `${header.replaceAll('Writes app/utils/drawings/skillMarks.ts', 'Written by scripts/skill-marks.mjs, do not edit').replaceAll('the list below', 'its list')}
/** SVG bodies on a 24 × 24 view box, by the \`icon\` key of skills.yaml. */
export const SKILL_MARKS: Record<string, string> = {
${lines.join('\n')}
}
`)
