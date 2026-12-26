/**
 * Counts the pages of a PDF printed by Chromium.
 * @param {Buffer} pdf The file.
 * @returns {number} How many pages it has.
 */
export const countPages = pdf => pdf.toString('latin1').match(/\/Type \/Page\b(?!s)/g)?.length ?? 0

/**
 * Writes a text as the information of a PDF holds it: in UTF-16 and in hexadecimal, so that any letter can be written.
 * @param {string} text The text.
 * @returns {string} The text of the PDF.
 */
const encode = text => `<${Buffer.from(`\uFEFF${text}`, 'utf16le').swap16().toString('hex').toUpperCase()}>`

/**
 * Replaces the information of a PDF printed by Chromium, which names itself there and leaves out the author. The file is
 * written again rather than completed at its end, so that nothing of the first version stays in it. Its dates are kept.
 * @param {Buffer} pdf The file, as Chromium writes it.
 * @param {Record<string, string>} information What it says instead: `Title`, `Author`…
 * @returns {Buffer} The file.
 */
export function withInformation(pdf, information) {
  const text = pdf.toString('latin1')
  const [end, size, , id, table] = text.match(/trailer\n<<\/Size (\d+)\n\/Root (\d+ 0 R)\n\/Info (\d+) 0 R>>\nstartxref\n(\d+)\n%%EOF\s*$/) ?? []
  const lines = end ? text.slice(Number(table), -end.length).split('\n') : []
  const start = Number.parseInt(lines[2 + Number(id)] ?? '', 10)
  const old = text.slice(start).match(/^\d+ 0 obj\n<<[\s\S]*?>>\nendobj\n/)?.[0]
  if (lines[0] !== 'xref' || lines[1] !== `0 ${size}` || !old?.startsWith(`${id} 0 obj`)) {
    throw new Error('Chromium changed how it writes its PDF files: see withInformation in scripts/cv/pdf.mjs')
  }
  const dates = old.match(/\/(?:CreationDate|ModDate) \([^)]*\)/g) ?? []
  const object = `${id} 0 obj\n<<${[...Object.entries(information).map(([name, value]) => `/${name} ${encode(value)}`), ...dates].join('\n')}>>\nendobj\n`
  const shift = object.length - old.length
  // Each line of the table gives the place of an object: those after this one have moved.
  const places = lines.map((line) => {
    const place = line.match(/^(\d{10}) \d{5} n/)?.[1]
    return Number(place) > start ? line.replace(place, String(Number(place) + shift).padStart(10, '0')) : line
  })
  const body = text.slice(0, start) + object + text.slice(start + old.length, Number(table))
  return Buffer.from(body + places.join('\n') + end.replace(/startxref\n\d+/, `startxref\n${Number(table) + shift}`), 'latin1')
}
