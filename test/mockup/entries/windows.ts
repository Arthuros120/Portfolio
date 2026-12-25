import type { Page } from '@playwright/test'
import type { Entry, Pair } from '../manifest'
import { LINE_ONLY, OTHER_WORDS, OVER_SEA, pair } from './pair'

// What opens over the page: menus, panels, details, viewer, cookie notice, and the scene once the boat has left.

/**
 * Presses a button of the site.
 * @param name The start of its name.
 * @returns What opens the state, for an entry.
 */
function press(name: string) {
  return async (page: Page) => {
    // With the mouse itself: `click()` scrolls first, and moves the page when the button is in the sticky header.
    const box = await page.getByRole('button', { name: new RegExp(`^${name}`) }).first().boundingBox()
    if (!box) throw new Error(`No button "${name}" on the screen`)
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  }
}

/**
 * Sails to a step by its stop on the mini-map, and waits until the boat is there.
 * @param position The position of the stop, 0 being the port of departure.
 * @returns What opens the state, for an entry.
 */
function sailTo(position: number) {
  return async (page: Page) => {
    await press('Naviguer')(page)
    await page.locator('.path-scene[data-position="1"]').waitFor({ timeout: 20_000 })
    await page.locator('.scene-map__stop').nth(position).click()
    await page.locator(`.path-scene[data-position="${position}"]`).waitFor({ timeout: 20_000 })
    await page.waitForTimeout(1_000)
  }
}

const settings: Pair[] = [
  pair('panel', '.pp.ax', '[role=dialog]:has(#a11y-title)'),
  pair('panel title', '.ax-t', '#a11y-title', { within: 'panel' }),
  pair('panel close', '.ax-h .ub', '[role=dialog]:has(#a11y-title) button', { within: 'panel' }),
  pair('setting', '.ax-row', '.a11y-row', { within: 'panel' }),
  pair('setting name', '.ax-l', '#a11y-dys', { within: 'panel' }),
  pair('setting note', '.ax-l small', '#a11y-dys small', { within: 'panel' }),
  pair('switch', '.ax-sw', '[role=dialog] [role=switch]', { within: 'panel', ignored: ['font', 'size', 'weight', 'line', 'colour'] }),
  pair('text sizes', '.ax-szs', '[role=group][aria-labelledby=a11y-size]', { within: 'panel' }),
  pair('text size', '.ax-so:not(.solid)', '.a11y-size[aria-pressed=false]', { within: 'text sizes' }),
  pair('current text size', '.ax-so.solid', '.a11y-size[aria-pressed=true]', { within: 'text sizes' }),
  pair('text size letter', '.ax-so .a2', '.a11y-size:nth-child(3) .a11y-size__letter', { within: 'text sizes', ignored: ['x', 'width'] }),
  pair('text size name', '.ax-so .ax-sn', '.a11y-size__name', { within: 'text sizes' }),
  pair('text size share', '.ax-so:not(.solid) .ax-sp', '.a11y-size[aria-pressed=false] .a11y-size__share', { within: 'text sizes' }),
  pair('reset', '.ax-f .more', '.a11y-reset', { within: 'panel', ignored: ['width'] }),
]

const themeMenu: Pair[] = [
  pair('menu', '.thm-m', '[data-reka-popper-content-wrapper] > div'),
  pair('choice', '.thm-o.ghost', '[data-reka-popper-content-wrapper] button[aria-pressed=false]'),
  pair('current choice', '.thm-o.solid', '[data-reka-popper-content-wrapper] button[aria-pressed=true]'),
]

const sectionMenu: Pair[] = [
  pair('menu', '.mo-m', '[data-reka-popper-content-wrapper] > div', { ignored: ['height'] }),
  pair('menu link', '.mo-a', '[data-reka-popper-content-wrapper] a', { within: 'menu' }),
]

const phoneMenu: Pair[] = [
  pair('menu', '.mn', '[role=dialog]', { ignored: ['height'] }),
  pair('current link', '.mn-a.cur', '[role=dialog] li a', { within: 'menu' }),
  pair('link', '.mn-l li:nth-child(2) .mn-a', '[role=dialog] li:nth-child(2) a', { within: 'menu' }),
  pair('language', '#mn-lang', '#menu-lang', { ignored: ['y'] }),
  { name: 'current language', board: '.tg .solid', site: page => page.getByRole('dialog').getByRole('button', { name: 'Français' }), within: 'language' },
  pair('other language', '.tg .out', '[role=dialog] button[lang=en]', { within: 'language' }),
  pair('contact button', '.mn-c .pri', '[role=dialog] p a', { within: 'language', ignored: ['width'] }),
]

const cookie: Pair[] = [
  pair('notice', '.ck', '.cookie-notice'),
  pair('notice drawing', '.ck-p', '.cookie-notice__art', { within: 'notice' }),
  pair('notice title', '.ck-t', '.cookie-notice__title', { within: 'notice' }),
  pair('notice text', '.ck-tx > p', '.cookie-notice__text', { within: 'notice' }),
  pair('notice button', '.ck-a .ub', '.cookie-notice button', { within: 'notice' }),
  pair('notice link', '.ck-a .more', '.cookie-notice__more', { within: 'notice' }),
]

/** The window and its head, shared by the details of a step and of a project. */
const details: Pair[] = [
  pair('backdrop', '.ovl', '[data-slot=overlay]', { ignored: LINE_ONLY.filter(property => property !== 'ground') }),
  // Centred in the screen: its height, so its top, follow its texts.
  pair('window', '.dlg', '[role=dialog]', { ignored: ['y', 'height'] }),
  pair('head', '.dhead', '[role=dialog] .sea-band', { within: 'window' }),
  pair('title', '.dt', '[role=dialog] h2', { within: 'window' }),
  pair('close button', '.dclose', '[role=dialog] .sea-band button', { within: 'window' }),
]

const stepDetails: Pair[] = [
  ...details,
  pair('kind', '.dhead .kicker', '[role=dialog] .sea-band p', { within: 'window' }),
  pair('organisation', '.dorg', '.step-details__organization', { within: 'window' }),
  pair('dates', '.dbody .nowm > span', '.step-details__chips > *', { within: 'head', ignored: ['width'] }),
  pair('sector', '.dbody .smeta:not(.nowm)', '.step-details__meta', { within: 'head', ignored: ['height'] }),
  pair('summary', '.dsum', '.step-details__summary', { within: 'sector', ignored: ['height'] }),
  pair('list', '.dlist li', '.step-details__list li', { within: 'summary', ignored: ['y'] }),
  pair('alongside', '.dpar', '.step-details__alongside', { within: 'list', ignored: ['y', 'height'] }),
  pair('tag', '.dbody .tag', '.step-details__tags li', { within: 'alongside', ignored: ['y'] }),
]

const projectDetails: Pair[] = [
  ...details,
  pair('kind', '.dhead .pj-k', '[role=dialog] .sea-band p', { within: 'window', ignored: ['width'] }),
  pair('restricted', '.dhead .pj-lock', '.project-details__lock', { within: 'window' }),
  pair('summary', '.dlg .dsum', '.project-details__summary', { within: 'head', ignored: ['height'] }),
  pair('text', '.dlg .pj-p', '.project-details__description p', { ignored: ['y', 'height'] }),
  pair('list', '.dlg .pj-ul li', '.project-details__description li', { ignored: ['y', 'height'] }),
  pair('tag', '.dlg .tag', '.project-details__tags li', { ignored: ['y', 'width'] }),
  // Under the summary, whose words differ.
  pair('pictures', '.pj-bn', '.project-details__bento', { within: 'head', ignored: ['y', 'height'] }),
  pair('first picture', '.pj-bn .b1', '.project-details__tile', { within: 'pictures' }),
  pair('note', '.pj-n', '.project-details__note', { ignored: ['y'] }),
]

const viewer: Pair[] = [
  pair('count', '.lb-top .smeta', '.lightbox__count', { ignored: ['width'] }),
  pair('close button', '.lb-top .ub', '.lightbox__top button'),
  pair('caption', '.lb-cap', '.lightbox__caption', { ignored: ['x', 'y', 'width', 'height'] }),
  pair('previous button', '.lb-arw.p', '[aria-label="Visionneuse"] button[aria-label="Précédent"], .lightbox__frame button[aria-label="Précédent"]'),
  pair('next button', '.lb-arw.n', '.lightbox__frame button[aria-label="Suivant"]'),
]

/** The scene during the trip: the mini-map, the legend, the text of the step, the arrows. */
const trip: Pair[] = [
  pair('map', '.mp', '.scene-map', { ignored: OVER_SEA }),
  pair('map wave', '.mp-sea.done path', '.scene-map__sea--done path', { ignored: LINE_ONLY }),
  pair('stop drawing', '.mp-li:nth-child(2) .gl', '.scene-map__stops li:nth-child(2) .scene-map__glyph', { ignored: [...LINE_ONLY.filter(property => property !== 'colour'), 'stroke'] }),
  pair('stop', '.mp-b', '.scene-map__stop', { within: 'map', ignored: ['x', ...OVER_SEA] }),
  pair('stop name', '.mp-t', '.scene-map__name', { within: 'stop', ignored: OVER_SEA }),
  // The years are written at other stops: those of the board came from its own dates.
  pair('stop year', '.mp-y:has(:not(:empty))', '.scene-map__year:not(:empty)', { within: 'map', ignored: ['x', ...OVER_SEA] }),
  pair('step kind', '.now .kicker > span:nth-of-type(2)', '.step-text__kicker > span:first-of-type', { ignored: OVER_SEA }),
  pair('step title', '#t-now', '.step-text__title', { ignored: OVER_SEA }),
  pair('previous arrow', '.arw.p', '.path-scene__chrome > button:not(.path-scene__arrow--next)'),
  pair('next arrow', '.arw.n', '.path-scene__arrow--next'),
]

const stepText: Pair[] = [
  ...trip,
  pair('step rank', '.now .rank', '.step-text__rank', { ignored: OVER_SEA }),
  pair('step place', '.now .smeta', '.step-text__meta', { ignored: OVER_SEA }),
  pair('step dates', '.now .nowm', '.step-text__facts', { ignored: [...OTHER_WORDS, ...OVER_SEA] }),
  pair('step alongside', '.now .nowp', '.step-text__alongside', { ignored: [...OTHER_WORDS, ...OVER_SEA] }),
  pair('step link', '.nowa .more', '.step-text__more', { within: 'step alongside', ignored: ['y', ...OVER_SEA] }),
]

const legend: Pair[] = [
  pair('legend', '.lg', '.scene-legend', { ignored: ['width'] }),
  pair('legend drawing', '.lg-g', '.scene-legend__glyph', { ignored: [...LINE_ONLY.filter(property => property !== 'colour'), 'stroke'] }),
  pair('legend item', '.lg-i', '.scene-legend li', { within: 'legend' }),
]

const skill: Pair[] = [
  pair('skill bubble', '.sk-tip:has(.sk-x)', '[data-reka-popper-content-wrapper] > div', { ignored: ['x', 'y', ...OTHER_WORDS] }),
]

const enedis = '/?step=enedis-apprentice'
const project = '/?project=monorga'
const pictures = '/e2e/projects?project=demo&image=1'

export const windows: Entry[] = [
  { board: 'EtatAccessibilite', url: '/', theme: 'light', sceneHidden: true, pairs: settings, act: async (page) => {
    await press('Accessibilité')(page)
    for (const name of [/dyslexie/, /contraste/i, /réduites/]) await page.getByRole('switch', { name }).click()
    await page.getByRole('button', { name: /^Grande/ }).click()
  }, maxDifference: 0.09 },
  { board: 'MobileAccessibilite', url: '/', theme: 'light', sceneHidden: true, pairs: settings, act: async (page) => {
    await press('Accessibilité')(page)
    await page.getByRole('switch', { name: /réduites/ }).click()
  }, maxDifference: 0.1 },
  { board: 'EtatTheme', url: '/', theme: 'dark', sceneHidden: true, pairs: [...themeMenu, ...stepText, ...legend], act: async (page) => {
    await sailTo(8)(page)
    await press('Thème')(page)
    await page.getByRole('button', { name: 'Sombre' }).click()
    await page.keyboard.press('Escape')
    await press('Thème')(page)
  }, maxDifference: 0.03 },
  { board: 'EtatPlus', url: '/', theme: 'light', aligned: 'projects title', pairs: [pair('projects title', '#t-projets', '#projects-title'), ...sectionMenu], act: press('Plus'), maxDifference: 0.1 },
  { board: 'MobileMenu', url: '/', theme: 'light', sceneHidden: true, pairs: phoneMenu, act: press('Ouvrir le menu'), maxDifference: 0.25 },
  { board: 'EtatCookie', url: '/', theme: 'light', firstVisit: true, sceneHidden: true, pairs: cookie, maxDifference: 0.06 },
  { board: 'MobileCookie', url: '/', theme: 'light', firstVisit: true, sceneHidden: true, pairs: cookie, maxDifference: 0.07 },
  { board: 'EtatEtape', url: enedis, theme: 'dark', sceneHidden: true, pairs: stepDetails, maxDifference: 0.07 },
  { board: 'EtatProjet', url: project, theme: 'light', sceneHidden: true, pairs: projectDetails, maxDifference: 0.25 },
  { board: 'MobileProjet', url: project, theme: 'dark', sceneHidden: true, pairs: projectDetails, maxDifference: 0.1 },
  { board: 'EtatVisionneuse', url: pictures, theme: 'light', pairs: viewer, maxDifference: 0.1 },
  { board: 'MobileVisionneuse', url: pictures, theme: 'light', pairs: viewer, maxDifference: 0.15 },
  { board: 'Tablette', url: '/', theme: 'light', sceneHidden: true, pairs: [...stepText, ...legend], act: sailTo(8), maxDifference: 0.04 },
  { board: 'MobileEtape', url: '/', theme: 'light', sceneHidden: true, pairs: stepText, act: sailTo(8), maxDifference: 0.03 },
  { board: 'EtatEscale', url: '/', theme: 'light', sceneHidden: true, pairs: [...trip, ...legend, pair('contact button', '.now .ub.pri', '.step-text__actions a', { ignored: ['y'] })], act: sailTo(12), maxDifference: 0.05 },
  { board: 'EtatCompetences', url: '/', theme: 'light', aligned: 'skills title', pairs: [pair('skills title', '#t-comp', '#skills-title'), ...skill], act: page => page.locator('.skill__tile', { hasText: 'Docker' }).first().hover(), maxDifference: 0.1 },
]
