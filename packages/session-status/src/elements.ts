// The entry that registers the wk- custom elements (D-3). Importing it registers nothing; call defineElements() after
// installStyles(). The elements draw without a shadow root, so the page's styles, the copy button of copy-selection and
// the link card reach them. Each element carries the attribute data-wk, to which the parts' reset of the browser's
// styles is limited. They share one state with the status page and with components.js through the store (D-4).
import { defineComponent, defineCustomElement, h, nextTick, onBeforeUnmount, ref, shallowReactive, shallowRef, watchEffect } from 'vue'
import type { Component } from 'vue'
import AnswerSheet from './answers/AnswerSheet.vue'
import Callout from './sections/Callout.vue'
import Custom from './sections/Custom.vue'
import DateChip from './ui/DateChip.vue'
import Deadlines from './sections/Deadlines.vue'
import DecisionsSection from './sections/DecisionsSection.vue'
import Deliverables from './sections/Deliverables.vue'
import Effort from './page/Effort.vue'
import EffortsIndex from './page/EffortsIndex.vue'
import Fold from './ui/Fold.vue'
import GoalSection from './sections/GoalSection.vue'
import InstructionSection from './sections/InstructionSection.vue'
import PageHeader from './page/PageHeader.vue'
import ProcessesSection from './sections/ProcessesSection.vue'
import ReplyTray from './answers/ReplyTray.vue'
import StatusPage from './page/App.vue'
import StatusSection from './sections/StatusSection.vue'
import Tag from './ui/Tag.vue'
import TasksSection from './sections/TasksSection.vue'
import { answerCountText, answerKeys, buildAnswerText, countAnswerItems, dropSentMessages, recordSentInstructions, recordSentMessages } from './answers/answer.ts'
import { fill } from './lib/blocks.ts'
import { jumpToId } from './page/jump.ts'
import { copyAndRecord } from './answers/copy.ts'
import { collectReport } from './page/report.ts'
import type { Piece } from './page/report.ts'
import { effortAnchor } from './lib/states.ts'
import { accentStyle, parseWords } from './lib/options.ts'
import { decisionId, decisionKey, getStore, messageKey, peekStore } from './answers/store.ts'
import type { Deadline, Effort as EffortData, ReportTask, SectionData, StatusReport } from './lib/types.ts'

// The bundler builds of Vue (jsDelivr's +esm module, which an artifact page loads) leave the compile-time feature flags
// to the page's bundler, and a custom element reads __VUE_PROD_DEVTOOLS__ when it mounts. Without a value, every element
// fails with a ReferenceError. The browser builds define the flags themselves, so a value set here changes nothing there.
const flags = globalThis as Record<string, unknown>
flags.__VUE_OPTIONS_API__ ??= true
flags.__VUE_PROD_DEVTOOLS__ ??= false
flags.__VUE_PROD_HYDRATION_MISMATCH_DETAILS__ ??= false

export interface DefineElementsOptions {
  // Words that go into every element. They add to the words of a language pack.
  labels?: Record<string, string>
  // The code of a language pack to load, such as "ja".
  lang?: string
  // False when the document draws the status page itself, so that every input field shows. True by default: a part
  // placed alone shows its input field only when it is given the attribute (I-28).
  standalone?: boolean
  // The name the readers' answers are saved under when the page has no wk-page. Pages of one origin, such as files opened
  // from one computer, share the browser's storage, and a page drops saved answers to items it does not have.
  pageId?: string
}

type Words = Record<string, string>
// A part's props as the wrapper sees them; the part decides their types.
type Props = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

// The words of the elements. wk-page and defineElements() fill them.
const words = shallowRef<Words>({})

async function loadPack (lang: string): Promise<Words> {
  try {
    // The page's import map resolves this name to the file of a fixed version. The name is built at run time, so the
    // build leaves the import as it is.
    const module = await import(/* @vite-ignore */ `@wakariyasu/session-status/lang/${lang}.js`) as { default: Words }
    return module.default || {}
  } catch {
    return {}
  }
}

function addWords (more: Words): void {
  words.value = { ...words.value, ...more }
  peekStore()?.configure({ labels: more })
}

// The store is made by the first element that connects, because its saving name comes from the page's `pageId`, which
// a wk-page or the options of defineElements give, and it cannot change afterwards.
let standaloneDefault = true
let pageIdDefault: string | undefined
function ensureStore (pageId?: string): void {
  getStore({ pageId: pageId || pageIdDefault, standalone: standaloneDefault, labels: words.value })
}

// The store is not reactive by itself; it tells its listeners, and this counter turns that into a dependency.
const storeVersion = ref(0)
let subscribed = false
function followStore (): void {
  if (subscribed) return
  subscribed = true
  getStore().subscribe(() => { storeVersion.value++ })
}


// ---------------------------------------------------------------------------
// What the elements on the page hold, put together as a report, so that the tray and the answer sheet can write the
// answer text from the parts that were placed on their own.
// ---------------------------------------------------------------------------

const pieces = shallowReactive(new Map<object, Piece>())
let loadAsked = false
let registrations = 0

function currentReport (): StatusReport {
  return collectReport(pieces.values(), document.title)
}

// Reads the saved state back once the document is parsed and the elements have stopped registering what they hold; a
// key that no element holds is dropped (I-35). An element added later starts from what the store holds at that time.
function scheduleLoad (): void {
  if (loadAsked) return
  loadAsked = true
  const parsed = document.readyState === 'loading'
    ? new Promise<void>(resolve => document.addEventListener('DOMContentLoaded', () => resolve(), { once: true }))
    : Promise.resolve()
  const quiet = (): Promise<void> => new Promise(resolve => {
    let seen = registrations
    const tick = (): void => {
      if (registrations === seen) { resolve(); return }
      seen = registrations
      setTimeout(tick, 50)
    }
    setTimeout(tick, 50)
  })
  void parsed.then(quiet).then(() => {
    const store = getStore()
    const report = currentReport()
    const settle = (): void => {
      for (const effort of report.efforts) store.activeInstruction(effort.id, effort.state)
      dropSentMessages(report, store)
      storeVersion.value++
    }
    void store.load(answerKeys(report)).then(settle, settle)
    store.whenDbSettled().then(() => { dropSentMessages(report, store) }, () => {})
  })
}

function register (owner: object, piece: Piece): void {
  pieces.set(owner, piece)
  registrations++
  scheduleLoad()
}

function unregister (owner: object): void {
  if (pieces.delete(owner)) registrations++
}

// The items of the deadline sections placed on the page outside an effort.
function piecePageDeadlines (): Deadline[] {
  return currentReport().sections.flatMap(section => section.type === 'deadlines' ? section.items : [])
}

function pieceEfforts (): EffortData[] {
  return currentReport().efforts
}

// ---------------------------------------------------------------------------
// The tray and the answer sheet share what they show.
// ---------------------------------------------------------------------------

const ui = shallowReactive({ sheetOpen: false, copyState: '' })
let sheetInstance: { select?: () => void } | null = null
let resetTimer: ReturnType<typeof setTimeout> | undefined

function answerState () {
  void storeVersion.value
  const store = getStore()
  const report = currentReport()
  const L = words.value
  const counts = countAnswerItems(report, store)
  return {
    store,
    report,
    L,
    text: buildAnswerText({ data: report, store, L }),
    countText: answerCountText(L, counts)
  }
}

const AnswerSheetElement = defineComponent({
  name: 'WkAnswerSheet',
  setup () {
    followStore()
    return () => {
      const state = answerState()
      return h(AnswerSheet, {
        ref: (instance: unknown) => { sheetInstance = instance as { select?: () => void } | null },
        text: state.text,
        open: ui.sheetOpen,
        countText: state.countText,
        failed: ui.copyState === 'failed',
        L: state.L,
        onToggle: (open: boolean) => { ui.sheetOpen = open }
      })
    }
  }
})

const ReplyTrayElement = defineComponent({
  name: 'WkReplyTray',
  setup () {
    followStore()
    async function copy (): Promise<void> {
      // Clearing the state first lets a repeated copy show and announce its result again.
      ui.copyState = ''
      const state = answerState()
      const ok = await copyAndRecord(state.text, () => { recordSentInstructions(state.report, state.store); recordSentMessages(state.report, state.store) })
      ui.copyState = ok ? 'copied' : 'failed'
      if (!ok) {
        ui.sheetOpen = true
        await nextTick()
        sheetInstance?.select?.()
      }
      clearTimeout(resetTimer)
      if (ok) resetTimer = setTimeout(() => { ui.copyState = '' }, 2000)
    }
    return () => {
      const state = answerState()
      const overall = state.store.get(messageKey(null, 'page'))
      const hasDecisions = state.report.sections.some(s => s.type === 'decisions') || state.report.efforts.some(e => e.sections.some(s => s.type === 'decisions'))
      return h(ReplyTray, {
        modelValue: typeof overall === 'string' ? overall : '',
        'onUpdate:modelValue': (text: string) => state.store.set(messageKey(null, 'page'), text),
        copyLabel: hasDecisions ? state.L.copy : state.L.copyReply,
        copied: ui.copyState === 'copied',
        countText: state.countText,
        notices: state.store.notices.map(notice => notice === 'storage-unavailable' ? state.L.storeUnavailable : state.L.storeDiscardedAnswers).filter(Boolean),
        L: state.L,
        onCopy: () => { void copy() }
      })
    }
  }
})

// ---------------------------------------------------------------------------
// The wrapper of a part: it gives the part the page's words, registers what the part holds, and, for a section part,
// folds it when the element has the attribute `fold`.
// ---------------------------------------------------------------------------

interface WrapOptions {
  // What the element holds, for the answer text. Read again when its properties change.
  piece?: (props: Props) => Piece | null
  // Props to add or replace: event handlers, and values taken from the other elements.
  extra?: (props: Props) => Props
  // The number of items a fold shows next to its summary.
  count?: (props: Props) => number | undefined
  // The element takes the attributes `fold` and `fold-open`.
  foldable?: boolean
  // The children of the element go after the part, as the rest of its HTML.
  slot?: boolean
  // The heading's id comes from the attribute `heading-id`, so that the element's own id stays its own.
  headingId?: boolean
  // Attributes whose names would collide with an attribute of every element, as { part prop: attribute prop }.
  rename?: Record<string, string>
}

function wrap (name: string, Part: Component, options: WrapOptions = {}): Component {
  const declared: Record<string, unknown> = { ...((Part as { props?: Record<string, unknown> }).props || {}) }
  delete declared.L
  declared.accent = String
  declared.words = [String, Object]
  if (options.headingId) { delete declared.id; declared.headingId = String }
  if (options.foldable) { declared.fold = String; declared.foldOpen = Boolean }
  for (const [from, to] of Object.entries(options.rename || {})) {
    declared[to] = declared[from]
    delete declared[from]
  }
  return defineComponent({
    name,
    props: declared as never,
    setup (props: Props) {
      const owner = {}
      if (options.piece) {
        watchEffect(() => {
          const piece = options.piece!(props)
          if (piece) register(owner, piece)
          else unregister(owner)
        })
      }
      followStore()
      onBeforeUnmount(() => unregister(owner))
      return () => {
        void storeVersion.value
        const { fold, foldOpen, headingId, accent, words: own, ...rest } = props
        const passed: Props = { ...rest, ...(options.extra ? options.extra(props) : {}), L: { ...words.value, ...parseWords(own) } }
        for (const [from, to] of Object.entries(options.rename || {})) {
          passed[from] = passed[to]
          delete passed[to]
        }
        if (options.headingId) passed.id = headingId
        // A section part draws a heading only when it is given one, so that the page can write its own headings.
        if (options.headingId && !props.heading) passed.hideHeading = true
        const paint = accentStyle(accent)
        const painted = (node: ReturnType<typeof h> | ReturnType<typeof h>[]) => paint ? h('div', { style: paint }, node) : node
        if (options.foldable && fold) {
          return painted(h(Fold, { summary: fold, open: foldOpen || undefined, count: options.count?.(props) }, { default: () => h(Part, { ...passed, hideHeading: true }) }))
        }
        const node = h(Part, passed)
        return painted(options.slot ? [node, h('slot')] : node)
      }
    }
  })
}

// ---------------------------------------------------------------------------
// An element reads its data from a child <script type="application/json">.
// ---------------------------------------------------------------------------

interface ElementSpec {
  tag: string
  component: Component
  // The property the JSON goes into. With `spread`, the JSON is an object whose keys are the properties.
  json?: string
  spread?: boolean
}

interface ConnectableElement extends HTMLElement { connectedCallback (): void }
type CustomElementBase = new () => ConnectableElement

// A shadowRoot: false Vue element moves its children into slots before setup runs, so a script of data is read here,
// before Vue connects the element, and taken out of the element.
function readJson (el: HTMLElement, spec: ElementSpec): void {
  const script = el.querySelector(':scope > script[type="application/json"]')
  if (!script) return
  let value: unknown
  try {
    value = JSON.parse(script.textContent || 'null')
  } catch (error) {
    console.error(`<${spec.tag}>: the JSON of the data is not valid`, error)
    script.remove()
    return
  }
  script.remove()
  const target = el as unknown as Record<string, unknown>
  const has = (key: string): boolean => Object.prototype.hasOwnProperty.call(target, key)
  if (spec.spread) {
    if (value && typeof value === 'object') {
      for (const [key, item] of Object.entries(value as Record<string, unknown>)) if (!has(key)) target[key] = item
    }
  } else if (spec.json && !has(spec.json)) {
    target[spec.json] = value
  }
}

function makeElement (spec: ElementSpec): CustomElementConstructor {
  const Base = defineCustomElement(spec.component as never, { shadowRoot: false }) as unknown as CustomElementBase
  return class extends Base {
    connectedCallback (): void {
      // While the parser is still reading the document the children may not be there yet.
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => { if (this.isConnected) this.connectedCallback() }, { once: true })
        return
      }
      // The parts' reset of the browser's styles applies to the elements that carry data-wk and to what is inside them.
      if (!this.hasAttribute('data-wk')) this.setAttribute('data-wk', '')
      readJson(this, spec)
      const isPage = spec.tag === 'wk-page'
      ensureStore(isPage ? ((this as unknown as { data?: StatusReport }).data?.pageId) : undefined)
      // A wk-page is the whole status page, so every input field shows.
      if (isPage) getStore().configure({ standalone: false })
      super.connectedCallback()
    }
  } as unknown as CustomElementConstructor
}

// ---------------------------------------------------------------------------
// The elements.
// ---------------------------------------------------------------------------

// The whole status page: the report is the JSON child, the language is the attribute `lang`.
const PageElement = defineComponent({
  name: 'WkPage',
  props: { data: { type: Object, default: undefined }, lang: String, today: { type: String, default: '' } },
  setup (props: { data?: StatusReport; lang?: string; today: string }) {
    const ready = ref(!props.lang)
    if (props.lang) void loadPack(props.lang).then(pack => { addWords(pack); ready.value = true })
    return () => {
      if (!ready.value || !props.data) return null
      return h(StatusPage, { key: props.data as unknown as string, data: props.data, L: { ...words.value, ...(props.data.labels || {}) }, today: props.today })
    }
  }
})

const itemsOf = (props: Props, key: string): number => (props[key] || []).length
const sectionPiece = (type: string, key: string) => (props: Props): Piece | null =>
  Array.isArray(props[key]) ? { section: { type, [key]: props[key] } as unknown as SectionData, scope: props.scope || null } : null

// The tasks and decisions the header counts when it is not given its own: those of the other elements on the page.
function headerFacts (props: Props): Props {
  const report = currentReport()
  const sections = [...report.sections, ...report.efforts.flatMap(e => e.sections)]
  const tasks: ReportTask[] = props.tasks.length
    ? props.tasks
    : sections.flatMap(s => s.type === 'tasks' ? s.tasks.map(t => ({ task: t.task, state: t.state, decision: t.decision })) : [])
  const decisions = props.decisions.length
    ? props.decisions
    : [
        ...report.sections.flatMap(s => s.type === 'decisions' ? s.decisions.map(d => ({ key: decisionKey(null, decisionId(d)), number: d.number, question: d.question, effort: '' })) : []),
        ...report.efforts.flatMap(e => e.sections.flatMap(s => s.type === 'decisions' ? s.decisions.map(d => ({ key: decisionKey(e.id, decisionId(d)), number: d.number, question: d.question, effort: [e.emoji, e.name].filter(Boolean).join(' ') })) : []))
      ]
  return { tasks, decisions }
}

const SPECS: ElementSpec[] = [
  { tag: 'wk-page', component: PageElement, json: 'data' },
  {
    tag: 'wk-header',
    component: wrap('WkHeader', PageHeader, {
      rename: { title: 'pageTitle' },
      piece: props => ({ meta: { title: props.pageTitle, asOf: props.asOf } }),
      // A header placed alone names no kind of page unless it is given `kind`.
      extra: props => ({ ...headerFacts(props), kind: props.kind ?? '' })
    }),
    json: 'tasks'
  },
  {
    tag: 'wk-goal',
    component: wrap('WkGoal', GoalSection, {
      foldable: true,
      headingId: true,
      // The text is one place for a message, named by the section's id.
      piece: props => props.text ? { section: { type: 'goal', id: props.sectionId || props.headingId || undefined, heading: props.heading || undefined, text: props.text } as SectionData, scope: props.scope || null } : null,
      extra: props => ({ sectionId: props.sectionId || props.headingId || '' })
    }),
    json: 'text'
  },
  {
    tag: 'wk-instruction',
    component: wrap('WkInstruction', InstructionSection, {
      foldable: true,
      headingId: true,
      // The text is one place for a message, named by the section's id.
      piece: props => props.text ? { section: { type: 'instruction', id: props.sectionId || props.headingId || undefined, heading: props.heading || undefined, text: props.text } as SectionData, scope: props.scope || null } : null,
      extra: props => ({ sectionId: props.sectionId || props.headingId || '' })
    }),
    json: 'text'
  },
  {
    tag: 'wk-status',
    component: wrap('WkStatus', StatusSection, {
      foldable: true,
      headingId: true,
      // The id of a status written as text names its one place for a message.
      piece: props => props.status && props.status.length
        ? { section: { type: 'status', id: props.sectionId || props.headingId || undefined, heading: props.heading || undefined, ...(Array.isArray(props.status) ? { items: props.status } : { text: props.status }) } as SectionData, scope: props.scope || null }
        : null,
      extra: props => ({ sectionId: props.sectionId || props.headingId || '' })
    }),
    json: 'status'
  },
  { tag: 'wk-deliverables', component: wrap('WkDeliverables', Deliverables, { foldable: true, headingId: true, count: props => itemsOf(props, 'items'), piece: sectionPiece('deliverables', 'items') }), json: 'items' },
  { tag: 'wk-processes', component: wrap('WkProcesses', ProcessesSection, { foldable: true, headingId: true, count: props => ((props.processes || []) as { steps?: unknown[] }[]).reduce((n, p) => n + (p.steps || []).length, 0), piece: sectionPiece('processes', 'processes') }), json: 'processes' },
  {
    tag: 'wk-tasks',
    component: wrap('WkTasks', TasksSection, {
      foldable: true,
      headingId: true,
      count: props => itemsOf(props, 'tasks'),
      piece: sectionPiece('tasks', 'tasks'),
      extra: () => ({ onJump: (number: number) => jumpToId('decision-' + number) })
    }),
    json: 'tasks'
  },
  { tag: 'wk-decisions', component: wrap('WkDecisions', DecisionsSection, { foldable: true, headingId: true, count: props => itemsOf(props, 'decisions'), piece: sectionPiece('decisions', 'decisions') }), json: 'decisions' },
  {
    tag: 'wk-deadlines',
    component: wrap('WkDeadlines', Deadlines, {
      foldable: true,
      headingId: true,
      count: props => itemsOf(props, 'items'),
      piece: sectionPiece('deadlines', 'items'),
      extra: props => ({ efforts: props.efforts.length ? props.efforts : pieceEfforts() })
    }),
    json: 'items'
  },
  {
    tag: 'wk-efforts-index',
    component: wrap('WkEffortsIndex', EffortsIndex, {
      foldable: true,
      headingId: true,
      count: props => (props.efforts.length ? props.efforts : pieceEfforts()).length,
      extra: props => ({ efforts: props.efforts.length ? props.efforts : pieceEfforts(), pageDeadlines: props.pageDeadlines.length ? props.pageDeadlines : piecePageDeadlines(), onJump: (id: string) => jumpToId(effortAnchor(id)) })
    }),
    json: 'efforts'
  },
  {
    tag: 'wk-effort',
    component: wrap('WkEffort', Effort, { slot: true, extra: props => ({ pageDeadlines: props.pageDeadlines.length ? props.pageDeadlines : piecePageDeadlines() }), piece: props => props.effort ? { effort: props.effort as EffortData } : null }),
    json: 'effort'
  },
  {
    tag: 'wk-custom',
    component: wrap('WkCustom', Custom, {
      foldable: true,
      headingId: true,
      // A custom section takes a message only when it has a heading, which names it in the answer text.
      piece: props => props.heading ? { section: { type: 'custom', id: props.commentId || props.headingId || undefined, heading: props.heading } as SectionData, scope: props.scope || null } : null,
      extra: props => ({ commentId: props.commentId || props.headingId || props.heading || '' })
    }),
    spread: true
  },
  { tag: 'wk-callout', component: wrap('WkCallout', Callout), json: 'text' },
  { tag: 'wk-date-chip', component: wrap('WkDateChip', DateChip) },
  { tag: 'wk-tag', component: Tag },
  { tag: 'wk-fold', component: Fold },
  { tag: 'wk-answer-sheet', component: AnswerSheetElement },
  { tag: 'wk-reply-tray', component: ReplyTrayElement }
]

// Registers the wk- elements that are not registered yet. Words come from `labels` and from the pack of `lang`; the
// returned promise settles when the elements are registered. A wk-page takes the language of its own `lang` attribute.
export function defineElements (options: DefineElementsOptions = {}): Promise<void> {
  standaloneDefault = options.standalone ?? true
  pageIdDefault = options.pageId
  peekStore()?.configure({ standalone: standaloneDefault })
  const define = (): void => {
    for (const spec of SPECS) {
      if (customElements.get(spec.tag)) continue
      customElements.define(spec.tag, makeElement(spec))
    }
  }
  if (options.labels) addWords(options.labels)
  if (!options.lang) { define(); return Promise.resolve() }
  // The parts read their words when they draw, so the elements are registered once the pack has arrived.
  return loadPack(options.lang).then(pack => { addWords({ ...pack, ...(options.labels || {}) }); define() })
}
