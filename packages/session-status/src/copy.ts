// Copies the text with the clipboard API when it is offered, and otherwise with a selected, off-screen text field. A
// browser that allows neither returns false, and the page opens the sheet so that the user can copy by hand (I-26).
export async function copyText (text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {}
  if (typeof document === 'undefined') return false
  let area: HTMLTextAreaElement | undefined
  try {
    area = Object.assign(document.createElement('textarea'), { value: text })
    area.setAttribute('readonly', '')
    area.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0'
    document.body.append(area)
    area.select()
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    area?.remove()
  }
}

// Copies the text and records the state of the instructions either way: a copy that failed and opened the sheet counts
// too (D-6). The recording runs even if the copy throws.
export async function copyAndRecord (text: string, record: () => void): Promise<boolean> {
  try {
    return await copyText(text)
  } finally {
    record()
  }
}
