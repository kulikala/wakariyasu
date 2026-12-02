export async function copyText (text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true } catch {}
  const area = Object.assign(document.createElement('textarea'), { value: text })
  area.style.cssText = 'position:fixed;opacity:0'
  document.body.append(area)
  area.select()
  const ok = document.execCommand('copy')
  area.remove()
  return ok
}
