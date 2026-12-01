import { createApp } from 'vue'
import css from './style.css?inline'
import App from './App.vue'
import installCopySelection from '@wakariyasu/copy-selection'
import { setDiffLanguage } from './diff.js'
import { loadLanguages } from './highlight.js'
import { noticeText, setLabels, T } from './labels.js'

const style = document.createElement('style')
style.textContent = css
document.head.append(style)

const page = globalThis.wakariyasuPage || {}
const appEl = document.getElementById('app')

const loading = document.createElement('div')
loading.id = 'loading'
loading.setAttribute('role', 'status')
loading.setAttribute('aria-live', 'polite')
loading.className = 'p-4 text-sm'
loading.textContent = page.labels?.loadingData ?? ''
if (appEl) appEl.after(loading)
else document.body.append(loading)

let DATA
try {
  const text = document.getElementById('packed').textContent
  let unpack
  if (globalThis.utfpack) unpack = globalThis.utfpack.unpack
  else ({ unpack } = await import(/* @vite-ignore */ page.decoder))
  DATA = JSON.parse((await unpack(text))['data.json'])
} catch (error) {
  loading.textContent = page.labels?.dataLoadError ?? ''
  if (appEl) appEl.hidden = true
  throw error
}
loading.remove()

const labels = { ...(page.labels || {}), ...(DATA.labels || {}) }
setLabels(labels)
setDiffLanguage(DATA.lang)
await loadLanguages((DATA.sources || []).flatMap(source => source.files || []))

const app = createApp(App, { data: DATA, L: labels })
app.config.globalProperties.T = T
app.config.globalProperties.noticeText = noticeText
app.mount('#app')

installCopySelection({
  root: appEl || document.body,
  copy: labels.copySelection,
  copied: labels.copied,
  failed: labels.copySelectionFailed
})
