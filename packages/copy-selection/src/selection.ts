export interface SelectionState {
  selected: string
  hasAnchor: boolean
  anchorInsideRoot: boolean
  anchorInField: boolean
  focusInField: boolean
  rangeCount: number
}

// The button is only for text a reader selected in the page, outside form fields.
export function isSelectionBlocked(state: SelectionState): boolean {
  return !state.selected.trim() ||
    !state.hasAnchor ||
    !state.anchorInsideRoot ||
    state.anchorInField ||
    state.focusInField ||
    state.rangeCount === 0
}

// Keep the last text a reader selected. A touch can clear the selection before the
// button is pressed, so an empty update must not replace the remembered text.
export function rememberSelectionText(previous: string, selected: string): string {
  return selected.trim() ? selected : previous
}
