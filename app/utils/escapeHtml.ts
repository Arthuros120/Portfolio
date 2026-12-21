/**
 * Escapes a text for HTML, for the noscript lists built as markup (hidden projects and tools).
 * @param text The text from the content.
 * @returns The text, safe between tags.
 */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, character => `&#${character.charCodeAt(0)};`)
}
