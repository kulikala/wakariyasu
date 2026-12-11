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
import { computed, ref } from 'vue'
import type { FunctionalComponent } from 'vue'
import EffortDue from './EffortDue.vue'
import Fold from '../ui/Fold.vue'
import InstructionMenu from './InstructionMenu.vue'
import { EFFORT_STATE_LABEL_KEYS } from '../answers/answer.ts'
import { fill } from '../lib/blocks.ts'
import { jumpToId } from './jump.ts'
import { effortDeadlines, effortDeadlinesTarget } from '../lib/deadlines.ts'
import { EFFORT_STATE_CHIPS, effortAnchor, effortColor, effortDeadlinesId, effortHue } from '../lib/states.ts'
import type { Deadline, Effort as EffortData } from '../lib/types.ts'
import { countOf, foldedSection, foldOpen, foldSummary, sectionBody, sectionEntries } from '../sections/render.ts'
import type { SectionEntry } from '../sections/render.ts'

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

// Each section gets an id for its heading that is the effort's own, so that two efforts never share one. The first
// deadline section's id is also the one "n more" links to.
const entries = computed<SectionEntry[]>(() => sectionEntries(props.effort.sections.filter(section => section.type !== 'effortsIndex' && section.type !== 'efforts'), `-${props.effort.id}`))

const sectionContext = computed(() => ({ L: props.L, scope: props.effort.id, today: props.today, hue: hue.value, onJumpToDecision: (number: number) => jumpToId('decision-' + number) }))

const SectionBody: FunctionalComponent<{ entry: SectionEntry }> = ({ entry }) => foldedSection(entry, countOf(entry.section), props.L, hideHeading => sectionBody(entry, hideHeading, sectionContext.value))
SectionBody.props = ['entry']
</script>
