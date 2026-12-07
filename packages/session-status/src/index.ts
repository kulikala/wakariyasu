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
// The page's import map resolves this name to the file of a fixed version and carries its hash. The name is built at
// run time, so the build leaves the import as it is.
const importWords = (pack: string): Promise<{ default: Record<string, string> }> =>
  import(/* @vite-ignore */ `@wakariyasu/session-status/lang/${pack}.js`)
const dataEl = document.getElementById('data')
const data: Report = dataEl ? JSON.parse(dataEl.textContent as string) : { title: '', tasks: [], decisions: [] }
// The words of a language with a pack come from its module; the page carries only the words it changed.
const packWords = page.pack ? (await importWords(page.pack)).default : {}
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
