import type { Property } from './measure'

/** Why the site and the board differ. */
export type Kind = 'wanted' | 'content' | 'planned' | 'defect'

/** One row of docs/mockup/AUDIT-V1.md: the measured differences it explains. They are listed, and do not fail. */
export interface AuditRow {
  /** Its number in the document: W wanted, C content, P planned, D defect. */
  id: string
  kind: Kind
  /** The names of the pairs, each with the properties that differ; empty when the difference is only seen by eye. */
  covers: Record<string, Property[]>
  /** The boards concerned, when the same pairs match on others or belong to another row there. */
  boards?: string[]
}

/** What the comparison of the public site with its boards found (issue 222). A row that explains nothing any more must go. */
export const audit: AuditRow[] = [
  {
    id: 'W1', kind: 'wanted',
    covers: {
      'code': ['colour'],
      'link': ['colour'],
      'contact label': ['colour'],
      'update': ['colour'],
      'contents title': ['colour'],
      'term': ['colour'],
      'step rank': ['colour'],
      'stop year': ['colour'],
      'setting note': ['colour'],
      'note': ['colour'],
      'format details': ['colour'],
    },
  },
  {
    id: 'W2', kind: 'wanted', boards: ['Erreur403', 'Erreur500', 'Erreur503', 'MobileErreur'],
    covers: {
      'drawing': ['y', 'height'],
      'code': ['y', 'height'],
      'title': ['y', 'font'],
      'text': ['y'],
      'home button': ['y'],
      'retry button': ['y'],
    },
  },
  { id: 'W3', kind: 'wanted', covers: {} },
  { id: 'W4', kind: 'wanted', covers: {} },
  { id: 'W5', kind: 'wanted', covers: {} },
  { id: 'C1', kind: 'content', covers: {} },
  { id: 'C2', kind: 'content', covers: {} },
  {
    id: 'P1', kind: 'planned', boards: ['MobileMenu'],
    covers: {
      'current language': ['x', 'y', 'width', 'height', 'ground'],
      'other language': ['x', 'y', 'width', 'height', 'border', 'colour'],
      'language': ['x', 'line'],
    },
  },
  {
    id: 'P2', kind: 'planned', boards: ['EtatAccessibilite', 'MobileAccessibilite'],
    covers: {
      'text sizes': ['x', 'y', 'width', 'height', 'size', 'weight', 'line', 'colour'],
      'reset': ['y'],
      'panel': ['height'],
    },
  },
  { id: 'P3', kind: 'planned', covers: {} },
  {
    id: 'D1', kind: 'defect',
    covers: {
      'contact link': ['y', 'width', 'height'],
      'accessibility button': ['x', 'y', 'width', 'height'],
      'hero button': ['width'],
      'projects button': ['height'],
      'write button': ['height', 'size', 'weight', 'line'],
      'copy button': ['y', 'height', 'size', 'weight', 'line'],
      'home button': ['x', 'width', 'height', 'size', 'weight', 'line'],
      'retry button': ['x', 'width', 'size', 'line'],
      'contact button': ['y', 'width', 'height'],
      'close button': ['x', 'y', 'width', 'height'],
      'panel close': ['x', 'y', 'width', 'height'],
      'notice button': ['width', 'height'],
      'reset': ['width', 'height', 'weight', 'line', 'radius'],
      'switch': ['x', 'width', 'height', 'border', 'ground'],
    },
  },
  {
    id: 'D2', kind: 'defect',
    covers: {
      'current link': ['line'],
      'link': ['line'],
      'menu link': ['line'],
      'footer role': ['line'],
      'footer network': ['line'],
      'footer link': ['line'],
      'step link': ['line'],
      'alongside': ['line'],
    },
  },
  {
    id: 'D3', kind: 'defect',
    covers: {
      'path title': ['y'],
      'path lead': ['y'],
      'projects': ['y'],
      'projects title': ['y'],
      'projects lead': ['y'],
      'skills': ['y'],
      'skills title': ['y'],
      'skills lead': ['y'],
      'about title': ['y'],
    },
  },
  {
    id: 'D4', kind: 'defect',
    covers: {
      'contact lead': ['size', 'line'],
      'text': ['size', 'line'],
      'lead': ['y', 'width', 'height', 'size', 'line'],
    },
  },
  {
    id: 'D5', kind: 'defect',
    covers: {
      'role': ['y', 'size', 'weight', 'line'],
      'name': ['height', 'size', 'line'],
      'sentence': ['y'],
      'sail button': ['y'],
      'scene': ['height', 'border'],
    },
  },
  {
    id: 'D6', kind: 'defect',
    covers: {
      'project kind': ['colour'],
      'project text': ['height', 'size', 'line'],
      'project tag': ['y'],
    },
  },
  {
    id: 'D7', kind: 'defect',
    covers: {
      'skill': ['x', 'y', 'width', 'height'],
      'skills group': ['radius', 'border'],
      'skills group title': ['x', 'y', 'width'],
      'skill bubble': ['size', 'line', 'radius', 'colour', 'ground'],
    },
  },
  {
    id: 'D8', kind: 'defect',
    covers: {
      'photo': ['y'],
      'photo button': ['y'],
      'about text': ['y'],
      'interest text': ['y'],
      'wide interest title': ['y'],
      'wide interest link': ['x'],
    },
  },
  {
    id: 'D9', kind: 'defect',
    covers: {
      'contact': ['ground'],
      'contact title': ['colour', 'ground'],
      'contact lead': ['ground'],
      'contact availability': ['colour', 'ground'],
      'contact network': ['colour'],
    },
  },
  {
    id: 'D10', kind: 'defect',
    covers: {
      'footer': ['y', 'height'],
      'footer name': ['width'],
      'footer role': ['colour'],
      'footer link': ['x', 'weight'],
      'footer note': ['height', 'size', 'line', 'border', 'colour'],
    },
  },
  {
    id: 'D11', kind: 'defect', boards: ['EtatTheme', 'EtatPlus'],
    covers: {
      'menu': ['x', 'y', 'width', 'height', 'radius', 'border'],
      'choice': ['x', 'y', 'width', 'height', 'radius'],
      'current choice': ['x', 'y', 'width', 'height', 'radius', 'colour', 'ground'],
    },
  },
  {
    id: 'D12', kind: 'defect', boards: ['MobileMenu'],
    covers: {
      'menu': ['x', 'width', 'border'],
      'current link': ['y', 'width', 'colour'],
      'link': ['y', 'width'],
    },
  },
  {
    id: 'D13', kind: 'defect',
    covers: {
      'panel': ['x', 'y', 'width', 'radius', 'border'],
      'panel title': ['width'],
      'setting': ['width', 'size', 'weight', 'line', 'border', 'colour'],
      'setting name': ['y', 'width', 'line'],
      'setting note': ['y', 'width', 'line'],
    },
  },
  {
    id: 'D14', kind: 'defect',
    covers: {
      'notice': ['y', 'height'],
      'notice drawing': ['y'],
      'notice link': ['x', 'y', 'width'],
    },
  },
  {
    id: 'D15', kind: 'defect', boards: ['MobileProjet'],
    covers: {
      'window': ['x', 'width'],
      'head': ['width'],
      'title': ['width'],
      'summary': ['width'],
      'text': ['x', 'width'],
      'list': ['x', 'width'],
      'tag': ['x'],
      'pictures': ['width'],
      'first picture': ['width'],
      'note': ['x', 'width'],
    },
  },
  {
    id: 'D16', kind: 'defect', boards: ['EtatEtape', 'EtatProjet', 'MobileProjet'],
    covers: {
      window: ['radius'],
      head: ['height'],
      title: ['y', 'height', 'line'],
      kind: ['y', 'font', 'line'],
      restricted: ['x', 'y', 'line'],
      summary: ['y'],
      pictures: ['y'],
      organisation: ['y', 'width', 'height', 'size', 'line'],
      dates: ['y', 'font'],
      sector: ['y', 'font'],
    },
  },
  {
    id: 'D17', kind: 'defect',
    covers: {
      'step kind': ['y', 'colour'],
      'step title': ['y'],
      'step rank': ['y'],
      'step place': ['y', 'font'],
      'step dates': ['y', 'font'],
      'step alongside': ['y'],
      'legend': ['y'],
      'map': ['y'],
      'previous arrow': ['y', 'border', 'colour', 'ground'],
      'next arrow': ['y'],
    },
  },
  {
    id: 'D18', kind: 'defect',
    covers: {
      'close button': ['ground'],
      'count': ['line', 'ground'],
      'caption': ['ground'],
    },
  },
  {
    id: 'D19', kind: 'defect', boards: ['Erreur'],
    covers: {
      code: ['font', 'weight'],
      title: ['y'],
    },
  },
  {
    id: 'D20', kind: 'defect', boards: ['Erreur403', 'Erreur500', 'Erreur503', 'MobileErreur'],
    covers: {
      'drawing': ['ground'],
      'code': ['font', 'weight', 'line', 'ground'],
      'title': ['ground'],
      'text': ['colour', 'ground'],
      'home button': ['border', 'colour', 'ground'],
      'retry button': ['border', 'ground'],
    },
  },
  {
    id: 'D21', kind: 'defect', boards: ['Legal'],
    covers: {
      update: ['y', 'font', 'size', 'line'],
      facts: ['y'],
      contents: ['y'],
      card: ['y'],
    },
  },
  {
    id: 'D22', kind: 'defect',
    covers: {
      'section wave': ['stroke'],
      'map wave': ['stroke'],
      'stop drawing': ['colour'],
      'legend drawing': ['colour'],
    },
  },
  { id: 'D23', kind: 'defect', covers: { backdrop: ['ground'] } },
  { id: 'D24', kind: 'defect', covers: {} },
]
