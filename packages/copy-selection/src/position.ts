export interface SelectionRect {
  left: number
  top: number
  right: number
  bottom: number
  width?: number
  height?: number
}

export interface Size {
  width: number
  height: number
}

export interface Position {
  x: number
  y: number
}

export type PointerKind = 'touch' | 'pointer'

export interface PositionOptions {
  first: SelectionRect
  last: SelectionRect
  viewport: Size
  pointer: PointerKind
  button?: Size
}

export const POSITION_MARGIN = 8
export const POSITION_GAP = 6
export const DEFAULT_BUTTON_SIZE: Size = { width: 24, height: 24 }

// The artifact host draws its "comment" button above the top centre of the selection.
export const TOP_CENTER_BAND = { halfWidth: 96, above: 44, below: 8 }

function widthOf(rect: SelectionRect): number {
  return rect.width ?? rect.right - rect.left
}

function heightOf(rect: SelectionRect): number {
  return rect.height ?? rect.bottom - rect.top
}

export function topCenterBand(first: SelectionRect): SelectionRect {
  const center = (first.left + first.right) / 2
  return {
    left: center - TOP_CENTER_BAND.halfWidth,
    right: center + TOP_CENTER_BAND.halfWidth,
    top: first.top - TOP_CENTER_BAND.above,
    bottom: first.top + TOP_CENTER_BAND.below,
  }
}

function clamp(position: Position, button: Size, viewport: Size): Position {
  const maxX = Math.max(POSITION_MARGIN, viewport.width - button.width - POSITION_MARGIN)
  const maxY = Math.max(POSITION_MARGIN, viewport.height - button.height - POSITION_MARGIN)
  return {
    x: Math.min(Math.max(position.x, POSITION_MARGIN), maxX),
    y: Math.min(Math.max(position.y, POSITION_MARGIN), maxY),
  }
}

function rectAt(position: Position, button: Size): SelectionRect {
  return {
    left: position.x,
    top: position.y,
    right: position.x + button.width,
    bottom: position.y + button.height,
  }
}

function overlaps(a: SelectionRect, b: SelectionRect): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
}

export function computePosition(options: PositionOptions): Position {
  const { first, last, viewport, pointer } = options
  const button = options.button ?? DEFAULT_BUTTON_SIZE
  const band = topCenterBand(first)
  const lastHeight = heightOf(last)

  const centeredY = last.top + (lastHeight - button.height) / 2
  const endX = last.right - button.width / 2
  const belowY = last.bottom + POSITION_GAP
  const lowerY = belowY + button.height + POSITION_GAP

  const candidates: Position[] =
    pointer === 'touch'
      ? [
          // Under the end of the last line, near where the selection ends.
          { x: endX, y: belowY },
          { x: endX, y: lowerY },
          { x: last.right + POSITION_GAP, y: last.bottom - button.height },
          { x: last.left - POSITION_GAP - button.width, y: last.bottom - button.height },
          { x: last.left, y: belowY },
        ]
      : [
          // Right of the last line, beside the line.
          { x: last.right + POSITION_GAP, y: centeredY },
          { x: last.right + POSITION_GAP, y: belowY },
          { x: last.left - POSITION_GAP - button.width, y: centeredY },
          { x: last.right - button.width, y: belowY },
          { x: last.right - button.width, y: lowerY },
        ]

  for (const candidate of candidates) {
    const position = clamp(candidate, button, viewport)
    if (!overlaps(rectAt(position, button), band)) return position
  }

  // Every candidate meets the band (a very small viewport): go below it.
  return clamp(
    {
      x: pointer === 'touch' ? endX : last.right + POSITION_GAP,
      y: Math.max(belowY, band.bottom + POSITION_GAP),
    },
    button,
    viewport,
  )
}

export function selectionRects(rects: ArrayLike<SelectionRect>): { first: SelectionRect; last: SelectionRect } | null {
  let first: SelectionRect | null = null
  let last: SelectionRect | null = null
  for (const rect of Array.from(rects)) {
    if (widthOf(rect) <= 0 && heightOf(rect) <= 0) continue
    if (!first) first = rect
    last = rect
  }
  return first && last ? { first, last } : null
}
