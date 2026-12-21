/**
 * Gathers the component styles that Nuxt inlines in the head, one `<style>` per component, into a single element
 * where the first one stood. The CSS keeps its order; only the element count drops, which counts in the page's
 * EcoIndex (#146, Spec 18). Styles with attributes (the colours of Nuxt UI) stay as they are.
 */
const plainStyle = /<style>([\s\S]*?)<\/style>/g

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', (html) => {
    const head = html.head.join('')
    const css = [...head.matchAll(plainStyle)].map(match => match[1])
    if (css.length < 2) return
    let first = true
    html.head = [head.replace(plainStyle, () => {
      if (!first) return ''
      first = false
      return `<style>${css.join('')}</style>`
    })]
  })
})
