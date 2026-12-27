<template>
  <div id="diff-app" class="app-height flex flex-col overflow-hidden bg-page text-sm text-ink" :class="dragging ? 'cursor-col-resize select-none' : ''" :data-ready="ready">
    <header class="flex shrink-0 items-center gap-3 border-b border-line bg-panel px-3 py-1.5 lg:min-h-16 lg:flex-wrap lg:gap-x-5 lg:gap-y-2 lg:px-4 lg:py-3">
      <div v-edges class="scroll-x flex min-w-0 flex-1 items-center gap-2 lg:contents">
        <h1 class="shrink-0 text-sm font-bold lg:min-w-0 lg:shrink lg:text-base lg:break-all">{{ data.title }}</h1>
        <span id="version" class="shrink-0 rounded-full border border-line px-2 py-0.5 text-xs">{{ data.data_version }}</span>
      </div>
      <span id="totals" class="shrink-0 text-xs text-muted" aria-live="polite">{{ T(visible.length === 1 ? 'filesOne' : 'filesMany', { n: visible.length }) }}　<span class="text-emerald-600">+{{ totals.added }}</span> <span class="text-rose-500">−{{ totals.deleted }}</span></span>
    </header>
    <div ref="split" class="relative flex min-h-0 flex-1">
      <nav id="sidebar" :aria-label="T('sidebar')" class="h-full w-full shrink-0 overflow-y-auto border-r border-line" :class="!mobile && sidebarHidden ? 'md:hidden' : ''" :style="mobile ? null : { width: sidebarWidth + 'px' }" :inert="mobile && screen === 'diff'">
        <div class="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-line bg-page p-2 md:p-3">
          <label v-if="data.sources.length > 1" for="source" class="flex shrink-0 items-center gap-1 text-xs">{{ T('source') }}
            <select id="source" v-model.number="source" :title="T('sourceTitle')" class="max-w-24 cursor-pointer rounded border border-line bg-panel p-2 text-ink" :aria-label="T('source')">
              <option :value="-1">{{ T('sourceAll') }}</option><option v-for="(item, i) in data.sources" :value="i">{{ item.name }}</option>
            </select>
          </label>
          <div class="relative min-w-0 flex-1">
            <input id="filter" v-model="input" type="text" :placeholder="T('filterPlaceholder')" :aria-label="T('filterPlaceholder')" :title="T('filterTitle')" class="w-full rounded border border-line bg-panel py-2 pl-2 text-xs text-ink focus:outline-2 focus:outline-teal-500" :class="input ? 'pr-8' : 'pr-2'" @keydown.esc="clearFilter" @keydown.enter="onEnter">
            <button v-if="input" id="clearFilter" type="button" :aria-label="T('clearFilter')" :title="T('clearFilterTitle')" class="absolute inset-y-0 right-0 flex cursor-pointer items-center rounded px-2 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-teal-500" @click="clearFilter"><div><Icon :node="x" :size="14" /></div></button>
          </div>
          <button v-if="canFilter" id="contentOnly" type="button" :aria-label="T('contentOnly')" :title="T(contentOnly ? 'contentOnlyOn' : 'contentOnlyOff')" :aria-pressed="contentOnly" class="shrink-0 cursor-pointer rounded border border-line p-2 focus-visible:outline-2 focus-visible:outline-teal-500" :class="contentOnly ? 'bg-teal-700 text-white hover:bg-teal-800' : 'bg-panel hover:bg-hover'" @click="contentOnly = !contentOnly"><div><Icon :node="listFilter" :size="16" /></div></button>
          <div v-if="query" id="hits" class="flex basis-full items-center justify-end gap-2 text-xs text-muted">
            <span id="hitCount" role="status" aria-live="polite">{{ hitLabel }}</span>
            <button id="hitPrev" type="button" :aria-label="T('hitPrev')" :title="T('hitPrevTitle')" :disabled="!hits.length" class="cursor-pointer rounded border border-line bg-panel p-1 text-ink hover:bg-hover focus-visible:outline-2 focus-visible:outline-teal-500 disabled:cursor-default disabled:opacity-40" @click="step(-1)"><div><Icon :node="chevronUp" :size="14" /></div></button>
            <button id="hitNext" type="button" :aria-label="T('hitNext')" :title="T('hitNextTitle')" :disabled="!hits.length" class="cursor-pointer rounded border border-line bg-panel p-1 text-ink hover:bg-hover focus-visible:outline-2 focus-visible:outline-teal-500 disabled:cursor-default disabled:opacity-40" @click="step(1)"><div><Icon :node="chevronDown" :size="14" /></div></button>
          </div>
        </div>
        <ul id="filelist" class="space-y-1 p-2">
          <template v-for="group in groups" :key="group.name">
            <li class="break-all px-2 pt-4 pb-1 text-xs font-bold text-muted">{{ group.name }}</li>
            <li v-for="item in group.files" :key="item.id">
              <button type="button" :data-file-id="item.id" :title="T('jumpTo', { path: item.file.path })" class="flex w-full cursor-pointer items-start gap-2 rounded px-2 py-1.5 text-left hover:bg-hover focus-visible:outline-2 focus-visible:outline-teal-500" @click="jump(item.id)">
                <StatusBadge :status="item.file.status"></StatusBadge>
                <span class="min-w-0 flex-1 break-all text-xs">{{ item.file.path }}</span>
                <span class="shrink-0 font-mono text-[10px]"><span class="text-emerald-600">+{{ shown(item.file).added ?? '—' }}</span> <span class="text-rose-500">−{{ shown(item.file).deleted ?? '—' }}</span></span>
              </button>
            </li>
          </template>
        </ul>
        <p v-if="!visible.length" class="p-4 text-muted">{{ T('noFiles') }}</p>
      </nav>
      <div v-if="!mobile && !sidebarHidden" id="resizer" role="separator" tabindex="0" aria-orientation="vertical" aria-controls="sidebar" :aria-label="T('resizer')" :aria-valuenow="sidebarWidth" :aria-valuemin="minWidth" :aria-valuemax="maxWidth()" :title="T('resizerTitle')" class="group relative -ml-1 hidden w-2 shrink-0 cursor-col-resize touch-none focus-visible:outline-none md:block" @pointerdown="startDrag" @dblclick="setWidth(defaultWidth)" @keydown.left.prevent="setWidth(sidebarWidth - 16)" @keydown.right.prevent="setWidth(sidebarWidth + 16)"><div class="mx-auto h-full w-0.5 transition-colors group-hover:bg-teal-500 group-focus-visible:bg-teal-500" :class="dragging ? 'bg-teal-500' : ''"></div></div>
      <section id="diff-screen" :data-screen="screen" class="absolute inset-0 z-30 md:z-auto flex min-w-0 flex-col bg-page transition-transform duration-200 motion-reduce:transition-none md:static md:flex-1 md:translate-x-0" :class="screen === 'diff' ? 'translate-x-0' : 'translate-x-full'" :inert="mobile && screen === 'list'">
        <div role="toolbar" :aria-label="T('toolbar')" class="bar sticky top-0 z-20 flex shrink-0 items-center gap-1 border-b border-line bg-panel px-1 py-1.5 lg:flex-wrap lg:gap-4 lg:px-4 lg:py-2">
          <button id="toggleSidebar" type="button" :aria-label="T(sidebarHidden ? 'showList' : 'hideList')" :title="T(sidebarHidden ? 'showList' : 'hideList')" :aria-expanded="!sidebarHidden" aria-controls="sidebar" class="hidden cursor-pointer rounded-md border border-line p-2 hover:bg-hover md:block" @click="sidebarHidden = !sidebarHidden"><div><Icon v-if="sidebarHidden" :node="panelLeftOpen" :size="16" /><Icon v-else :node="panelLeftClose" :size="16" /></div></button>
          <button id="back" type="button" :aria-label="T('backToList')" :title="T('backToList')" class="shrink-0 cursor-pointer rounded p-2 hover:bg-hover md:hidden" @click="screen = 'list'"><div><Icon :node="arrowLeft" :size="18" /></div></button>
          <div v-edges class="scroll-x flex min-w-0 flex-1 items-center gap-2 lg:contents">
            <div v-for="group in controls" :key="group.label" class="flex shrink-0 items-center gap-2">
              <span class="hidden text-xs text-muted lg:inline">{{ group.label }}</span>
              <div class="flex overflow-hidden rounded-md border border-line">
                <button v-for="control in group.items" :id="control.id" :key="control.id" type="button" :title="control.title || control.label" :aria-label="control.label" :aria-pressed="control.value ? selected(control) : undefined" class="flex cursor-pointer items-center gap-1 border-r border-line p-2 text-xs last:border-r-0 focus-visible:outline-2 focus-visible:outline-teal-500" :class="selected(control) ? 'bg-teal-700 text-white hover:bg-teal-800' : 'hover:bg-hover'" @click="activate(control)">
                  <div><Icon :node="icons[control.icon]" :size="16" /></div><span class="button-text hidden lg:inline">{{ control.label }}</span>
                </button>
              </div>
            </div>
            <div v-if="layout === 'inline'" id="legend" role="note" class="flex shrink-0 items-center gap-x-3 gap-y-1 text-xs text-muted lg:shrink lg:flex-wrap" :title="T('legendTitle')">
              <span class="flex items-center gap-1"><span class="inline-block h-3 w-4 rounded-sm bg-add-word"></span>{{ T('legendAdd') }}</span>
              <span class="flex items-center gap-1"><span class="inline-block h-3 w-4 rounded-sm bg-chg underline decoration-2"></span>{{ T('legendChange') }}</span>
              <span class="flex items-center gap-1"><span class="inline-block h-3.5 w-[3px] rounded-sm bg-del-mark"></span>{{ T('legendDelete') }}</span>
            </div>
          </div>
        </div>
        <main id="main" class="min-h-0 min-w-0 flex-1 overflow-y-auto [overflow-anchor:none]">
          <!-- Padding sits inside the scroll container so sticky headers stop at its top edge. -->
          <div class="py-1 md:px-4 md:py-3">
          <template v-if="!query">
            <CommitList v-for="(item, i) in data.sources" v-show="(source === -1 || source === i) && (item.kind || 'git') === 'git'" :key="i" :item="item" :open="!!commits[i]" @toggle="commits[i] = !commits[i]"></CommitList>
          </template>
          <div id="files" class="min-w-0">
            <FilePanel v-for="item in visible" :key="item.id" :item="item" :open="!!opened[item.id]" :layout="layout" :scope="scope" :query="query" :theme="theme" :whitespace="whitespace" :counts="shown(item.file)" @toggle="toggleFile(item.id)"></FilePanel>
          </div>
          <p v-if="!visible.length" class="p-4 text-muted">{{ T('noFiles') }}</p>
          </div>
        </main>
      </section>
    </div>
    <div v-show="popup.show" id="popup" ref="popupBox" role="tooltip" class="fixed z-50 max-h-[40vh] max-w-[min(48ch,calc(100vw-8px))] overflow-auto whitespace-pre-wrap break-words rounded border border-del-mark bg-panel px-1.5 py-0.5 font-mono text-xs leading-normal text-ink shadow-lg select-none" :style="{ left: popup.x + 'px', top: popup.y + 'px' }" @mouseenter="cancelHide" @mouseleave="hidePopup">{{ popup.text }}</div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { contentChanged, displayRows, hitRows, ignoreSpace, parseDiff } from './diff.ts'
import { T } from './labels.ts'
import CommitList from './CommitList.vue'
import FilePanel from './FilePanel.vue'
import StatusBadge from './StatusBadge.vue'
import Icon from './Icon.vue'
import { vEdges } from './edges.ts'
import type { Counts, DiffData, DiffFile, FileItem, Layout, Scope, Theme, Whitespace } from './types.ts'

import arrowLeft from 'lucide/dist/esm/icons/arrow-left.mjs'
import chevronDown from 'lucide/dist/esm/icons/chevron-down.mjs'
import chevronsUpDown from 'lucide/dist/esm/icons/chevrons-up-down.mjs'
import chevronsDownUp from 'lucide/dist/esm/icons/chevrons-down-up.mjs'
import rows2 from 'lucide/dist/esm/icons/rows-2.mjs'
import columns2 from 'lucide/dist/esm/icons/columns-2.mjs'
import fileDiff from 'lucide/dist/esm/icons/file-diff.mjs'
import fileText from 'lucide/dist/esm/icons/file-text.mjs'
import sun from 'lucide/dist/esm/icons/sun.mjs'
import moon from 'lucide/dist/esm/icons/moon.mjs'
import eclipse from 'lucide/dist/esm/icons/eclipse.mjs'
import panelLeftClose from 'lucide/dist/esm/icons/panel-left-close.mjs'
import panelLeftOpen from 'lucide/dist/esm/icons/panel-left-open.mjs'
import pilcrow from 'lucide/dist/esm/icons/pilcrow.mjs'
import eyeOff from 'lucide/dist/esm/icons/eye-off.mjs'
import listFilter from 'lucide/dist/esm/icons/list-filter.mjs'
import x from 'lucide/dist/esm/icons/x.mjs'
import chevronUp from 'lucide/dist/esm/icons/chevron-up.mjs'
import fileCheck from 'lucide/dist/esm/icons/file-check.mjs'
import highlighter from 'lucide/dist/esm/icons/highlighter.mjs'

type IconNode = [string, Record<string, string>?]

const icons: Record<string, IconNode[]> = {
  'chevrons-up-down': chevronsUpDown,
  'chevrons-down-up': chevronsDownUp,
  'rows-2': rows2,
  'columns-2': columns2,
  'highlighter': highlighter,
  'file-diff': fileDiff,
  'file-text': fileText,
  'file-check': fileCheck,
  'pilcrow': pilcrow,
  'eye-off': eyeOff,
  'sun': sun,
  'moon': moon,
  'eclipse': eclipse
}

type ControlValue = string
interface Control {
  id: string
  label: string
  title: string
  icon: string
  value?: ControlValue
}

const props = withDefaults(defineProps<{ data: DiffData; L?: Record<string, string> }>(), {
  data: () => ({ sources: [] } as unknown as DiffData),
  L: () => ({})
})
const data = props.data
    const ready = ref(false)
    // The earlier text of an inline mark is shown in one floating box outside the file panels, which clip their content.
    const popup = reactive({ show: false, x: 0, y: 0, text: '' })
    const popupBox = ref<HTMLElement | null>(null)
    let popupTarget: Element | null = null
    let hideTimer: ReturnType<typeof setTimeout> | undefined
    const cancelHide = () => clearTimeout(hideTimer)
    const hidePopup = () => { cancelHide(); hideTimer = setTimeout(() => { popup.show = false; popupTarget = null }, 120) }
    function placePopup () {
      if (!popupTarget || !popupBox.value) return
      if (!popupTarget.isConnected) { popup.show = false; popupTarget = null; return }
      const rect = popupTarget.getClientRects()[0] || popupTarget.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > innerHeight) { popup.show = false; popupTarget = null; return }
      const box = popupBox.value.getBoundingClientRect()
      const below = rect.bottom + 4
      const y = below + box.height > innerHeight - 4 && rect.top - box.height - 4 >= 4 ? rect.top - box.height - 4 : below
      popup.x = Math.round(Math.min(Math.max(rect.left, 4), Math.max(4, innerWidth - box.width - 4)))
      popup.y = Math.round(Math.min(Math.max(y, 4), Math.max(4, innerHeight - box.height - 4)))
    }
    async function showPopup (target: HTMLElement) {
      cancelHide()
      popupTarget = target
      popup.text = target.dataset.old ?? ''
      popup.show = true
      await nextTick()
      placePopup()
    }
    const markOf = (event: Event) => event.target instanceof Element ? event.target.closest('#app [data-old]') as HTMLElement | null : null
    document.addEventListener('mouseover', event => { const mark = markOf(event); if (mark) showPopup(mark) })
    document.addEventListener('mouseout', event => { if (markOf(event)) hidePopup() })
    document.addEventListener('focusin', event => { const mark = markOf(event); if (mark) showPopup(mark) })
    document.addEventListener('focusout', event => { if (markOf(event)) hidePopup() })
    // A touch has no hover: a tap shows the box, and a tap elsewhere hides it.
    document.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch') return
      const mark = markOf(event)
      if (mark) showPopup(mark)
      else if (!(event.target as Element | null)?.closest?.('#popup')) hidePopup()
    })
    document.addEventListener('keydown', event => { if (event.key === 'Escape') { popup.show = false; popupTarget = null } })
    document.addEventListener('scroll', () => { if (popup.show) placePopup() }, true)
    const source = ref(-1)
    const input = ref('')
    const query = ref('')
    const layout = ref<Layout>('unified')
    const scope = ref<Scope>(data.full_text && ['diff', 'full', 'after'].includes(data.initial_scope) ? data.initial_scope : 'diff')
    const whitespace = ref<Whitespace>('spaceShow')
    // While whitespace is ignored, the counts come from the same matching as the page shows.
    const spaceCounts = new WeakMap<DiffFile, Counts>()
    const shown = (file: DiffFile): DiffFile | Counts => {
      if (whitespace.value === 'spaceShow' || file.added == null) return file
      if (!spaceCounts.has(file)) {
        const rows = ignoreSpace(parseDiff(file.body), true)
        spaceCounts.set(file, { added: rows.filter(row => row.kind === 'add').length, deleted: rows.filter(row => row.kind === 'del').length })
      }
      return spaceCounts.get(file)!
    }
    const screen = ref<'list' | 'diff'>('list')
    const mobile = ref(matchMedia('(max-width: 767px)').matches)
    /** File disclosure state survives filtering and mobile screen switches. */
    const opened = reactive<Record<string, boolean>>({})
    /** Commit list disclosure state per source. */
    const commits = reactive<Record<number, boolean>>({})
    // The viewer's data-theme on the root, when set, decides the first value; otherwise the device does
    const forced = document.documentElement.dataset.theme
    const theme = ref<Theme>(['light', 'dark'].includes(forced as string) ? forced as Theme : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    try {
      const saved = localStorage.getItem('show-changes-theme')
      if (saved && ['light', 'dark', 'hybrid'].includes(saved)) theme.value = saved as Theme
    } catch {}
    watch(theme, value => {
      // The page's color roles switch on light or dark; hybrid keeps the dark roles and lights only the diffs
      document.documentElement.dataset.theme = value === 'light' ? 'light' : 'dark'
      try { localStorage.setItem('show-changes-theme', value) } catch {}
    }, { immediate: true })
    // Side-by-side widths only; the mobile layout switches screens instead.
    const split = ref<HTMLElement | null>(null)
    const defaultWidth = 360
    const minWidth = 200
    const maxWidth = () => Math.max(minWidth, (split.value?.clientWidth || innerWidth) - 360)
    const sidebarWidth = ref(defaultWidth)
    const sidebarHidden = ref(false)
    const dragging = ref(false)
    try {
      const saved = JSON.parse(localStorage.getItem('show-changes-sidebar') || '{}') as { width?: unknown; hidden?: unknown }
      if (Number.isFinite(saved.width)) sidebarWidth.value = saved.width as number
      sidebarHidden.value = saved.hidden === true
    } catch {}
    const setWidth = (value: number) => { sidebarWidth.value = Math.round(Math.min(maxWidth(), Math.max(minWidth, value))) }
    watch([sidebarWidth, sidebarHidden], ([width, hidden]) => {
      try { localStorage.setItem('show-changes-sidebar', JSON.stringify({ width, hidden })) } catch {}
    })
    function startDrag (event: PointerEvent) {
      if (event.button !== 0) return
      event.preventDefault()
      const handle = event.currentTarget as HTMLElement
      const left = split.value!.getBoundingClientRect().left
      handle.setPointerCapture(event.pointerId)
      dragging.value = true
      const move = (e: PointerEvent) => setWidth(e.clientX - left)
      const stop = () => {
        dragging.value = false
        handle.removeEventListener('pointermove', move)
        handle.removeEventListener('pointerup', stop)
        handle.removeEventListener('pointercancel', stop)
      }
      handle.addEventListener('pointermove', move)
      handle.addEventListener('pointerup', stop)
      handle.addEventListener('pointercancel', stop)
    }
    const fit = () => { if (!mobile.value) setWidth(sidebarWidth.value) }
    let timer: ReturnType<typeof setTimeout> | undefined
    watch(input, value => {
      clearTimeout(timer)
      timer = setTimeout(() => { query.value = value.toLowerCase() }, 160)
    })
    const clearFilter = () => {
      input.value = ''
      document.getElementById('filter')!.focus()
    }
    const media = matchMedia('(max-width: 767px)')
    const resize = (event: MediaQueryListEvent) => { mobile.value = event.matches }
    onMounted(() => {
      media.addEventListener('change', resize)
      addEventListener('resize', fit)
      fit()
      ready.value = true
      document.getElementById('app')!.dataset.ready = 'true'
    })
    onBeforeUnmount(() => {
      removeEventListener('resize', fit)
      clearTimeout(timer)
      media.removeEventListener('change', resize)
    })
    const records: FileItem[] = data.sources.flatMap((source, ri) => source.files.map((file, fi) => ({ id: `f-${ri}-${fi}`, file, source, ri })))
    // Cache only raw searchable content, never patch headers, hunk metadata or line markers.
    const searchCache = new WeakMap<DiffFile, Record<string, string[]>>()
    const content = (file: DiffFile): string[] => {
      let cache = searchCache.get(file)
      if (!cache) {
        cache = {}
        searchCache.set(file, cache)
      }
      if (!cache[scope.value]) cache[scope.value] = displayRows(file, scope.value, 'spaceShow', T).parsed.filter(row => (scope.value === 'after' ? ['add', 'context'] : ['add', 'del', 'context']).includes(row.kind)).map(row => row.text.toLowerCase())
      return cache[scope.value]
    }
    const contentOnly = ref(false)
    const visible = computed(() => records.filter(item => (source.value === -1 || source.value === item.ri) && (!contentOnly.value || contentChanged(item.file)) && (!query.value || [item.file.path, item.file.old || ''].some(path => path.toLowerCase().includes(query.value)) || content(item.file).some(text => text.includes(query.value)))))
    const groups = computed(() => {
      const result = new Map<string, { name: string; files: FileItem[] }>()
      for (const item of visible.value) {
        const parts = item.file.path.split('/')
        const directory = parts.slice(0, Math.min(data.group_depth, parts.length - 1)).join('/') || T('root')
        const name = item.source.name + ' / ' + directory
        if (!result.has(name)) result.set(name, { name, files: [] })
        result.get(name)!.files.push(item)
      }
      return [...result.values()]
    })
    const totals = computed(() => visible.value.reduce((sum, item) => ({ added: sum.added + (shown(item.file).added || 0), deleted: sum.deleted + (shown(item.file).deleted || 0) }), { added: 0, deleted: 0 }))
    const hasFull = records.some(item => typeof item.file.full_body === 'string')
    const controls: Array<{ label: string; items: Control[] }> = [
      { label: T('ctlFold'), items: [{ id: 'openAll', label: T('openAll'), title: T('openAllTitle'), icon: 'chevrons-up-down' }, { id: 'closeAll', label: T('closeAll'), title: T('closeAllTitle'), icon: 'chevrons-down-up' }] },
      { label: T('ctlLayout'), items: [{ id: 'unified', label: T('layoutUnified'), title: T('layoutUnifiedTitle'), icon: 'rows-2', value: 'layout' }, { id: 'split', label: T('layoutSplit'), title: T('layoutSplitTitle'), icon: 'columns-2', value: 'layout' }, { id: 'inline', label: T('layoutInline'), title: T('layoutInlineTitle'), icon: 'highlighter', value: 'layout' }] },
      ...(hasFull ? [{ label: T('ctlScope'), items: [{ id: 'diff', label: T('scopeDiff'), title: T('scopeDiffTitle'), icon: 'file-diff', value: 'scope' }, { id: 'full', label: T('scopeFull'), title: T('scopeFullTitle'), icon: 'file-text', value: 'scope' }, { id: 'after', label: T('scopeAfter'), title: T('scopeAfterTitle'), icon: 'file-check', value: 'scope' }] }] : []),
      { label: T('ctlSpace'), items: [{ id: 'spaceShow', label: T('spaceShow'), title: T('spaceShowTitle'), icon: 'pilcrow', value: 'whitespace' }, { id: 'spaceIgnore', label: T('spaceIgnore'), title: T('spaceIgnoreTitle'), icon: 'eye-off', value: 'whitespace' }] },
      { label: T('ctlTheme'), items: [{ id: 'light', label: T('themeLight'), title: T('themeLightTitle'), icon: 'sun', value: 'theme' }, { id: 'dark', label: T('themeDark'), title: T('themeDarkTitle'), icon: 'moon', value: 'theme' }, { id: 'hybrid', label: T('themeHybrid'), title: T('themeHybridTitle'), icon: 'eclipse', value: 'theme' }] }
    ]
    const values: Record<ControlValue, { value: string }> = { layout, scope, theme, whitespace }
    const selected = (control: Control) => control.value ? values[control.value].value === control.id : false
    const activate = (control: Control) => {
      if (control.value) values[control.value].value = control.id
      else visible.value.forEach(item => { opened[item.id] = control.id === 'openAll' })
    }
    // The filter button only appears when it would hide at least one file of the whole page.
    const canFilter = records.some(item => !contentChanged(item.file))
    // Closing a file from its header keeps the next file's header where the viewer was looking:
    // at the same place if it was on screen, otherwise at the top of the scroll area.
    const toggleFile = async (id: string) => {
      if (!opened[id]) { opened[id] = true; return }
      const main = document.getElementById('main')!
      const node = document.getElementById(id)
      const next = node?.nextElementSibling
      const top = () => main.getBoundingClientRect().top
      const before = next ? next.getBoundingClientRect().top - top() : null
      const scrolledInto = node && node.getBoundingClientRect().top < top()
      opened[id] = false
      await nextTick()
      if (!scrolledInto) return
      if (!next) { main.scrollTop += node!.getBoundingClientRect().top - top(); return }
      const target = before !== null && before >= 0 && before < main.clientHeight ? before : 0
      main.scrollTop += next.getBoundingClientRect().top - top() - target
    }
    /** The space left above a file that is scrolled to; none on a small screen. */
    const gap = () => mobile.value ? 0 : 12
    const jump = async (id: string) => {
      opened[id] = true
      screen.value = 'diff'
      await nextTick()
      const node = document.getElementById(id)
      const main = document.getElementById('main')
      if (!node || !main) return
      main.scrollTop += node.getBoundingClientRect().top - main.getBoundingClientRect().top - gap()
      node.querySelector('button')?.focus({ preventScroll: true })
    }
    // Enter and Shift+Enter move between the lines (or file headings) that match the search.
    const current = ref(-1)
    const hits = computed(() => {
      const text = query.value
      if (!text) return []
      return visible.value.flatMap(item => {
        const lines = hitRows(item.file, layout.value, scope.value, whitespace.value, text, T)
        if (lines.length) return lines.map(line => ({ id: item.id, line }))
        return [item.file.path, item.file.old || ''].some(path => path.toLowerCase().includes(text)) ? [{ id: item.id, line: -1 }] : []
      })
    })
    watch(hits, () => { current.value = -1 })
    const hitLabel = computed(() => !hits.value.length ? T('hitNone') : current.value < 0 ? T(hits.value.length === 1 ? 'hitTotalOne' : 'hitTotal', { n: hits.value.length }) : T('hitPosition', { i: current.value + 1, n: hits.value.length }))
    const settle = () => new Promise<void>(resolve => setTimeout(resolve, 25))
    /** Bring a hit to the middle of the screen, opening its file and waiting for its lines to be drawn. */
    let revealing = 0
    async function reveal ({ id, line }: { id: string; line: number }) {
      // A later move takes over: an earlier one that is still waiting for lines to be drawn gives up.
      const turn = ++revealing
      document.querySelectorAll('.hit-current').forEach(node => node.classList.remove('hit-current'))
      if (line >= 0) opened[id] = true
      screen.value = 'diff'
      await nextTick()
      const main = document.getElementById('main')!
      const node = document.getElementById(id)!
      const place = (target: Element, middle: boolean) => { main.scrollTop += target.getBoundingClientRect().top - main.getBoundingClientRect().top - (middle ? (main.clientHeight - (target as HTMLElement).offsetHeight) / 2 : gap()) }
      place(node, false)
      if (line < 0) {
        node.querySelector('.file-header-row')!.classList.add('hit-current')
        return
      }
      // A panel draws its lines once it is near the screen, so scroll to it first and wait.
      let row: Element | undefined
      for (let tries = 0; tries < 120 && !row; tries++) {
        row = node.querySelectorAll('.diff-body tbody tr')[line]
        if (!row) await settle()
        if (turn !== revealing) return
      }
      if (!row) return
      place(row, true)
      await settle()
      if (turn !== revealing) return
      place(row, true)
      row.classList.add('hit-current')
    }
    async function step (delta: number) {
      clearTimeout(timer)
      query.value = input.value.toLowerCase()
      await nextTick()
      const list = hits.value
      if (!list.length) return
      current.value = current.value < 0 ? (delta > 0 ? 0 : list.length - 1) : (current.value + delta + list.length) % list.length
      await reveal(list[current.value])
    }
    const onEnter = (event: KeyboardEvent) => {
      // The Enter that confirms a Japanese conversion does not move.
      if (event.isComposing || event.keyCode === 229) return
      event.preventDefault()
      step(event.shiftKey ? -1 : 1)
    }
</script>
