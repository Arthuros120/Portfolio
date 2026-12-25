/**
 * Counts the pages of a PDF printed by Chromium.
 * @param {Buffer} pdf The file.
 * @returns {number} How many pages it has.
 */
export const countPages = pdf => pdf.toString('latin1').match(/\/Type \/Page\b(?!s)/g)?.length ?? 0

/**
 * Names the author of a PDF, which Chromium leaves out. The file is not rewritten: its information is given again at the
 * end, the update the PDF format provides for (ISO 32000-1, 7.5.6).
 * @param {Buffer} pdf The file, as Chromium writes it.
 * @param {string} author The author.
 * @returns {Buffer} The file with its author.
 */
export function withAuthor(pdf, author) {
  const text = pdf.toString('latin1')
  const trailer = text.match(/trailer\n<<\/Size (\d+)\n\/Root (\d+ 0 R)\n\/Info (\d+) 0 R>>\nstartxref\n(\d+)\n%%EOF\s*$/)
  const [, size, root, id, previous] = trailer ?? []
  const information = id && text.match(new RegExp(`(?:^|\\n)${id} 0 obj\\n<<([\\s\\S]*?)>>\\nendobj`))?.[1]
  if (!information) throw new Error('Chromium changed how it ends its PDF files: see withAuthor in scripts/cv/pdf.mjs')
  // UTF-16 in hexadecimal, so that any name can be written.
  const name = Buffer.from(`\uFEFF${author}`, 'utf16le').swap16().toString('hex').toUpperCase()
  const start = pdf.at(-1) === 10 ? pdf.length : pdf.length + 1
  const object = `${id} 0 obj\n<<${information}\n/Author <${name}>>>\nendobj\n`
  const table = `xref\n${id} 1\n${String(start).padStart(10, '0')} 00000 n \ntrailer\n<</Size ${size}\n/Root ${root}\n/Info ${id} 0 R\n/Prev ${previous}>>\nstartxref\n${start + object.length}\n%%EOF\n`
  return Buffer.concat([pdf, Buffer.from(`${start > pdf.length ? '\n' : ''}${object}${table}`, 'latin1')])
}
