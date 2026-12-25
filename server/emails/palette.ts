// The colours of the e-mails (Spec 22), those of the V2 mockup. A mail app knows no CSS variable: the values are written here,
// the only place that holds them, and test/server/mails.test.ts checks those the site has as tokens against main.css.

/** The colours of one theme. */
export type MailPalette = typeof DAY

/** The site by day. */
export const DAY = {
  ground: '#f1f5f9',
  paper: '#ffffff',
  text: '#314158',
  strong: '#0f172b',
  muted: '#62748e',
  line: '#e2e8f0',
  edge: '#cad5e2',
  link: '#0069a8',
  tint: '#f3faff',
  accent: '#ffc233',
  onAccent: '#0f172b',
  deep: '#0069a8',
  onDeep: '#ffffff',
}

/** The site by night. The accent and its text do not change. */
export const NIGHT: MailPalette = {
  ...DAY,
  ground: '#1d293d',
  paper: '#0f172b',
  text: '#e2e8f0',
  strong: '#ffffff',
  muted: '#90a1b9',
  line: '#1d293d',
  edge: '#314158',
  link: '#00bcff',
  tint: '#121f36',
  deep: '#0a1222',
}
