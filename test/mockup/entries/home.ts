import type { Page } from '@playwright/test'
import type { Entry, Pair } from '../manifest'
import { LINE_ONLY, OTHER_WORDS, OVER_SEA, pair } from './pair'

// The home page, section by section: the positions are counted from the section, whose place depends on the texts above.

const header: Pair[] = [
  pair('header', '.site-header', '.site-header'),
  pair('site name', '.wordmark', '.site-header a.font-mono'),
  pair('current link', '.navl.cur', '.nav-link.is-current'),
  pair('link', '.navl:not(.cur)', '.nav-link:not(.is-current)'),
  pair('contact link', '.hcta .ub.out', '.site-header a[href$="#contact"]:not(.nav-link)', { ignored: ['x'] }),
  pair('languages', '.lgs', '.lang-switch'),
  pair('language read', '.lgs-o.on', '.lang-switch [aria-current=true]', { within: 'languages' }),
  pair('language link', 'button.lgs-o', '.lang-switch a', { within: 'languages' }),
  pair('accessibility button', '.tools .icb[aria-label="Accessibilité"]', '.site-header button[aria-label="Accessibilité"]'),
]

const hero: Pair[] = [
  pair('scene', '.scene .band', '.path-scene', { ignored: OVER_SEA }),
  // Centred with the words under it, whose length differs: its height in the scene follows them.
  pair('role', '.idk', '.hero-role', { within: 'scene', ignored: ['y', ...OTHER_WORDS, ...OVER_SEA] }),
  pair('name', '.idn', '.hero-name', { within: 'role', ignored: ['width', ...OVER_SEA] }),
  pair('sentence', '.idl', '.hero-sentence', { within: 'role', ignored: [...OTHER_WORDS, ...OVER_SEA] }),
  pair('hero button', '.ida .ub', '.hero-actions a', { within: 'sentence', ignored: ['y'] }),
  pair('availability', '.idv', '.hero-availability', { within: 'hero button', ignored: [...OTHER_WORDS, ...OVER_SEA] }),
  pair('sail button', '.go .ub', '.path-scene__sail-button', { within: 'scene' }),
]

const steps: Pair[] = [
  pair('section wave', '#wv2 path', '.sh', { ignored: LINE_ONLY, line: '::after' }),
  pair('path title', '#t-path, .steps-h .title, .title', '.step-list__title', { within: 'scene' }),
  pair('path lead', '.lead', '.step-list__lead', { within: 'path title', ignored: ['width'] }),
  pair('step card', '.step', '.step-card', { within: 'path lead', ignored: ['height'] }),
  pair('step kind', '.step .cat', '.step-card__band', { ignored: ['x', 'y', ...OTHER_WORDS] }),
  pair('step title', '.step .stitle', '.step-card__title', { within: 'step card' }),
  // On the site the dates are the second line of the same paragraph, on the board a paragraph of their own.
  pair('step place', '.step .smeta', '.step-card__meta', { within: 'step card', ignored: ['width', 'height'] }),
  pair('port card', '.step.call', '.step-card--call', { within: 'step card', ignored: ['y', 'height'] }),
  pair('port title', '.step.call .stitle', '.step-card--call .step-card__title', { within: 'port card', ignored: OTHER_WORDS }),
  pair('port text', '.step.call .smeta', '.step-card--call .step-card__meta', { within: 'port card', ignored: OTHER_WORDS }),
]

const projects: Pair[] = [
  // The port card above holds other words: the space over the section is seen from its title.
  pair('projects', '[data-sect=projets]', '#projects', { within: 'port card', ignored: ['y', 'height'] }),
  pair('projects title', '#t-projets', '#projects-title', { within: 'projects' }),
  pair('projects lead', '[data-sect=projets] .lead', '.project-grid__lead', { within: 'projects title', ignored: OTHER_WORDS }),
  pair('project card', '.pj-c', '.project-card', { ignored: ['y', 'height'] }),
  pair('project kind', '.pj-k', '.project-card__kind', { within: 'project card' }),
  pair('project title', '.pj-t', '.project-card__title', { within: 'project card' }),
  pair('project text', '.pj-s', '.project-card__summary', { within: 'project card' }),
  pair('project tag', '.pj-c .tag', '.project-card__tag', { within: 'project card', ignored: ['width'] }),
  pair('projects button', '.pj-more button', '#projects .project-grid > button', { ignored: ['x', 'y', 'width'] }),
]

const skills: Pair[] = [
  pair('skills', '[data-sect=competences]', '#skills', { within: 'projects button', ignored: ['x', 'height'] }),
  pair('skills title', '#t-comp', '#skills-title', { within: 'skills' }),
  pair('skills lead', '[data-sect=competences] .lead', '.skills__lead', { within: 'skills title' }),
  pair('skills group', '.sk-g', '.skills__group', { within: 'skills lead', ignored: ['height'] }),
  pair('skills group title', '.sk-h', '.skills__group-title', { within: 'skills group' }),
  pair('skill', '.sk', '.skill__tile', { within: 'skills group' }),
]

const about: Pair[] = [
  pair('about', '[data-sect=apropos]', '#about', { ignored: ['y', 'height'] }),
  pair('about title', '#t-apropos', '#about-title', { within: 'about' }),
  pair('photo', '.ph-f', '.carousel__photo', { within: 'about title', ignored: ['font', 'size', 'weight', 'line', 'colour', 'ground'] }),
  pair('photo button', '.ph-c .ub', '.carousel__controls button', { within: 'photo' }),
  pair('about text', '.ab-p', '.about__text', { within: 'about title', ignored: OTHER_WORDS }),
  pair('interest', '.ab-c', '.interest-card', { ignored: ['y', 'height'] }),
  pair('interest title', '.ab-c .ab-t', '.interest-card__title', { within: 'interest' }),
  pair('interest text', '.ab-c .ab-s', '.interest-card__blurb', { within: 'interest', ignored: OTHER_WORDS }),
  pair('wide interest', '.ab-c.dj', '.interest-card--wide', { ignored: ['y'] }),
  pair('wide interest title', '.ab-c.dj .ab-t', '.interest-card--wide .interest-card__title', { within: 'wide interest' }),
  pair('wide interest link', '.ab-c.dj .more', '.interest-card--wide .interest-card__link', { within: 'wide interest' }),
]

/** The section the visitor ends on; its card holds no CV any more (README decision 88). */
export const contact: Pair[] = [
  pair('contact', '[data-sect=contact]', '#contact', { ignored: ['y', 'height'] }),
  pair('contact title', '#t-contact', '#contact-title', { ignored: ['y'] }),
  pair('contact lead', '.ct-a .lead', '.contact__lead', { within: 'contact title', ignored: OTHER_WORDS }),
  pair('contact availability', '.ct-av', '.contact__availability', { ignored: ['y', ...OTHER_WORDS] }),
  pair('contact kind', '.ct-a .tag', '.contact__kinds li', { within: 'contact availability', ignored: ['y'] }),
  pair('contact card', '.ct-b', '.contact__card', { ignored: ['y', 'height'] }),
  pair('contact label', '.ct-l', '.contact__label', { within: 'contact card' }),
  pair('contact address', '.ct-m', '.contact__email', { within: 'contact card' }),
  pair('write button', '.ct-r .ub.ac', '.contact__write', { within: 'contact card' }),
  pair('copy button', '.ct-r .ub.out', '.contact__actions button', { within: 'contact card' }),
  pair('contact network', '.ct-b .soc', '.contact__social a', { within: 'copy button', ignored: ['y'] }),
]

export const footer: Pair[] = [
  pair('footer', '.ft', '.site-footer', { ignored: ['y'] }),
  pair('footer name', '.ft-n', '.site-footer p.font-mono', { within: 'footer', ignored: ['width'] }),
  pair('footer role', '.ft-r', '.site-footer p.font-mono + p', { within: 'footer', ignored: ['width'] }),
  pair('footer network', '.ft .soc', '.site-footer .footer-link', { within: 'footer', ignored: ['x'] }),
  // Its weight differs (D10), and what that does to its width depends on the fonts of the machine.
  pair('footer link', '.ft-l a', '.site-footer .footer-link--page', { within: 'footer', ignored: ['width'] }),
  pair('footer note', '.ft-c', '.site-footer p.basis-full', { within: 'footer' }),
]

const page: Pair[] = [...header, ...hero, ...steps, ...projects, ...skills, ...about, ...contact, ...footer]
const phoneHeader = header.filter(({ name }) => !['current link', 'link', 'contact link', 'languages', 'language read', 'language link'].includes(name))
/** On a phone the availability line is hidden: the contact section says it. */
const phoneHero = [...phoneHeader, ...hero.filter(({ name }) => name !== 'availability'), ...steps]

export const home: Entry[] = [
  { board: 'Main', url: '/', theme: 'light', pairs: page, sceneHidden: true, maxDifference: 0.2 },
  { board: 'MainSombre', url: '/', theme: 'dark', pairs: page, sceneHidden: true, maxDifference: 0.12 },
  { board: 'Mobile', url: '/', theme: 'light', pairs: phoneHero, sceneHidden: true, maxDifference: 0.07 },
  { board: 'Mobile2', url: '/', theme: 'light', aligned: 'projects title', pairs: [...projects.map(unrooted), ...skills], maxDifference: 0.08 },
  { board: 'Mobile3', url: '/', theme: 'light', aligned: 'contact title', pairs: [...contact, ...footer], maxDifference: 0.15 },
  { board: 'EtatContact', url: '/', theme: 'light', aligned: 'contact title', pairs: contact, maxDifference: 0.27 },
  { board: 'MobileContact', url: '/', theme: 'dark', aligned: 'contact title', pairs: [...contact, ...footer], maxDifference: 0.19 },
]

/** The grid before and after "Voir tous les projets": the movement itself is compared by eye. */
const folded = projects.map(unrooted)
const opened = folded.filter(({ name }) => name !== 'projects button')
/**
 * Presses "Voir tous les projets".
 * @param page The page.
 */
const unfold = async (page: Page) => {
  await page.locator('.project-grid__more').click()
  await page.locator('.project-card').nth(4).waitFor()
}
home.push(
  // The examples of the boards are drawings, the site shows its real projects (C1, C2): hence the opened ceilings.
  { board: 'EtatProjets', url: '/', theme: 'light', aligned: 'projects title', pairs: folded, maxDifference: 0.07 },
  { board: 'EtatProjets-deplie', url: '/', theme: 'light', aligned: 'projects title', pairs: opened, act: unfold, maxDifference: 0.21 },
  { board: 'MobileProjets', url: '/', theme: 'light', aligned: 'projects title', pairs: folded, maxDifference: 0.13 },
  { board: 'MobileProjets-deplie', url: '/', theme: 'light', aligned: 'projects title', pairs: opened, act: unfold, maxDifference: 0.21 },
)

/**
 * Frees a pair from the section before it, absent from the boards that start further down.
 * @param entry The pair.
 * @returns The same pair, its place in the page left out when it was counted from another section.
 */
function unrooted(entry: Pair): Pair {
  return entry.name === 'projects' ? { ...entry, within: undefined, ignored: [...entry.ignored ?? [], 'y'] } : entry
}

/**
 * Keeps the engine of the scene from starting: what is there while it loads stays.
 * @param page The page, before it opens.
 * @returns Once the engine is held.
 */
const holdScene = (page: Page) => page.route(/worker[^/]*\.js/, route => route.abort())

/**
 * The still scene (Spec 24). The boards show its idea, over a page of their own: the port, the boat and the sea are laid
 * out here as the engine draws them, so that nothing moves, and are compared with it by test/e2e/scene-still.spec.ts.
 */
export const loading: Entry[] = [
  { board: 'Chargement', url: '/', theme: 'light', prepare: holdScene, pairs: [], maxDifference: 0.17 },
  { board: 'ChargementSombre', url: '/', theme: 'dark', prepare: holdScene, pairs: [], maxDifference: 0.11 },
  { board: 'ChargementMobile', url: '/', theme: 'light', prepare: holdScene, pairs: [], maxDifference: 0.15 },
]
