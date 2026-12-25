import { SITE_URL } from '../../shared/seo'
import { DAY, NIGHT } from './palette'

const TEXT_FACE = 'ui-sans-serif,system-ui,-apple-system,\'Segoe UI\',Roboto,Helvetica,Arial,sans-serif'
const CODE_FACE = 'ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,\'Liberation Mono\',monospace'
const TITLE_FACE = 'Chewy,ui-rounded,system-ui,\'Segoe UI\',Arial,sans-serif'

/** A paragraph of the message. */
const paragraph = { margin: '0 0 14px', fontFamily: TEXT_FACE, fontSize: '16px', lineHeight: '25.6px', color: DAY.text }

/** A line of the foot. */
const foot = { margin: '0 0 8px', fontFamily: TEXT_FACE, fontSize: '14px', lineHeight: '21.7px', color: DAY.onDeep }

/** The styles written on each element: many mail apps read no other. */
export const styles = {
  ground: { margin: '0', padding: '0', backgroundColor: DAY.ground },
  // What every text inherits, for the mail apps that do. `border-collapse: separate`, or the rounded corners are lost.
  card: { maxWidth: '100%', margin: '0 auto', border: `1px solid ${DAY.line}`, borderRadius: '14px', borderCollapse: 'separate', overflow: 'hidden', backgroundColor: DAY.paper, fontFamily: TEXT_FACE, fontSize: '16px', lineHeight: '24px', color: DAY.text },
  top: { padding: '14px 32px' },
  wordmark: { fontFamily: CODE_FACE, fontSize: '18px', lineHeight: '28px', fontWeight: '700', letterSpacing: '-.02em', color: DAY.strong },
  band: { display: 'block', width: '100%', height: 'auto', border: '0' },
  body: { padding: '26px 32px 30px' },
  title: { margin: '0 0 16px', fontFamily: TITLE_FACE, fontSize: '30px', lineHeight: '33px', fontWeight: '400', letterSpacing: '.005em', color: DAY.strong },
  paragraph,
  // The room above keeps its small type on the line of the text around it.
  referenceLine: { ...paragraph, padding: '4px 0 0' },
  reference: { fontFamily: CODE_FACE, fontSize: '14px', lineHeight: '22.4px', color: DAY.muted },
  brief: { margin: '22px 0', border: `1px solid ${DAY.line}`, borderRadius: '12px', borderCollapse: 'separate', backgroundColor: DAY.tint },
  briefInside: { padding: '14px 18px 16px' },
  briefTitle: { margin: '0 0 10px', fontFamily: CODE_FACE, fontSize: '12px', lineHeight: '18px', fontWeight: '700', letterSpacing: '.04em', textTransform: 'uppercase', color: DAY.link },
  factLabel: { width: '92px', padding: '2px 0 0', fontFamily: CODE_FACE, fontSize: '12px', lineHeight: '18px', textAlign: 'left', fontWeight: '400', color: DAY.muted },
  factSpace: { width: '12px', fontSize: '0' },
  fact: { padding: '0', fontFamily: TEXT_FACE, fontSize: '15px', lineHeight: '22.5px', color: DAY.strong },
  actions: { margin: '22px 0 26px' },
  // The colour and the room are on the cell too: Outlook for Windows ignores the padding of a link.
  buttonCell: { 'borderRadius': '9999px', 'backgroundColor': DAY.accent, 'mso-padding-alt': '11px 26px' },
  button: { display: 'inline-block', padding: '11.2px 26px', borderRadius: '9999px', fontFamily: TEXT_FACE, fontSize: '16px', lineHeight: '25.6px', fontWeight: '700', textAlign: 'center', textDecoration: 'none', color: DAY.onAccent },
  besideButton: { padding: '0 0 0 20px', fontFamily: TEXT_FACE, fontSize: '16px', lineHeight: '25.6px' },
  link: { color: DAY.link },
  cvLink: { display: 'inline-block', color: DAY.link },
  files: { margin: '20px 0 26px' },
  file: { border: `1px solid ${DAY.edge}`, borderRadius: '12px', borderCollapse: 'separate' },
  fileIcon: { width: '18px', padding: '8px 12px 8px 14px' },
  fileText: { padding: '8px 14px 8px 0', fontFamily: TEXT_FACE, fontSize: '16px', lineHeight: '24px' },
  fileLink: { fontWeight: '700', textDecoration: 'none', color: DAY.strong },
  fileFormat: { fontSize: '13px', lineHeight: '19.5px', color: DAY.muted },
  signature: { borderTop: `1px solid ${DAY.line}` },
  signatureImage: { width: '42px', padding: '18px 14px 0 0' },
  signatureText: { padding: '18px 0 0', fontFamily: TEXT_FACE, fontSize: '14.5px', lineHeight: '21.75px', color: DAY.text },
  muted: { color: DAY.muted },
  strong: { fontWeight: '700', color: DAY.strong },
  foot: { padding: '20px 32px 22px', backgroundColor: DAY.deep, fontSize: '14px', lineHeight: '21.7px', color: DAY.onDeep },
  footLine: foot,
  footLast: { ...foot, margin: '0' },
  footLink: { color: DAY.onDeep },
} as const

/**
 * The style blocks of the head, for the mail apps that read them. One per subject: Gmail drops a whole block when it meets a
 * rule it does not know, and the others stay.
 */
export const blocks = [
  // The site's own file: opening an e-mail asks nothing of a third party.
  `@font-face{font-family:Chewy;font-weight:400;src:url(${SITE_URL}/mail/chewy.woff2) format("woff2")}`,
  // Phones: narrower margins, the button on the whole width, each fact under its label.
  `@media (max-width:480px){.top{padding:12px 20px!important}.bdy{padding:22px 20px 26px!important}.ftm{padding:18px 20px 20px!important}.ttl{font-size:27px!important;line-height:29.7px!important}`
  + '.act td{display:block!important;width:auto!important}.act a.btn{display:block!important}.act .bes{padding:10px 0 0!important}'
  + '.fct th,.fct td{display:block!important;width:auto!important;padding:0!important;height:auto!important}.fct th{padding:2px 0!important}.fct td{margin-bottom:10px}.fct tr:last-child td{margin-bottom:8px}.fct .gap,.fct .gap td,.fct td.spc{display:none!important}}',
  // On a narrow screen the band keeps its height and loses its sides, rather than shrinking.
  '@supports (object-fit:cover){.bnd{height:124px!important;object-fit:cover;object-position:50% 100%}}',
  // The night of the site, where the mail app follows the theme of the system.
  `@media (prefers-color-scheme:dark){.gnd{background-color:${NIGHT.ground}!important}.crd{background-color:${NIGHT.paper}!important;border-color:${NIGHT.line}!important}.sig{border-color:${NIGHT.line}!important}`
  + `.txt{color:${NIGHT.text}!important}.stg{color:${NIGHT.strong}!important}.mut{color:${NIGHT.muted}!important}.lnk{color:${NIGHT.link}!important}`
  + `.brf{background-color:${NIGHT.tint}!important;border-color:${NIGHT.line}!important}.fil{border-color:${NIGHT.edge}!important}.ftm{background-color:${NIGHT.deep}!important}}`,
]

/**
 * For Outlook on Windows alone, which draws an unknown typeface as Times. Added once the e-mail is rendered: the renderer
 * removes every comment.
 */
export const OUTLOOK_HEAD = '<!--[if mso]><style>*{font-family:"Segoe UI",Arial,sans-serif!important}</style><![endif]-->'
