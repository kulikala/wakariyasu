import test from 'node:test'
import assert from 'node:assert/strict'
import installCopySelection from '../src/index.ts'
import {
  computePosition,
  selectionRects,
  topCenterBand,
  type SelectionRect,
} from '../src/position.ts'
import {
  isSelectionBlocked,
  rememberSelectionText,
  type SelectionState,
} from '../src/selection.ts'

test('default export is the install function', () => {
  assert.equal(typeof installCopySelection, 'function')
})

function rect(left: number, top: number, right: number, bottom: number): SelectionRect {
  return { left, top, right, bottom }
}

function overlaps(a: SelectionRect, b: SelectionRect): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
}

test('the top centre band sits above the first line', () => {
  assert.deepEqual(topCenterBand(rect(100, 200, 500, 220)), {
    left: 204,
    right: 396,
    top: 156,
    bottom: 208,
  })
})

test('a pointer places the button right of the last line', () => {
  assert.deepEqual(
    computePosition({
      first: rect(100, 200, 500, 220),
      last: rect(100, 260, 500, 280),
      viewport: { width: 1000, height: 800 },
      pointer: 'pointer',
    }),
    { x: 506, y: 258 },
  )
})

test('a pointer keeps the button out of the top centre band near a short line', () => {
  const first = rect(480, 200, 520, 220)
  const last = rect(480, 200, 520, 220)
  const position = computePosition({
    first,
    last,
    viewport: { width: 1000, height: 800 },
    pointer: 'pointer',
  })
  assert.deepEqual(position, { x: 526, y: 226 })
  assert.equal(overlaps(rect(position.x, position.y, position.x + 24, position.y + 24), topCenterBand(first)), false)
})

test('a pointer clamps at the right edge and still avoids the band', () => {
  const first = rect(480, 200, 520, 220)
  const last = rect(480, 200, 520, 220)
  const position = computePosition({
    first,
    last,
    viewport: { width: 540, height: 400 },
    pointer: 'pointer',
  })
  assert.deepEqual(position, { x: 508, y: 226 })
  assert.equal(overlaps(rect(position.x, position.y, position.x + 24, position.y + 24), topCenterBand(first)), false)
})

test('a touch places the button under the end of the last line', () => {
  assert.deepEqual(
    computePosition({
      first: rect(100, 200, 500, 220),
      last: rect(100, 260, 500, 280),
      viewport: { width: 1000, height: 800 },
      pointer: 'touch',
    }),
    { x: 488, y: 286 },
  )
})

test('a touch clamps at the right edge', () => {
  assert.deepEqual(
    computePosition({
      first: rect(900, 200, 990, 220),
      last: rect(900, 200, 990, 220),
      viewport: { width: 1000, height: 800 },
      pointer: 'touch',
    }),
    { x: 968, y: 226 },
  )
})

test('a touch clamps at the bottom edge and still avoids the band', () => {
  const first = rect(100, 260, 500, 280)
  const position = computePosition({
    first,
    last: first,
    viewport: { width: 1000, height: 300 },
    pointer: 'touch',
  })
  assert.deepEqual(position, { x: 488, y: 268 })
  assert.equal(overlaps(rect(position.x, position.y, position.x + 24, position.y + 24), topCenterBand(first)), false)
})

test('a custom button size is used for the edges', () => {
  assert.deepEqual(
    computePosition({
      first: rect(100, 200, 500, 220),
      last: rect(100, 260, 500, 280),
      viewport: { width: 1000, height: 800 },
      pointer: 'touch',
      button: { width: 40, height: 30 },
    }),
    { x: 480, y: 286 },
  )
})

test('selection rects skip empty entries and keep the first and last lines', () => {
  assert.deepEqual(
    selectionRects([
      rect(0, 0, 0, 0),
      rect(10, 20, 110, 40),
      rect(10, 50, 60, 70),
      rect(0, 0, 0, 0),
    ]),
    { first: rect(10, 20, 110, 40), last: rect(10, 50, 60, 70) },
  )
  assert.equal(selectionRects([]), null)
})

test('a remembered selection is not replaced by an empty one', () => {
  assert.equal(rememberSelectionText('alpha', 'beta'), 'beta')
  assert.equal(rememberSelectionText('alpha', ''), 'alpha')
  assert.equal(rememberSelectionText('alpha', '   '), 'alpha')
  assert.equal(rememberSelectionText('', 'beta'), 'beta')
})

function selectionState(overrides: Partial<SelectionState> = {}): SelectionState {
  return {
    selected: 'some text',
    hasAnchor: true,
    anchorInsideRoot: true,
    anchorInField: false,
    focusInField: false,
    rangeCount: 1,
    ...overrides,
  }
}

test('a normal text selection is not blocked', () => {
  assert.equal(isSelectionBlocked(selectionState()), false)
})

test('a selection inside an input or textarea is blocked', () => {
  assert.equal(isSelectionBlocked(selectionState({ anchorInField: true })), true)
})

test('a selection while focus is in a form field is blocked', () => {
  assert.equal(isSelectionBlocked(selectionState({ focusInField: true })), true)
})

test('a selection outside the root is blocked', () => {
  assert.equal(isSelectionBlocked(selectionState({ anchorInsideRoot: false })), true)
})

test('a selection without an anchor or range is blocked', () => {
  assert.equal(isSelectionBlocked(selectionState({ hasAnchor: false })), true)
  assert.equal(isSelectionBlocked(selectionState({ rangeCount: 0 })), true)
})

test('an empty or whitespace selection is blocked', () => {
  assert.equal(isSelectionBlocked(selectionState({ selected: '' })), true)
  assert.equal(isSelectionBlocked(selectionState({ selected: '   ' })), true)
})
