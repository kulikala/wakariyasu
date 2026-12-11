<template>
  <section
    :id="anchor"
    class="wk-effort flex flex-col gap-10 border-l-[5px] pl-4 sm:pl-[22px]"
    :style="{ borderLeftColor: color, '--wk-effort-hue': hue }"
    :aria-labelledby="titleId"
    :data-effort="effort.id"
    :data-state="effort.state"
  >
    <header class="wk-effort-head -mb-4 flex flex-col gap-1.5 pb-3.5">
      <p v-if="kicker" class="wk-effort-kicker m-0 text-[0.72rem] font-bold tracking-[0.12em]" data-effort-kicker>{{ kicker }}</p>
      <h2 :id="titleId" class="m-0 flex items-center gap-2.5 text-[1.45rem] font-bold leading-snug [text-wrap:balance]">
        <span v-if="effort.emoji" class="text-[1.3em] leading-none" aria-hidden="true">{{ effort.emoji }}</span>
        <span class="min-w-0">{{ effort.name }}</span>
      </h2>
      <p v-if="effort.sub" class="read my-0 text-[0.92rem] text-muted">{{ effort.sub }}</p>
      <dl
        class="read-card m-0 mt-1 grid w-fit max-w-full grid-cols-[auto_auto_1fr] gap-x-7 gap-y-1.5 rounded-xl border border-line bg-panel px-3.5 py-2.5 hover:bg-[color-mix(in_oklab,var(--color-accent)_5%,var(--color-panel))] max-sm:w-full max-sm:grid-cols-2"
        :class="menuOpen ? 'is-open' : ''"
        data-effort-facts
      >
        <div class="flex min-w-0 flex-col gap-1">
          <dt class="text-[0.68rem] font-semibold tracking-wider text-muted">{{ L.effortFactStatus }}</dt>
          <dd class="m-0"><span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.78rem]" :class="EFFORT_STATE_CHIPS[effort.state]" data-effort-state>{{ stateWord }}</span></dd>
        </div>
        <div class="flex min-w-0 flex-col gap-1">
          <dt class="text-[0.68rem] font-semibold tracking-wider text-muted">{{ L.effortFactInstruction }}</dt>
          <dd class="m-0"><InstructionMenu :effort="effort" :L="L" @open-change="open => { menuOpen = open }" /></dd>
        </div>
        <div class="flex min-w-0 flex-col gap-1 max-sm:col-span-2">
          <dt class="text-[0.68rem] font-semibold tracking-wider text-muted">{{ L.effortFactDue }}</dt>
          <dd class="m-0"><EffortDue :items="deadlines" :more-href="moreHref" :L="L" :today="today" /></dd>
        </div>
      </dl>
    </header>

    <Fold v-if="effort.fold" :summary="foldSummary(effort.fold)" :open="foldOpen(effort.fold)">
      <div class="flex flex-col gap-10">
        <template v-for="entry in entries" :key="entry.id">
          <SectionBody :entry="entry" />
        </template>
      </div>
    </Fold>
    <template v-else>
      <template v-for="entry in entries" :key="entry.id">
        <SectionBody :entry="entry" />
      </template>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, h, ref } from 'vue'
import type { FunctionalComponent } from 'vue'
import Custom from './Custom.vue'
import Deadlines from './Deadlines.vue'
import DecisionsSection from './DecisionsSection.vue'
import Deliverables from './Deliverables.vue'
import EffortDue from './EffortDue.vue'
import Fold from './Fold.vue'
import GoalSection from './GoalSection.vue'
import InstructionMenu from './InstructionMenu.vue'
import InstructionSection from './InstructionSection.vue'
import ProcessesSection from './ProcessesSection.vue'
import StatusSection from './StatusSection.vue'
import TasksSection from './TasksSection.vue'
import { EFFORT_STATE_LABEL_KEYS } from './answer.ts'
import { fill } from './blocks.ts'
import { jumpToId } from './jump.ts'
import { effortDeadlines, effortDeadlinesTarget } from './deadlines.ts'
import { EFFORT_STATE_CHIPS, effortAnchor, effortColor, effortDeadlinesId, effortHue } from './states.ts'
import type { Deadline, Effort as EffortData, SectionData, SectionFold } from './types.ts'

// One effort: its heading (name, description, and the status, instruction and deadline in one frame, I-30), and its
// sections in the order the report gives them. A section with `fold` is drawn inside a Fold whose summary names it, and
// so is the whole effort when it has `fold`. `index` and `total` give "Effort n / total"; with one effort the line is
// left out.
const props = withDefaults(defineProps<{
  effort: EffortData
  index?: number
  total?: number
  L?: Record<string, string>
  // A YYYY-MM-DD day, for tests and previews.
  today?: string
  // The items of the page's deadline sections, and the id of the first such section: the items that name this effort
  // join its deadlines, and "n more" links to that section when the effort has none of its own.
  pageDeadlines?: Deadline[]
  pageDeadlinesId?: string
}>(), {
  index: 0,
  total: 1,
  L: () => ({}),
  today: '',
  pageDeadlines: () => [],
  pageDeadlinesId: 'h-deadlines'
})

const menuOpen = ref(false)

const anchor = computed(() => effortAnchor(props.effort.id))
const titleId = computed(() => `h-effort-${props.effort.id}`)
const color = computed(() => effortColor(props.effort.id, props.effort.hue))
const hue = computed(() => effortHue(props.effort.id, props.effort.hue))
const kicker = computed(() => props.total > 1 ? fill(props.L.effortKicker || '{n} / {total}', { n: props.index + 1, total: props.total }) : '')
const stateWord = computed(() => props.L[EFFORT_STATE_LABEL_KEYS[props.effort.state]] || props.effort.state)
const moreHref = computed(() => effortDeadlinesTarget(props.effort, effortDeadlinesId(props.effort.id), props.pageDeadlinesId, props.pageDeadlines, props.today || undefined))
const deadlines = computed(() => effortDeadlines(props.effort, props.pageDeadlines))

interface Entry {
  id: string
  section: SectionData
}

// Each section gets an id for its heading that is the effort's own, so that two efforts never share one. Only the first
// section of a type takes the plain form, which is also the id "n more" links to for deadlines.
const entries = computed<Entry[]>(() => {
  const seen = new Map<string, number>()
  return props.effort.sections
    .filter(section => section.type !== 'effortsIndex' && section.type !== 'efforts')
    .map(section => {
      const n = seen.get(section.type) ?? 0
      seen.set(section.type, n + 1)
      const base = `h-${section.type}-${props.effort.id}`
      return { id: section.id || (n === 0 ? base : `${base}-${n + 1}`), section }
    })
})

function foldSummary (fold: SectionFold): string {
  return typeof fold === 'string' ? fold : fold.summary
}

function foldOpen (fold: SectionFold): boolean {
  return typeof fold === 'string' ? false : Boolean(fold.open)
}

const foldCount = (n: number | undefined): string | undefined => n === undefined ? undefined : fill(props.L.itemCount || '{n}', { n })

// The number shown on a folded section's summary: the items it holds. A custom section counts the items of a list.
function countOf (section: SectionData): number | undefined {
  switch (section.type) {
    case 'tasks': return section.tasks.length
    case 'deliverables': return section.items.length
    case 'deadlines': return section.items.length
    case 'decisions': return section.decisions.length
    case 'processes': return section.processes.reduce((n, process) => n + process.steps.length, 0)
    case 'status': return section.items?.length
    case 'custom': {
      if (Array.isArray(section.markdown)) return section.markdown.length
      if (Array.isArray(section.callout)) return section.callout.length
      if (typeof section.markdown === 'string') {
        const lines = section.markdown.split('\n').filter(line => line.trim())
        if (lines.length && lines.every(line => /^\s*(- |\d+\. )/.test(line))) return lines.filter(line => /^(- |\d+\. )/.test(line)).length
      }
      return undefined
    }
    default: return undefined
  }
}

function body (entry: Entry, hideHeading: boolean) {
  const { section, id } = entry
  const common = { id, hideHeading, L: props.L, heading: section.heading }
  switch (section.type) {
    case 'goal': return h(GoalSection, { ...common, text: section.text })
    case 'instruction': return h(InstructionSection, { ...common, text: section.text })
    case 'status': return h(StatusSection, { ...common, status: section.items ?? section.text ?? '' })
    case 'deliverables': return h(Deliverables, { ...common, items: section.items })
    case 'processes': return h(ProcessesSection, { ...common, processes: section.processes as never, scope: props.effort.id })
    case 'tasks': return h(TasksSection, { ...common, tasks: section.tasks as never, scope: props.effort.id, onJump: (number: number) => jumpToId('decision-' + number) })
    case 'decisions': return h(DecisionsSection, { ...common, decisions: section.decisions as never, scope: props.effort.id })
    case 'deadlines': return h(Deadlines, { ...common, items: section.items, today: props.today, hue: hue.value })
    case 'custom': return h(Custom, { ...common, heading: section.heading, icon: section.icon, markdown: section.markdown, html: section.html, callout: section.callout })
    default: return null
  }
}

const SectionBody: FunctionalComponent<{ entry: Entry }> = ({ entry }) => {
  const fold = entry.section.fold
  if (!fold) return body(entry, false)
  return h(Fold, { summary: foldSummary(fold), open: foldOpen(fold), count: foldCount(countOf(entry.section)) }, { default: () => body(entry, true) })
}
SectionBody.props = ['entry']
</script>
