export function computePosition(rect, viewportWidth) {
  return {
    x: Math.min(Math.max(rect.right + 4, 4), viewportWidth - 32),
    y: Math.max(rect.top - 30, 4),
  }
}
