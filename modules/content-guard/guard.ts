import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import { CV_FILES, CV_FOLDER } from '../../shared/cv/files'
import { buildCv } from '../../shared/cv/buildCv'
import { degreeClaims } from '../../shared/cv/degree'
import { contentSchemas, MARKERS, type Content } from '../../shared/content/schemas'
import { OG_IMAGE } from '../../shared/seo'

/**
 * Every marker left in content that would be rendered (Spec 14). Hidden steps are skipped.
 * @param content The validated content.
 * @param rootDir The project root, to read the locale files.
 * @returns One `file: field` entry per marker found.
 */
export function findMarkers(content: Content, rootDir: string): string[] {
  const found: string[] = []
  /**
   * Looks for markers in a value and everything it holds.
   * @param value Any part of the content.
   * @param where The path of that value, for the report.
   */
  const walk = (value: unknown, where: string) => {
    if (typeof value === 'string') {
      if (MARKERS.some(marker => value.includes(marker))) found.push(where)
    }
    else if (Array.isArray(value)) value.forEach((item, index) => walk(item, `${where}.${index}`))
    else if (value && typeof value === 'object') {
      if ((value as { hidden?: boolean }).hidden === true) return
      for (const [field, item] of Object.entries(value)) walk(item, `${where}.${field}`)
    }
  }
  for (const [name, data] of Object.entries(content)) {
    for (const [field, item] of Object.entries(data)) walk(item, `content/${name}.yaml: ${field}`)
  }

  const locales = join(rootDir, 'i18n/locales')
  if (existsSync(locales)) {
    for (const file of readdirSync(locales)) {
      readFileSync(join(locales, file), 'utf8').split('\n').forEach((line, index) => {
        if (MARKERS.some(marker => line.includes(marker))) found.push(`i18n/locales/${file}: line ${index + 1}`)
      })
    }
  }
  return found
}

/**
 * Files the content points to that must exist in every build: public recommendation letters.
 * @param content The validated content.
 * @param rootDir The project root, where `public/` is.
 * @returns One message per missing letter.
 */
export function findMissingLetters(content: Content, rootDir: string): string[] {
  const missing: string[] = []
  content.path.path.forEach((step, stepIndex) => step.recommendations?.forEach((recommendation, index) => {
    if (!step.hidden && recommendation.letter === 'public' && recommendation.file && !existsSync(join(rootDir, 'public', recommendation.file))) {
      missing.push(`content/path.yaml: path.${stepIndex}.recommendations.${index}.file: ${recommendation.file} does not exist (step "${step.id}")`)
    }
  }))
  return missing
}

/**
 * The texts of the CVs that name a degree Arthur has not confirmed (Spec 23): never allowed, in any build.
 * @param content The validated content.
 * @returns One message per text, however many of the eight CVs print it.
 */
export function findDegreeClaims(content: Content): string[] {
  const claims = CV_FILES.flatMap(file => degreeClaims(buildCv(content, { ...file, builtOn: '2000-01-01' })))
  return [...new Set(claims)].map(claim => `the CVs name a degree that content/path.yaml does not mark \`awarded: true\`: "${claim}"`)
}

/**
 * Files a production build needs: the eight CVs printed by scripts/cv and the sharing images.
 * @param rootDir The project root, where `.cv/` and `public/` are.
 * @param printing Whether this build is the one the CVs are printed from: it cannot hold them yet.
 * @returns One message per missing file.
 */
export function findMissingFiles(rootDir: string, printing = false): string[] {
  const missing = CV_FILES
    .filter(file => !printing && !existsSync(join(rootDir, CV_FOLDER, file.fileName)))
    .map(file => `${CV_FOLDER}/${file.fileName} does not exist: build with PRINT_PAGES=true, then \`pnpm cv:print\``)
  // The sharing images are static files too (Spec 15), at fixed paths.
  const images = Object.values(OG_IMAGE)
    .filter(image => !existsSync(join(rootDir, 'public', image)))
    .map(image => `public${image} (sharing image, 1200×630) does not exist`)
  return [...missing, ...images]
}

/**
 * Reads and validates every file of `content/` against its schema.
 * @param rootDir The project root.
 * @returns The content, and the errors, each naming its file and field.
 */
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
    else errors.push(...result.error.issues.map(issue => `${where}: ${issue.path.join('.') || '(root)'}: ${issue.message}`))
  }
  return { content: content as Content, errors }
}
