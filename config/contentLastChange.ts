import { execSync } from 'node:child_process'

/**
 * The date of the content's last change, for the sitemap's lastmod (Spec 15).
 * @returns The ISO date of the last commit that touched `content/`, or today outside a git checkout.
 */
export function contentLastChange() {
  try {
    return execSync('git log -1 --format=%cs -- content', { encoding: 'utf8' }).trim() || new Date().toISOString().slice(0, 10)
  }
  catch {
    return new Date().toISOString().slice(0, 10)
  }
}
