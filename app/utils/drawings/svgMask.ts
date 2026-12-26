/**
 * A one-colour drawing as a CSS image: a pseudo-element masked by it paints it in any colour, where inline SVG takes two
 * elements or more (EcoIndex, issue 231).
 * @param body The drawing's SVG body on a 24 x 24 view box, without a simple quote; from the site's files, never from a
 * visitor.
 * @param attributes What the body inherits from its `<svg>`, such as its strokes.
 * @returns The CSS image.
 */
export function svgMask(body: string, attributes = ''): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' ${attributes}>${body}</svg>`.replaceAll('"', '\'')
  return `url("data:image/svg+xml,${svg.replace(/[<>#%]/g, encodeURIComponent)}")`
}
