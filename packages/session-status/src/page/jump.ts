// Moves the reader to an element by its id. A target inside a closed fold would not show, so the folds around it are
// opened first.
export function jumpToId (id: string): void {
  const target = document.getElementById(id)
  if (!target) return
  for (let el = target.parentElement; el; el = el.parentElement) {
    if (el instanceof HTMLDetailsElement && !el.open) el.open = true
  }
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
}
