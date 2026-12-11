<template>
  <section v-if="rows.length" class="flex flex-col gap-3" :aria-labelledby="hideHeading ? undefined : headingId" :aria-label="hideHeading ? label : undefined">
    <SectionHeading :id="headingId" :icon="layers" :label="label" :hidden="hideHeading" />
    <div class="overflow-x-auto rounded-xl border border-line bg-panel focus-visible:outline-2 focus-visible:outline-accent" tabindex="0" role="region" :aria-label="label || undefined">
      <table class="w-full border-separate border-spacing-0 text-left text-[0.9rem] max-sm:block" data-efforts-index>
        <thead class="max-sm:hidden">
          <tr>
            <th scope="col" class="bg-sunk px-3.5 py-2 text-[0.72rem] font-semibold tracking-wide text-muted">{{ L.effortsColEffort }}</th>
            <th scope="col" class="w-px whitespace-nowrap bg-sunk px-3.5 py-2 text-[0.72rem] font-semibold tracking-wide text-muted">{{ L.effortsColStatus }}</th>
            <th scope="col" class="w-[28%] bg-sunk px-3.5 py-2 text-[0.72rem] font-semibold tracking-wide text-muted">{{ L.effortsColTasks }}</th>
            <th scope="col" class="bg-sunk px-3.5 py-2 text-[0.72rem] font-semibold tracking-wide text-muted">{{ L.effortsColDue }}</th>
            <th scope="col" class="w-px whitespace-nowrap bg-sunk px-3.5 py-2 text-[0.72rem] font-semibold tracking-wide text-muted">{{ L.effortsColDecisions }}</th>
          </tr>
        </thead>
        <tbody class="max-sm:block">
          <tr
            v-for="row in rows"
            :key="row.effort.id"
            class="read-row group cursor-pointer hover:bg-[color-mix(in_oklab,var(--color-accent)_8%,transparent)] max-sm:grid max-sm:grid-cols-[auto_minmax(0,1fr)] max-sm:items-center max-sm:gap-x-3 max-sm:gap-y-2 max-sm:border-t max-sm:border-line max-sm:py-3 max-sm:pl-4 max-sm:pr-3.5 max-sm:first:border-t-0"
            :class="openId === row.effort.id ? 'is-open' : ''"
            :style="{ boxShadow: 'inset 4px 0 0 ' + row.color }"
            :data-effort-row="row.effort.id"
            @click="jump(row.effort.id)"
          >
            <td class="group-hover:bg-[color-mix(in_oklab,var(--color-accent)_8%,var(--color-panel))] group-[.is-open]:bg-[color-mix(in_oklab,var(--color-accent)_8%,var(--color-panel))] max-sm:group-hover:bg-transparent min-w-[15em] border-t border-line px-3.5 py-3 pl-5 align-middle max-sm:contents">
              <span class="flex flex-col gap-0.5 max-sm:col-span-full">
                <a :href="'#' + effortAnchor(row.effort.id)" class="read inline-flex items-center gap-1.5 font-bold text-ink no-underline" @click.stop="onNameClick(row.effort.id, $event)">
                  <span v-if="row.effort.emoji" aria-hidden="true">{{ row.effort.emoji }}</span>
                  <span>{{ row.effort.name }}</span>
                </a>
                <span v-if="row.effort.sub" class="read block text-[0.8rem] text-muted">{{ row.effort.sub }}</span>
              </span>
            </td>
            <td class="group-hover:bg-[color-mix(in_oklab,var(--color-accent)_8%,var(--color-panel))] group-[.is-open]:bg-[color-mix(in_oklab,var(--color-accent)_8%,var(--color-panel))] max-sm:group-hover:bg-transparent w-px whitespace-nowrap border-t border-line px-3.5 py-3 align-middle max-sm:contents">
              <span class="hidden text-[0.72rem] font-semibold text-muted max-sm:block">{{ L.effortsColStatus }}</span>
              <span class="inline-flex flex-wrap items-center gap-1.5 max-sm:min-w-0">
                <span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.78rem]" :class="EFFORT_STATE_CHIPS[row.effort.state]">{{ stateWord(row.effort.state) }}</span>
                <InstructionMenu :effort="row.effort" :L="L" @open-change="open => setOpen(row.effort.id, open)" />
              </span>
            </td>
            <td class="group-hover:bg-[color-mix(in_oklab,var(--color-accent)_8%,var(--color-panel))] group-[.is-open]:bg-[color-mix(in_oklab,var(--color-accent)_8%,var(--color-panel))] max-sm:group-hover:bg-transparent border-t border-line px-3.5 py-3 align-middle max-sm:contents">
              <span class="hidden text-[0.72rem] font-semibold text-muted max-sm:block">{{ L.effortsColTasks }}</span>
              <span class="flex min-w-0 flex-col gap-1">
                <template v-if="row.tasks.total > 0">
                  <span class="flex h-2 min-w-20 overflow-hidden rounded-full bg-sunk" role="img" :aria-label="L.effortsTasksBreakdown">
                    <span v-for="g in row.tasks.groups" :key="g.key" class="block h-full" :class="TONES[g.tone].bar" :style="{ width: (g.count / row.tasks.total * 100) + '%' }"></span>
                  </span>
                  <span class="read flex flex-wrap gap-x-2.5 gap-y-0.5 text-xs text-muted">
                    <span v-for="g in row.tasks.groups" :key="g.key" class="whitespace-nowrap">{{ g.label }} <b class="font-semibold tabular-nums">{{ g.count }}</b></span>
                  </span>
                </template>
                <span v-else class="text-sm text-muted">{{ L.effortsTasksNone }}</span>
              </span>
            </td>
            <td class="group-hover:bg-[color-mix(in_oklab,var(--color-accent)_8%,var(--color-panel))] group-[.is-open]:bg-[color-mix(in_oklab,var(--color-accent)_8%,var(--color-panel))] max-sm:group-hover:bg-transparent border-t border-line px-3.5 py-3 align-middle max-sm:contents">
              <span class="hidden text-[0.72rem] font-semibold text-muted max-sm:block">{{ L.effortsColDue }}</span>
              <span class="min-w-0"><EffortDue :items="row.deadlines" :more-href="row.moreHref" :L="L" :today="today" /></span>
            </td>
            <td class="group-hover:bg-[color-mix(in_oklab,var(--color-accent)_8%,var(--color-panel))] group-[.is-open]:bg-[color-mix(in_oklab,var(--color-accent)_8%,var(--color-panel))] max-sm:group-hover:bg-transparent w-px whitespace-nowrap border-t border-line px-3.5 py-3 align-middle max-sm:contents">
              <span class="hidden text-[0.72rem] font-semibold text-muted max-sm:block">{{ L.effortsColDecisions }}</span>
              <span class="min-w-0">
                <a v-if="row.waiting.length" :href="'#decision-' + row.waiting[0]" class="inline-flex items-center rounded-full bg-decision px-2.5 py-0.5 text-[0.78rem] font-semibold text-white no-underline tabular-nums hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-decision" data-waiting @click.stop.prevent="jumpToId('decision-' + row.waiting[0])">{{ fill(L.effortsDecisionsWaiting || '{n}', { n: row.waiting.join(L.numberSeparator || ', ') }) }}</a>
                <span v-else class="text-sm text-muted">{{ L.effortsDecisionsNone }}</span>
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import EffortDue from './EffortDue.vue'
import { jumpToId } from './jump.ts'
import InstructionMenu from './InstructionMenu.vue'
import SectionHeading from '../ui/SectionHeading.vue'
import { EFFORT_STATE_LABEL_KEYS } from '../answers/answer.ts'
import { fill } from '../lib/blocks.ts'
import { effortDeadlines, effortDeadlinesTarget } from '../lib/deadlines.ts'
import { EFFORT_STATE_CHIPS, TONES, effortAnchor, effortColor, effortDeadlinesId, mapTask, summarize } from '../lib/states.ts'
import { decisionId, decisionKey, getStore } from '../answers/store.ts'
import type { Deadline, Effort, EffortState, ReportTask } from '../lib/types.ts'
import layers from 'lucide/dist/esm/icons/layers.mjs'

// The efforts as a table, one row per effort: status and instruction, the tasks by state, the deadline, and the
// decisions still waiting (I-1b, I-30). A row takes the reader to the effort's heading. Below 640px a row is a card.
const props = withDefaults(defineProps<{
  efforts?: Effort[]
  L?: Record<string, string>
  hideHeading?: boolean
  id?: string
  heading?: string
  // A YYYY-MM-DD day, for tests and previews.
  today?: string
  // The items of the page's deadline sections and the id of the first such section (I-30).
  pageDeadlines?: Deadline[]
  pageDeadlinesId?: string
}>(), {
  efforts: () => [],
  L: () => ({}),
  hideHeading: false,
  id: '',
  heading: '',
  today: '',
  pageDeadlines: () => [],
  pageDeadlinesId: 'h-deadlines'
})

const emit = defineEmits<{ jump: [effortId: string] }>()

const store = getStore()
const version = ref(0)
const stopStore = store.subscribe(() => { version.value++ })
onBeforeUnmount(stopStore)

const headingId = computed(() => props.id || 'h-efforts-index')
const label = computed(() => props.heading || props.L.effortsIndex || '')
const openId = ref('')

function stateWord (state: EffortState): string {
  return props.L[EFFORT_STATE_LABEL_KEYS[state]] || state
}

const rows = computed(() => {
  void version.value
  return props.efforts.map(effort => {
    const tasks = effort.sections.flatMap(section => section.type === 'tasks' ? section.tasks : [])
    const groups = summarize(tasks.map(task => mapTask({ task: task.task, state: task.state } as ReportTask, props.L)))
    const decisions = effort.sections.flatMap(section => section.type === 'decisions' ? section.decisions.map(d => ({ key: decisionKey(effort.id, decisionId(d)), number: d.number })) : [])
    const open = new Set(store.waitingKeys(decisions.map(d => d.key)))
    return {
      effort,
      color: effortColor(effort.id, effort.hue),
      tasks: { total: tasks.length, groups },
      deadlines: effortDeadlines(effort, props.pageDeadlines),
      moreHref: effortDeadlinesTarget(effort, effortDeadlinesId(effort.id), props.pageDeadlinesId, props.pageDeadlines, props.today || undefined),
      // The numbers of the decisions not answered yet; the chip names them and links to the first (I-23).
      waiting: decisions.filter(d => open.has(d.key)).map(d => d.number)
    }
  })
})

function setOpen (id: string, open: boolean): void {
  if (open) openId.value = id
  else if (openId.value === id) openId.value = ''
}

function scrollTo (id: string): void {
  jumpToId(effortAnchor(id))
}

function jump (id: string): void {
  emit('jump', id)
  scrollTo(id)
}

// The link keeps the address in step with the effort; the scroll is done here so that it is smooth like a row's.
function onNameClick (id: string, event: Event): void {
  event.preventDefault()
  history.replaceState(null, '', '#' + effortAnchor(id))
  jump(id)
}
</script>
