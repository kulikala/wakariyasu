import { createApp } from 'vue'
import css from './style.css?inline'
import App from './App.vue'
import installCopySelection from '@wakariyasu/copy-selection'
import installLinkCard from '@wakariyasu/link-card'
import type { Report, WakariyasuPage } from './types.ts'

const style = document.createElement('style')
style.textContent = css
document.head.append(style)

const page: WakariyasuPage = globalThis.wakariyasuPage || ({} as WakariyasuPage)
// jsDelivr serves the words (a JSON file) as a module when the URL ends in /+esm; a local build serves the JSON itself.
const importWords = (url: string): Promise<{ default: Record<string, string> }> =>
  url.endsWith('/+esm') ? import(/* @vite-ignore */ url) : import(/* @vite-ignore */ url, { with: { type: 'json' } })
const dataEl = document.getElementById('data')
const data: Report = dataEl ? JSON.parse(dataEl.textContent as string) : { title: '', tasks: [], decisions: [] }
// The words of a language with a pack come from its module; the page carries only the words it changed.
const packWords = page.labelsModule ? (await importWords(page.labelsModule)).default : {}
const labels: Record<string, string> = { ...packWords, ...(page.labels || {}), ...(data.labels || {}) }
const lang = page.lang || data.lang || 'en'

const app = createApp(App, { data, L: labels })
app.mount('#app')

const appEl = document.getElementById('app')
installCopySelection({
  root: appEl || document.body,
  copy: labels.copySelection,
  copied: labels.copied,
  failed: labels.copySelectionFailed
})
installLinkCard({
  root: appEl || document.body,
  artifact: labels.linkArtifact,
  webPage: labels.linkWebPage,
  open: labels.openInNewTab
})
