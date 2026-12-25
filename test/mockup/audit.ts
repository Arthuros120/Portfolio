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
      'project kind': ['colour'],
    },
  },
  {
    id: 'W2', kind: 'wanted', boards: ['Erreur403', 'Erreur500', 'Erreur503', 'MobileErreur'],
    covers: {
      'drawing': ['y', 'height'],
      'code': ['y'],
      'title': ['y', 'font'],
      'text': ['y'],
      'home button': ['y'],
      'retry button': ['y'],
    },
  },
  { id: 'W3', kind: 'wanted', covers: {} },
  { id: 'W4', kind: 'wanted', covers: {} },
  { id: 'W5', kind: 'wanted', covers: {} },
  { id: 'W6', kind: 'wanted', covers: { 'sail button': ['y'] } },
  { id: 'C1', kind: 'content', covers: {} },
  { id: 'C2', kind: 'content', covers: {} },
  {
    id: 'P1', kind: 'planned', boards: ['MobileMenu'],
    covers: {
      'current language': ['x', 'ground'],
      'other language': ['border', 'colour'],
      'language': ['line'],
    },
  },
  {
    id: 'P2', kind: 'planned', boards: ['EtatAccessibilite', 'MobileAccessibilite'],
    covers: {
      'text sizes': ['x', 'y', 'width', 'height'],
      'reset': ['y'],
      'panel': ['height'],
    },
  },
  { id: 'P3', kind: 'planned', covers: {} },
]
