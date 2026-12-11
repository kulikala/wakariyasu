import {
  computePosition,
  selectionRects,
  DEFAULT_BUTTON_SIZE,
  type SelectionRect,
} from './position.ts'
import { isSelectionBlocked, rememberSelectionText } from './selection.ts'

const STYLE_ID = 'wakariyasu-copy-selection-style'

const COPY_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>'

const CHECK_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>'

const STYLE = `
.wakariyasu-copy-selection {
  position: fixed;
  z-index: 50;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: 4px;
  border: 1px solid var(--copy-selection-border, color-mix(in oklab, CanvasText 20%, transparent));
  border-radius: 6px;
  background: var(--copy-selection-bg, Canvas);
  color: var(--copy-selection-fg, CanvasText);
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.12), 0 2px 8px rgb(0 0 0 / 0.08);
  font: inherit;
  line-height: 0;
  cursor: pointer;
}
.wakariyasu-copy-selection[hidden] {
  display: none;
}
.wakariyasu-copy-selection:focus-visible {
  outline: 2px solid var(--copy-selection-fg, CanvasText);
  outline-offset: 2px;
}
.wakariyasu-copy-selection-notice {
  position: fixed;
  z-index: 50;
  box-sizing: border-box;
  max-width: min(20rem, calc(100vw - 16px));
  margin: 0;
  padding: 3px 8px;
  border: 1px solid var(--copy-selection-border, color-mix(in oklab, CanvasText 20%, transparent));
  border-radius: 6px;
  background: var(--copy-selection-bg, Canvas);
  color: var(--copy-selection-error, #b3372b);
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.12);
  font-size: 12px;
  line-height: 1.4;
}
.wakariyasu-copy-selection-live {
  position: fixed;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.wakariyasu-copy-selection-notice[hidden] {
  display: none;
}
`

export interface CopySelectionOptions {
  root?: Element
  copy?: string
  copied?: string
  failed?: string
  className?: string
}

function ensureStyle(): void {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = STYLE
  document.head.append(style)
}

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {}
  // Selecting the hidden textarea clears the reader's selection; keep its ranges and put them back.
  const selection = window.getSelection()
  const ranges = selection ? Array.from({ length: selection.rangeCount }, (_, i) => selection.getRangeAt(i)) : []
  const area = document.createElement('textarea')
  area.value = value
  area.style.cssText = 'position:fixed;opacity:0'
  document.body.append(area)
  area.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {}
  area.remove()
  if (selection) {
    selection.removeAllRanges()
    ranges.forEach(range => selection.addRange(range))
  }
  return ok
}

function isTouchPointer(): boolean {
  if (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) return true
  return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches
}

function rangeRects(range: Range): SelectionRect[] {
  const rects: SelectionRect[] = []
  const list = range.getClientRects()
  for (let i = 0; i < list.length; i++) {
    const rect = list[i]
    if (rect.width > 0 || rect.height > 0) rects.push(rect)
  }
  if (rects.length === 0) {
    const rect = range.getBoundingClientRect()
    if (rect.width > 0 || rect.height > 0) rects.push(rect)
  }
  return rects
}

export function installCopySelection(options: CopySelectionOptions = {}): () => void {
  const root = options.root || document.body
  const words = {
    copy: options.copy ?? 'Copy',
    copied: options.copied ?? 'Copied',
    failed: options.failed ?? 'Copy failed',
  }

  ensureStyle()

  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'wakariyasu-copy-selection'
  if (options.className) {
    for (const name of options.className.split(/\s+/)) {
      if (name) button.classList.add(name)
    }
  }
  button.hidden = true
  button.innerHTML = COPY_ICON
  button.setAttribute('aria-label', words.copy)
  button.title = words.copy

  const notice = document.createElement('p')
  notice.className = 'wakariyasu-copy-selection-notice'
  notice.textContent = words.failed
  notice.hidden = true

  // Screen readers hear the result from a status region that stays in the page and is only visually hidden: a label
  // change on the button and a region that is shown only on failure are not announced reliably.
  const live = document.createElement('span')
  live.className = 'wakariyasu-copy-selection-live'
  live.setAttribute('role', 'status')

  document.body.append(button, notice, live)

  let selectionText = ''
  let copied = false
  let failed = false
  let x = 0
  let y = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let resetTimer: ReturnType<typeof setTimeout> | undefined
  let lastPressAt = 0
  let disposed = false
  // VoiceOver skips a status message identical to the one before it, even after the region was emptied, so a repeated
  // message gets a no-break space, which is not read aloud.
  let lastMessage = ''
  function announce (message: string): void {
    const text = message === lastMessage ? `${message}\u00A0` : message
    lastMessage = text
    live.textContent = text
  }

  function hide(): void {
    notice.hidden = true
    if (failed) live.textContent = ''
    failed = false
    if (!copied) button.hidden = true
  }

  function currentSelection(): { selection: Selection; selected: string; blocked: boolean } | null {
    const selection = typeof window.getSelection === 'function' ? window.getSelection() : null
    if (!selection) return null
    const selected = selection.isCollapsed ? '' : selection.toString()
    const anchorNode = selection.anchorNode
    const anchor: Element | null = anchorNode
      ? anchorNode.nodeType === 1
        ? (anchorNode as Element)
        : anchorNode.parentElement
      : null
    const active = document.activeElement
    const blocked = isSelectionBlocked({
      selected,
      hasAnchor: anchor !== null,
      anchorInsideRoot: anchor !== null && root.contains(anchor),
      anchorInField: anchor !== null && anchor.closest('input, textarea') !== null,
      focusInField: active !== null && active.matches('input, textarea'),
      rangeCount: selection.rangeCount,
    })
    return { selection, selected, blocked }
  }

  function capture(): void {
    const current = currentSelection()
    if (!current || current.blocked) return
    if (current.selected !== selectionText) {
      failed = false
      // A new selection starts with the copy icon, as the copied mark belongs to the text that was copied
      if (copied) {
        copied = false
        clearTimeout(resetTimer)
      }
    }
    selectionText = rememberSelectionText(selectionText, current.selected)
  }

  function place(): void {
    if (disposed) return
    const current = currentSelection()
    if (!current || current.blocked) {
      hide()
      return
    }
    const { selection, selected } = current

    const rects = [
      ...rangeRects(selection.getRangeAt(0)),
      ...rangeRects(selection.getRangeAt(selection.rangeCount - 1)),
    ]
    const ends = selectionRects(rects)
    if (!ends) {
      hide()
      return
    }

    selectionText = rememberSelectionText(selectionText, selected)

    button.hidden = false
    const size = {
      width: button.offsetWidth || DEFAULT_BUTTON_SIZE.width,
      height: button.offsetHeight || DEFAULT_BUTTON_SIZE.height,
    }
    const position = computePosition({
      first: ends.first,
      last: ends.last,
      viewport: { width: window.innerWidth, height: window.innerHeight },
      pointer: isTouchPointer() ? 'touch' : 'pointer',
      button: size,
    })
    x = position.x
    y = position.y

    button.style.left = `${x}px`
    button.style.top = `${y}px`
    button.innerHTML = copied ? CHECK_ICON : COPY_ICON
    const label = copied ? words.copied : words.copy
    button.setAttribute('aria-label', label)
    button.title = label

    notice.hidden = !failed
    if (failed) {
      notice.style.left = `${x}px`
      notice.style.top = `${y + 32}px`
    }
  }

  function schedule(): void {
    clearTimeout(timer)
    timer = setTimeout(place, 120)
  }

  function onSelectionChange(): void {
    capture()
    schedule()
  }

  async function copySelection(): Promise<void> {
    if (!selectionText.trim()) return
    const value = selectionText
    failed = false
    notice.hidden = true
    const ok = await copyText(value)
    if (disposed) return
    if (!ok) {
      failed = true
      announce(words.failed)
      notice.hidden = false
      notice.style.left = `${x}px`
      notice.style.top = `${y + 32}px`
      return
    }
    copied = true
    failed = false
    announce(words.copied)
    notice.hidden = true
    button.innerHTML = CHECK_ICON
    button.setAttribute('aria-label', words.copied)
    button.title = words.copied
    clearTimeout(resetTimer)
    resetTimer = setTimeout(() => {
      copied = false
      live.textContent = ''
      place()
    }, 1200)
  }

  function press(): void {
    lastPressAt = Date.now()
    capture()
    void copySelection()
  }

  function onPointerDown(event: PointerEvent): void {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    // Keep the selection while the press is handled; this is a support for browsers that allow it.
    event.preventDefault()
    press()
  }

  function onClick(): void {
    if (Date.now() - lastPressAt < 500) return
    press()
  }

  function onTouchEnd(): void {
    if (Date.now() - lastPressAt < 500) return
    press()
  }

  button.addEventListener('pointerdown', onPointerDown)
  button.addEventListener('click', onClick)
  button.addEventListener('touchend', onTouchEnd)
  document.addEventListener('selectionchange', onSelectionChange)
  document.addEventListener('scroll', schedule, true)
  window.addEventListener('resize', schedule)

  return function uninstall(): void {
    disposed = true
    clearTimeout(timer)
    clearTimeout(resetTimer)
    document.removeEventListener('selectionchange', onSelectionChange)
    document.removeEventListener('scroll', schedule, true)
    window.removeEventListener('resize', schedule)
    button.removeEventListener('pointerdown', onPointerDown)
    button.removeEventListener('click', onClick)
    button.removeEventListener('touchend', onTouchEnd)
    button.remove()
    notice.remove()
    live.remove()
  }
}

export default installCopySelection
