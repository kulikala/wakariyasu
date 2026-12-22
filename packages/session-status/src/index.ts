import { computed, createApp, h, nextTick, ref, shallowRef } from 'vue'
import { StatusPage, installStyles } from './components.ts'
import installCopySelection from '@wakariyasu/copy-selection'
import installLinkCard from '@wakariyasu/link-card'
import { getStore } from './answers/store.ts'
import { watchReport } from './page/live.ts'
import { peekSendSession } from './answers/sendSession.ts'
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
// Draws a change and keeps the field being typed in, or else what stands in the upper part of the screen, where it was.
// The browser's own anchoring is off meanwhile, because it follows another element and some browsers have none.
async function keepPlace (change: () => void): Promise<void> {
  const app = document.getElementById('app')
  const active = document.activeElement
  const within = (el: Element | null | undefined): el is Element => Boolean(el && el !== app && app?.contains(el))
  const anchors = within(active) ? [active] : document.elementsFromPoint(innerWidth / 2, innerHeight / 4).filter(within)
  const tops = anchors.map(el => el.getBoundingClientRect().top)
  const style = document.documentElement.style
  style.overflowAnchor = 'none'
  change()
  await nextTick()
  const kept = globalThis.scrollY > 0 ? anchors.findIndex(el => el.isConnected) : -1
  if (kept >= 0) globalThis.scrollBy({ top: anchors[kept].getBoundingClientRect().top - tops[kept], behavior: 'instant' })
  requestAnimationFrame(() => { style.overflowAnchor = '' })
}

// The page is mounted once. A report written to the database while it is open replaces the data, and Vue changes only
// what differs, so what the reader opened, typed and scrolled to stays.
const report = shallowRef<StatusReport>(data)
const words = computed(() => ({ ...labels, ...(report.value.labels || {}) }))
const current = ref(false)
const artifact = ref('')
createApp({ render: () => h(StatusPage, { data: report.value, L: words.value, current: current.value, artifact: artifact.value }) }).mount('#app')

void watchReport(data.pageId || '', data, {
  onReport (next) { void keepPlace(() => { report.value = next }) },
  onMeta (meta) {
    artifact.value = meta.artifact
    // The revision tells the send state whether the page holds the report that shows the answers applied.
    peekSendSession(getStore().name)?.reportArrived(meta)
  },
  onCurrent () { current.value = true }
})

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
