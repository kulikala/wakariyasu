import { createApp } from 'vue'
import { StatusPage, installStyles } from './components.ts'
import installCopySelection from '@wakariyasu/copy-selection'
import installLinkCard from '@wakariyasu/link-card'
import { getStore } from './answers/store.ts'
import pageCss from './page.css?inline'
import type { StatusReport, WakariyasuPage } from './lib/types.ts'

installStyles()
// The status page is the whole document, so it also takes the reset of every element and the colors of body.
if (!document.getElementById('wakariyasu-session-status-page-styles')) {
  const style = document.createElement('style')
  style.id = 'wakariyasu-session-status-page-styles'
  style.textContent = pageCss
  document.head.append(style)
}

const page: WakariyasuPage = globalThis.wakariyasuPage || ({} as WakariyasuPage)
// The page's import map resolves this name to the file of a fixed version and carries its hash. The name is built at
// run time, so the build leaves the import as it is.
const importWords = (pack: string): Promise<{ default: Record<string, string> }> =>
  import(/* @vite-ignore */ `@wakariyasu/session-status/lang/${pack}.js`)
const dataEl = document.getElementById('data')
const data: StatusReport = dataEl ? JSON.parse(dataEl.textContent as string) : { schemaVersion: 3, title: '', efforts: [], sections: [] }
// The words of a language with a pack come from its module; the page carries only the words it changed.
const packWords = page.pack ? (await importWords(page.pack)).default : {}
const labels: Record<string, string> = { ...packWords, ...(page.labels || {}), ...(data.labels || {}) }
const lang = page.lang || data.lang || 'en'

// The status page shows every input field; only a part placed alone keeps its field closed.
getStore({ pageId: data.pageId, labels, lang, standalone: false })
const app = createApp(StatusPage, { data, L: labels })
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
