import { computePosition, isArtifact } from './position.ts'

export { isArtifact }

const STYLE_ID = 'wakariyasu-link-card-style'
const SVG = (paths: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`
const WINDOW_PATHS = '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 4v4"/><path d="M2 8h20"/><path d="M6 4v4"/>'
const WINDOW_ICON = SVG(WINDOW_PATHS)
const GLOBE_ICON = SVG('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>')
const OPEN_ICON = SVG('<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>')
const WINDOW_MASK = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${WINDOW_PATHS}</svg>`)}")`

const STYLE = `
.wakariyasu-link-card {
  position: fixed;
  z-index: 50;
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-sizing: border-box;
  width: max-content;
  max-width: min(20rem, calc(100vw - 16px));
  padding: 12px;
  border: 1px solid var(--link-card-border, color-mix(in oklab, CanvasText 20%, transparent));
  border-radius: 12px;
  background: var(--link-card-bg, Canvas);
  color: var(--link-card-fg, CanvasText);
  box-shadow: 0 4px 16px rgb(0 0 0 / 0.12);
  font-size: 14px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
.wakariyasu-link-card[hidden] {
  display: none;
}
.wakariyasu-link-card-kind {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--link-card-muted, color-mix(in oklab, CanvasText 60%, transparent));
  font-size: 12px;
  font-weight: 500;
}
.wakariyasu-link-card-title {
  font-weight: 600;
}
.wakariyasu-link-card-open {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  padding: 6px 12px;
  border-radius: 8px;
  background: var(--link-card-accent, LinkText);
  color: var(--link-card-accent-fg, Canvas);
  font-size: 12px;
  font-weight: 500;
  text-decoration: none;
}
.wakariyasu-link-card-open:hover {
  opacity: 0.9;
}
.wakariyasu-link-card-open:focus-visible {
  outline: 2px solid var(--link-card-accent, LinkText);
  outline-offset: 2px;
}
a.wakariyasu-link-artifact::before {
  content: "";
  display: inline-block;
  width: 0.95em;
  height: 0.95em;
  margin-right: 0.2em;
  vertical-align: -0.12em;
  background-color: currentColor;
  -webkit-mask: ${WINDOW_MASK} center / contain no-repeat;
  mask: ${WINDOW_MASK} center / contain no-repeat;
}
`

export interface LinkCardOptions {
  root?: Element
  artifact?: string
  webPage?: string
  open?: string
  delay?: number
}

function ensureStyle(): void {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = STYLE
  document.head.append(style)
}

const LINK = 'a[href^="http://"], a[href^="https://"]'

export function installLinkCard(options: LinkCardOptions = {}): () => void {
  const root = options.root || document.body
  const words = {
    artifact: options.artifact ?? 'Artifact',
    webPage: options.webPage ?? 'Web page',
    open: options.open ?? 'Open in a new tab',
  }
  const delay = options.delay ?? 600

  ensureStyle()

  const card = document.createElement('div')
  card.className = 'wakariyasu-link-card'
  card.id = 'wakariyasu-link-card-' + Math.random().toString(36).slice(2)
  card.setAttribute('role', 'tooltip')
  card.hidden = true
  document.body.append(card)

  // Artifact links get an icon before their text, also when the page draws them later.
  const mark = (): void => {
    root.querySelectorAll<HTMLAnchorElement>(LINK).forEach(a => a.classList.toggle('wakariyasu-link-artifact', isArtifact(a.href)))
  }
  mark()
  const observer = new MutationObserver(mark)
  observer.observe(root, { childList: true, subtree: true })

  let current: HTMLAnchorElement | null = null
  let timer: ReturnType<typeof setTimeout> | undefined

  function fill(link: HTMLAnchorElement): void {
    const artifact = isArtifact(link.href)
    let host = ''
    try { host = new URL(link.href).host } catch {}
    card.replaceChildren()
    const kind = document.createElement('span')
    kind.className = 'wakariyasu-link-card-kind'
    kind.innerHTML = artifact ? WINDOW_ICON : GLOBE_ICON
    kind.append(artifact ? words.artifact : `${words.webPage} · ${host}`)
    card.append(kind)
    const text = (link.textContent || '').trim()
    if (text && text !== link.href) {
      const title = document.createElement('span')
      title.className = 'wakariyasu-link-card-title'
      title.textContent = text
      card.append(title)
    }
    const open = document.createElement('a')
    open.className = 'wakariyasu-link-card-open'
    open.href = link.href
    open.target = '_blank'
    open.rel = 'noopener noreferrer'
    open.innerHTML = OPEN_ICON
    open.append(words.open)
    card.append(open)
  }

  function show(link: HTMLAnchorElement): void {
    clearTimeout(timer)
    if (current && current !== link) current.removeAttribute('aria-describedby')
    current = link
    fill(link)
    card.hidden = false
    const rect = link.getBoundingClientRect()
    const position = computePosition(rect, card.offsetWidth, window.innerWidth)
    card.style.left = `${position.x}px`
    card.style.top = `${position.y}px`
    link.setAttribute('aria-describedby', card.id)
  }

  function hide(): void {
    clearTimeout(timer)
    card.hidden = true
    if (current) current.removeAttribute('aria-describedby')
    current = null
  }

  const later = (fn: () => void, ms: number): void => {
    clearTimeout(timer)
    timer = setTimeout(fn, ms)
  }
  const linkOf = (target: EventTarget | null): HTMLAnchorElement | null =>
    target instanceof Element ? target.closest<HTMLAnchorElement>(LINK) : null
  const inside = (node: EventTarget | null): boolean =>
    node instanceof Node && (card.contains(node) || (current !== null && current.contains(node)))

  // The card opens after the pointer rests on a link for a moment, and stays while the pointer moves onto it.
  function onOver(event: Event): void {
    const link = linkOf(event.target)
    if (!link || !root.contains(link)) return
    if (link === current && !card.hidden) { clearTimeout(timer); return }
    later(() => show(link), delay)
  }
  function onOut(event: MouseEvent): void {
    if (inside(event.relatedTarget)) return
    if (card.hidden) clearTimeout(timer)
    else later(hide, 250)
  }
  function onFocusIn(event: Event): void {
    const link = linkOf(event.target)
    if (link && root.contains(link)) show(link)
  }
  function onFocusOut(event: FocusEvent): void {
    if (!inside(event.relatedTarget)) hide()
  }
  function onKey(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !card.hidden) hide()
  }
  function onScroll(): void {
    if (!card.hidden) hide()
  }
  const keep = (): void => clearTimeout(timer)

  root.addEventListener('mouseover', onOver)
  root.addEventListener('mouseout', onOut as EventListener)
  root.addEventListener('focusin', onFocusIn)
  root.addEventListener('focusout', onFocusOut as EventListener)
  card.addEventListener('mouseover', keep)
  card.addEventListener('mouseout', onOut as EventListener)
  card.addEventListener('focusout', onFocusOut as EventListener)
  document.addEventListener('keydown', onKey)
  document.addEventListener('scroll', onScroll, true)

  return function uninstall(): void {
    clearTimeout(timer)
    observer.disconnect()
    root.removeEventListener('mouseover', onOver)
    root.removeEventListener('mouseout', onOut as EventListener)
    root.removeEventListener('focusin', onFocusIn)
    root.removeEventListener('focusout', onFocusOut as EventListener)
    document.removeEventListener('keydown', onKey)
    document.removeEventListener('scroll', onScroll, true)
    root.querySelectorAll('.wakariyasu-link-artifact').forEach(a => a.classList.remove('wakariyasu-link-artifact'))
    if (current) current.removeAttribute('aria-describedby')
    card.remove()
  }
}

export default installLinkCard
