/**
 * Hands over data as a JSON file, made in the browser: nothing of it stays on the site nor in an address.
 * @param name The name of the file.
 * @param data What it holds.
 */
export function downloadJson(name: string, data: unknown): void {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([`${JSON.stringify(data, null, 2)}\n`], { type: 'application/json' }))
  link.download = name
  link.click()
  // Safari reads the address after the click.
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}
