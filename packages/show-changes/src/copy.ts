/** Copy text from a click handler; fall back to a hidden textarea where the Clipboard API is missing or refused. */
export function copyText (text: string): Promise<boolean> {
  const fallback = () => {
    const selection = getSelection()!
    const ranges = Array.from({ length: selection.rangeCount }, (_, i) => selection.getRangeAt(i))
    const area = document.createElement('textarea')
    area.value = text
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
    document.body.append(area)
    area.select()
    let done = false
    try { done = document.execCommand('copy') } catch {}
    area.remove()
    // Selecting the textarea clears the viewer's selection; put it back.
    selection.removeAllRanges()
    ranges.forEach(range => selection.addRange(range))
    return done
  }
  // Without the Clipboard API, copy synchronously while the click still counts as a user action.
  if (!navigator.clipboard?.writeText) return Promise.resolve(fallback())
  return navigator.clipboard.writeText(text).then(() => true, fallback)
}
