import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import { checkReferences, contentSchemas, type Content } from '../../shared/content/schemas'

/** Reads and validates every file of the content directory; throws one error listing every problem. */
export function loadContent(dir: string): Content {
  const content: Record<string, unknown> = {}
  const problems: string[] = []

  for (const [name, schema] of Object.entries(contentSchemas)) {
    const file = join('content', `${name}.yaml`)
    let raw: unknown
    try {
      raw = parse(readFileSync(join(dir, `${name}.yaml`), 'utf8'))
    }
    catch (error) {
      problems.push(`${file}: ${(error as Error).message.split('\n')[0]}`)
      continue
    }
    const result = schema.safeParse(raw)
    if (result.success) content[name] = result.data
    else for (const issue of result.error.issues) problems.push(`${file}: ${issue.path.join('.') || '(root)'}: ${issue.message}`)
  }

  if (!problems.length) problems.push(...checkReferences(content as Content))
  if (problems.length) throw new Error(`Invalid content:\n  ${problems.join('\n  ')}`)
  return content as Content
}
