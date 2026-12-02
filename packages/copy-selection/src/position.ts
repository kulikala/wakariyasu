export interface PositionRect {
  right: number
  top: number
}

export interface Position {
  x: number
  y: number
}

export function computePosition(rect: PositionRect, viewportWidth: number): Position {
  return {
    x: Math.min(Math.max(rect.right + 4, 4), viewportWidth - 32),
    y: Math.max(rect.top - 30, 4),
  }
}
