// The inline scripts of every page's <head>. The CSP allows them by the hash of their text (Spec 19).

/**
 * Accessibility panel settings before first paint (Spec 13), like the theme. Same logic as
 * app/composables/layout/useA11y.ts.
 */
const A11Y_BEFORE_PAINT = `try{var settings=JSON.parse(localStorage.getItem('a11y')||'{}'),classes=document.documentElement.classList;settings.dys&&classes.add('dys');settings.size===1&&classes.add('fs1');settings.size===2&&classes.add('fs2');settings.hc&&classes.add('hc');settings.rm===true&&classes.add('reduce-motion')}catch{}`

/**
 * The page's first Intl formatter loads the browser's locale data: about 35 ms on a slow phone, which used to land
 * inside the first hydration's long task. Paid here in a task of its own, under the 50 ms that count as blocking
 * (Spec 18, issue 147).
 */
const WARM_INTL = `setTimeout(function(){try{new Intl.DateTimeFormat(document.documentElement.lang).format(0)}catch(error){}})`

/** Both scripts, in the order the page runs them. */
export const inlineScripts = [A11Y_BEFORE_PAINT, WARM_INTL].map(innerHTML => ({ tagPosition: 'head' as const, innerHTML }))
