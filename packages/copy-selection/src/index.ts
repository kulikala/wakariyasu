import { computePosition } from './position.ts'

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
  notice.setAttribute('role', 'status')
  notice.textContent = words.failed
  notice.hidden = true

  document.body.append(button, notice)

  let text = ''
  let copied = false
  let failed = false
  let x = 0
  let y = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let resetTimer: ReturnType<typeof setTimeout> | undefined
  let disposed = false

  function place(): void {
    if (disposed) return
    const selection = typeof window.getSelection === 'function' ? window.getSelection() : null
    const selected = selection && !selection.isCollapsed ? selection.toString() : ''
    const anchorNode = selection ? selection.anchorNode : null
    const anchor: Element | null = anchorNode
      ? anchorNode.nodeType === 1
        ? (anchorNode as Element)
        : anchorNode.parentElement
      : null
    const blocked = !selected.trim() ||
      !anchor ||
      !root.contains(anchor) ||
      anchor.closest('input, textarea') ||
      (document.activeElement && document.activeElement.matches('input, textarea')) ||
      !selection ||
      !selection.rangeCount

    if (blocked || !selection) {
      notice.hidden = true
      failed = false
      if (!copied) button.hidden = true
      return
    }

    const range = selection.getRangeAt(selection.rangeCount - 1)
    const rects = range.getClientRects()
    const box = rects[rects.length - 1] || range.getBoundingClientRect()
    const position = computePosition(box, window.innerWidth)

    if (selected !== text) {
      failed = false
      // A new selection starts with the copy icon, as the copied mark belongs to the text that was copied
      if (copied) {
        copied = false
        clearTimeout(resetTimer)
      }
    }
    text = selected
    x = position.x
    y = position.y

    button.hidden = false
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

  async function copySelection(): Promise<void> {
    failed = false
    notice.hidden = true
    const ok = await copyText(text)
    if (disposed) return
    if (!ok) {
      failed = true
      notice.hidden = false
      notice.style.left = `${x}px`
      notice.style.top = `${y + 32}px`
      return
    }
    copied = true
    failed = false
    notice.hidden = true
    button.innerHTML = CHECK_ICON
    button.setAttribute('aria-label', words.copied)
    button.title = words.copied
    clearTimeout(resetTimer)
    resetTimer = setTimeout(() => {
      copied = false
      place()
    }, 1200)
  }

  function onMouseDown(event: MouseEvent): void {
    event.preventDefault()
  }

  button.addEventListener('mousedown', onMouseDown)
  button.addEventListener('click', copySelection)
  document.addEventListener('selectionchange', schedule)
  document.addEventListener('scroll', schedule, true)

  return function uninstall(): void {
    disposed = true
    clearTimeout(timer)
    clearTimeout(resetTimer)
    document.removeEventListener('selectionchange', schedule)
    document.removeEventListener('scroll', schedule, true)
    button.removeEventListener('mousedown', onMouseDown)
    button.removeEventListener('click', copySelection)
    button.remove()
    notice.remove()
  }
}

export default installCopySelection
