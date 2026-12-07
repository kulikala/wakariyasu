import { createApp } from 'vue'
import css from './style.css?inline'
import App from './App.vue'
import installCopySelection from '@wakariyasu/copy-selection'
import { setDiffLanguage } from './diff.ts'
import { loadLanguages } from './highlight.ts'
import { setLabels } from './labels.ts'
import type { DiffData } from './types.ts'

const style = document.createElement('style')
style.textContent = css
document.head.append(style)

const page = globalThis.wakariyasuPage || {}
// The page's import map resolves these names to files of fixed versions and carries their hashes. The names are
// held in variables so that the build leaves the imports as they are.
const DECODER = 'utfpack'
const wordsModule = (pack: string) => `@wakariyasu/show-changes/lang/${pack}.js`
const appEl = document.getElementById('app')

const loading = document.createElement('div')
loading.id = 'loading'
loading.setAttribute('role', 'status')
loading.setAttribute('aria-live', 'polite')
loading.className = 'p-4 text-sm'
loading.textContent = page.labels?.loadingData ?? ''
if (appEl) appEl.after(loading)
else document.body.append(loading)

let DATA!: DiffData
try {
  const text = document.getElementById('packed')!.textContent!
  let unpack: (s: string) => Promise<Record<string, string | Uint8Array>>
  if (globalThis.utfpack) unpack = globalThis.utfpack.unpack
  else ({ unpack } = await import(/* @vite-ignore */ DECODER))
  DATA = JSON.parse((await unpack(text))['data.json'] as string)
} catch (error) {
  loading.textContent = page.labels?.dataLoadError ?? ''
  if (appEl) appEl.hidden = true
  throw error
}
// The words of a language with a pack come from its module; the page carries only the words it changed.
let packWords: Record<string, string> = {}
if (page.pack) {
  try {
    packWords = (await import(/* @vite-ignore */ wordsModule(page.pack))).default
  } catch (error) {
    loading.textContent = page.labels?.dataLoadError ?? ''
    if (appEl) appEl.hidden = true
    throw error
  }
}
const labels = { ...packWords, ...(page.labels || {}), ...(DATA.labels || {}) }
loading.remove()
setLabels(labels)
setDiffLanguage(DATA.lang)
await loadLanguages((DATA.sources || []).flatMap(source => source.files || []))

const app = createApp(App, { data: DATA, L: labels })
app.mount('#app')

installCopySelection({
  root: appEl || document.body,
  copy: labels.copySelection,
  copied: labels.copied,
  failed: labels.copySelectionFailed
})
