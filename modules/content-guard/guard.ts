import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import { contentSchemas, MARKERS, type Content } from '../../shared/content/schemas'

/** Every marker left in content that would be rendered, as `file: field` (Spec 14). Hidden steps are skipped. */
export function findMarkers(content: Content, rootDir: string): string[] {
  const found: string[] = []
  const walk = (value: unknown, where: string) => {
    if (typeof value === 'string') {
      if (MARKERS.some(m => value.includes(m))) found.push(where)
    }
    else if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${where}.${i}`))
    else if (value && typeof value === 'object') {
      if ((value as { hidden?: boolean }).hidden === true) return
      for (const [k, v] of Object.entries(value)) walk(v, `${where}.${k}`)
    }
  }
  for (const [name, data] of Object.entries(content)) {
    for (const [k, v] of Object.entries(data)) walk(v, `content/${name}.yaml: ${k}`)
  }

  const locales = join(rootDir, 'i18n/locales')
  if (existsSync(locales)) {
    for (const file of readdirSync(locales)) {
      readFileSync(join(locales, file), 'utf8').split('\n').forEach((line, i) => {
        if (MARKERS.some(m => line.includes(m))) found.push(`i18n/locales/${file}: line ${i + 1}`)
      })
    }
  }
  return found
}

/** Files the content points to that must exist in every build: public recommendation letters. */
export function findMissingLetters(content: Content, rootDir: string): string[] {
  const missing: string[] = []
  content.path.path.forEach((step, i) => step.recommendations?.forEach((r, j) => {
    if (!step.hidden && r.letter === 'public' && r.file && !existsSync(join(rootDir, 'public', r.file))) {
      missing.push(`content/path.yaml: path.${i}.recommendations.${j}.file: ${r.file} does not exist (step "${step.id}")`)
    }
  }))
  return missing
}

/** Files a production build needs: the CV of each locale. */
export function findMissingFiles(content: Content, rootDir: string): string[] {
  return (['fr', 'en'] as const)
    .filter(locale => !existsSync(join(rootDir, 'public', content.cv[locale].file)))
    .map(locale => `content/cv.yaml: ${locale}.file: ${content.cv[locale].file} does not exist`)
}

/** Reads and validates every file of `content/` against its schema; `errors` names file and field. */
export function readContent(rootDir: string): { content: Content, errors: string[] } {
  const content: Record<string, unknown> = {}
  const errors: string[] = []
  for (const [name, schema] of Object.entries(contentSchemas)) {
    const where = `content/${name}.yaml`
    let raw: unknown
    try {
      raw = parse(readFileSync(join(rootDir, where), 'utf8'))
    }
    catch (error) {
      errors.push(`${where}: ${(error as Error).message.split('\n')[0]}`)
      continue
    }
    const result = schema.safeParse(raw)
    if (result.success) content[name] = result.data
    else errors.push(...result.error.issues.map(i => `${where}: ${i.path.join('.') || '(root)'}: ${i.message}`))
  }
  return { content: content as Content, errors }
}
