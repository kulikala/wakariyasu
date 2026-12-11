// Puts what the wk- elements of a page hold together as one report, so that the answer text and the keys to restore are
// built from the same data as the parts that write the answers.
import type { Effort, SectionData, StatusReport } from '../lib/types.ts'

export interface Piece {
  section?: SectionData
  // The effort a section belongs to; a section outside an effort has none (it is the page's own).
  scope?: string | null
  effort?: Effort
  meta?: { title?: string; asOf?: string }
}

export function collectReport (pieces: Iterable<Piece>, fallbackTitle = ''): StatusReport {
  const sections: SectionData[] = []
  const efforts: Effort[] = []
  const scoped: { scope: string; section: SectionData }[] = []
  let title = ''
  let asOf: string | undefined
  for (const piece of pieces) {
    if (piece.section) {
      if (piece.scope) scoped.push({ scope: piece.scope, section: piece.section })
      else sections.push(piece.section)
    }
    if (piece.effort) efforts.push(piece.effort)
    if (piece.meta?.title) title = piece.meta.title
    if (piece.meta?.asOf) asOf = piece.meta.asOf
  }
  // A section placed alone with a scope belongs to the effort of that id: the effort element when the page has one, and
  // otherwise an effort that has nothing but this id.
  for (const { scope, section } of scoped) {
    const at = efforts.findIndex(effort => effort.id === scope)
    if (at >= 0) efforts[at] = { ...efforts[at], sections: [...efforts[at].sections, section] }
    else efforts.push({ id: scope, name: scope, state: 'run', sections: [section] })
  }
  return { schemaVersion: 3, title: title || fallbackTitle, asOf, efforts, sections }
}
