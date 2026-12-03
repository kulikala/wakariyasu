export interface AnchorRect {
  left: number
  bottom: number
}

export interface Position {
  x: number
  y: number
}

// Put the card just below the link, inside the left and right edges of the viewport.
export function computePosition(rect: AnchorRect, cardWidth: number, viewportWidth: number): Position {
  return {
    x: Math.max(8, Math.min(rect.left, viewportWidth - cardWidth - 8)),
    y: rect.bottom + 6,
  }
}

// A claude.ai artifact link, in the forms claude.ai/artifact/<id> and claude.ai/code/artifact/<id>.
export function isArtifact(url: string): boolean {
  return /^https:\/\/claude\.ai\/(code\/)?artifact\//.test(url)
}
