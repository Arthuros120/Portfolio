import type { Page } from '@playwright/test'
import { packResources } from '../../../modules/resources/list'
import type { ResourcesAnswer } from '../../../shared/admin/resources'
import { cvsAnswer } from '../../cvsAnswer'
import { answerWith, NOTE, SESSION, shellPairs, TODAY } from '../admin'
import type { Entry, Pair } from '../manifest'

// The screen "Ressources" (issue 259), with the real files of the kit. The kit holds eight visuals more than its board,
// those that Spec 27 asks for: the sections under it start lower, and are measured from their own title.

const { list, files } = packResources('.')
const answer: ResourcesAnswer = { ...list, cvs: cvsAnswer().files.map(({ id, fileName, pages }) => ({ id, fileName, pages })) }

/**
 * Answers the API of the area, small pictures included.
 * @param page The page.
 */
async function prepare(page: Page) {
  await answerWith({ ...SESSION, resources: answer })(page)
  await page.route('**/api/admin/resources/*', route => route.fulfill({ contentType: 'image/webp', body: files.get(new URL(route.request().url()).pathname.split('/').at(-1)!)!.content }))
}

/**
 * Finds the card of a resource.
 * @param title Its title.
 * @returns What finds it on the site.
 */
const card = (title: string): Pair['site'] => page => page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: title, exact: true }) })

const pairs: Pair[] = [
  ...shellPairs,
  { name: 'current entry', board: '.sb nav .cur', site: page => page.getByRole('navigation').locator('[aria-current]') },
  { name: 'languages', board: '.seg', site: page => page.getByRole('group', { name: 'Langue des fichiers' }) },
  { name: 'themes', board: '.seg >> nth=1', site: page => page.getByRole('group', { name: 'Thème des fichiers' }) },
  { name: 'chosen theme', board: '.seg >> nth=1 >> .on', site: page => page.getByRole('button', { name: 'Clair', exact: true }) },
  { name: 'lead', board: '.lead2', site: page => page.getByText('Tes fichiers au même endroit') },
  { name: 'kit title', board: '.grp h2', site: page => page.getByRole('heading', { name: /^Kit de marque/ }), ignored: ['width'] },
  { name: 'kit count', board: '.grp h2 .n', site: page => page.locator('.resources__count').first(), ignored: ['width'] },
  { name: 'archive', board: '.grp .ub', site: page => page.getByRole('link', { name: /tout le kit/ }) },
  { name: 'banner', board: '.res.w2', site: card('Bannière LinkedIn') },
  { name: 'banner picture', board: '.res.w2 .well svg', site: page => card('Bannière LinkedIn')(page).getByRole('img') },
  { name: 'option', board: '.opt', site: page => page.locator('.resource__option') },
  { name: 'card', board: '.kit .res:not(.w2)', site: card('Image de partage') },
  { name: 'well', board: '.kit .res:not(.w2) .well', site: page => card('Image de partage')(page).locator('.resource__well') },
  { name: 'card title', board: '.kit .res:not(.w2) h3', site: page => page.getByRole('heading', { name: 'Image de partage' }) },
  { name: 'card file', board: '.kit .res:not(.w2) .fn', site: page => page.getByText('partage-fr-clair.png') },
  { name: 'card details', board: '.kit .res:not(.w2) .mt', site: page => page.getByText('1200 × 630 px') },
  { name: 'download', board: '.kit .res:not(.w2) .dls .ub', site: page => card('Image de partage')(page).getByRole('link') },
  { name: 'business card title', board: '.g2 .grp h2', site: page => page.getByRole('heading', { name: 'Carte de visite' }), ignored: ['y'] },
  { name: 'business card', within: 'business card title', board: '.g2 .res', site: card('Recto et verso') },
  { name: 'business card picture', within: 'business card title', board: '.g2 .well', site: page => card('Recto et verso')(page).locator('.resource__well') },
  { name: 'CV title', within: 'business card title', board: '.g2 .grp h2 >> nth=1', site: page => page.getByRole('heading', { name: /^CV/ }) },
  { name: 'CVs', within: 'business card title', board: '.g2 .pn', site: page => page.locator('.resources__cvs') },
  { name: 'CV', within: 'business card title', board: '.g2 .rw', site: page => page.locator('.resources__cvs li') },
  { name: 'drawings title', board: '.mn > div > .grp >> nth=-1 >> h2', site: page => page.getByRole('heading', { name: /^Illustrations du site/ }), ignored: ['y'] },
  { name: 'drawing group', within: 'drawings title', board: '.flt.on', site: page => page.getByRole('button', { name: /^Pièces de la scène/ }) },
  { name: 'drawing', within: 'drawings title', board: '.ills .res', site: card('Le voilier') },
  { name: 'drawing title', within: 'drawings title', board: '.ills h3', site: page => page.getByRole('heading', { name: 'Le voilier' }) },
  // The file says its theme, as those of the kit: the two of a drawing have the same name in the repository. The longest
  // name then takes two lines, and what follows starts lower.
  { name: 'drawing file', within: 'drawings title', board: '.ills .fn', site: page => page.getByText('scene-voilier-clair') },
  { name: 'letters', within: 'drawings title', board: '.mn p:has(> .ic)', site: page => page.locator('.resources__letters'), ignored: ['y'] },
]

// The ceiling is that of the eight visuals more, which push the sections under the kit.
export const resourceEntries: Entry[] = [
  { board: 'AdminRessources', url: '/admin/ressources', theme: 'light', date: TODAY, masks: [NOTE], maxDifference: 0.08, prepare, pairs },
]
