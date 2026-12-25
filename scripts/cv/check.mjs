// Checks the eight PDF files of `.cv/` (Spec 23, issue 246), read back with `pdfinfo` and `pdftotext` (poppler), the way
// the software that reads CVs does. Any problem fails the build.
// Usage: node scripts/cv/check.mjs
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { CV_FILES } from '../../shared/cv/files.ts'
import { EXPECTED, FILES, MANIFEST } from './folder.mjs'
import { findProblems } from './rules.mjs'

/**
 * Reads a PDF with a tool of poppler.
 * @param {string} tool The tool.
 * @param {string[]} options What it is given.
 * @returns {string} What it writes.
 */
const run = (tool, ...options) => execFileSync(tool, options, { encoding: 'utf8' })

const { files } = JSON.parse(readFileSync(MANIFEST, 'utf8'))
const expected = JSON.parse(readFileSync(EXPECTED, 'utf8'))
const problems = CV_FILES.flatMap((file) => {
  const path = `${FILES}/${file.fileName}`
  if (!existsSync(path)) return [`${file.fileName}: missing`]
  const words = JSON.parse(readFileSync(`i18n/locales/cv.${file.locale}.json`, 'utf8'))
  return findProblems(file, {
    text: run('pdftotext', '-enc', 'UTF-8', path, '-'),
    information: run('pdfinfo', path),
    source: readFileSync(path, 'latin1'),
    // The order of the headings is the one of the plain style (Spec 23).
    headings: [words.headings.profile, words.headings.experience.ats, ...['education', 'skills', 'projects', 'languages', 'interests'].map(id => words.headings[id])],
    printed: expected[file.id] ?? '',
    entry: files.find(({ id }) => id === file.id),
  }).map(problem => `${file.fileName}: ${problem}`)
})
for (const problem of problems) console.error(process.env.GITHUB_ACTIONS ? `::error::${problem}` : problem)
if (problems.length) process.exitCode = 1
else console.log(`${CV_FILES.length} CVs checked`)
