<template>
  <header class="flex flex-col gap-5">
    <p v-if="kindText || asOf" class="font-mono text-xs uppercase tracking-[0.14em] text-muted">
      <span v-if="kindText">{{ kindText }}</span><template v-if="asOf"><span v-if="kindText" aria-hidden="true"> · </span><span>{{ fill(L.asOf, { asOf }) }}</span></template>
    </p>
    <h1 class="text-3xl font-bold leading-tight tracking-tight [text-wrap:balance] md:text-4xl">{{ title }}</h1>
    <div v-if="summary.length && !noCounts" class="flex flex-col gap-3">
      <div class="flex h-2.5 w-full overflow-hidden rounded-full bg-sunk" role="img" :aria-label="summaryLabel">
        <div v-for="s in summary" :key="s.key" class="h-full" :class="TONES[s.tone].bar" :style="{ flexGrow: s.count }"></div>
      </div>
      <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <li v-for="s in summary" :key="s.key" class="flex items-center gap-1.5"><span>{{ s.emoji }}</span><span>{{ s.label }}</span><span class="font-mono font-medium text-ink">{{ s.count }}</span></li>
      </ul>
    </div>
    <div v-if="waiting.length && !noNotice" class="wk-waiting-notice flex flex-col gap-1 rounded-2xl border-2 border-decision bg-decision-soft px-4 py-3 text-sm text-decision" role="status">
      <p class="m-0 flex items-center gap-2 font-bold"><span aria-hidden="true">🙋</span><span>{{ fill(L.waitingNotice, { n: waiting.length }) }}</span></p>
      <ul class="m-0 flex list-none flex-col p-0">
        <li v-for="d in waiting" :key="d.key" class="border-t border-[color-mix(in_oklab,var(--color-decision)_25%,transparent)] first:border-t-0">
          <a :href="'#decision-' + d.number" class="press -mx-2 flex items-baseline gap-2.5 rounded-lg px-2 py-2 text-decision no-underline hover:bg-[color-mix(in_oklab,var(--color-decision)_10%,transparent)]" @click.prevent="jumpToId('decision-' + d.number)">
            <span class="flex size-6 flex-none items-center justify-center self-start rounded-full bg-decision font-mono text-xs font-medium text-accent-ink">{{ d.number }}</span>
            <span class="flex min-w-0 flex-col gap-0.5"><span class="text-[0.95rem] font-semibold leading-snug">{{ d.question }}</span><span v-if="d.effort" class="text-xs font-normal opacity-85">{{ d.effort }}</span></span>
          </a>
        </li>
      </ul>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { getStore } from '../answers/store.ts'
import { fill } from '../lib/blocks.ts'
import { jumpToId } from './jump.ts'
import { TONES, mapTask, summarize } from '../lib/states.ts'
import type { ReportTask } from '../lib/types.ts'

// The bar under the title counts the tasks by state.
// decisions: the decisions of the page with their store keys and numbers. The notice under the title counts the ones
// the shared store does not hold an answer for yet, and links to the first of them.
const props = withDefaults(defineProps<{ title?: string; asOf?: string; tasks?: ReportTask[]; L?: Record<string, string>; decisions?: { key: string; number: number; question?: string; effort?: string }[]; kind?: string; noCounts?: boolean; noNotice?: boolean }>(), {
  decisions: () => [],
  title: '',
  asOf: '',
  tasks: () => [],
  L: () => ({}),
  kind: undefined,
  noCounts: false,
  noNotice: false
})

// The words above the title that name the kind of page; the status page's words when the page gives none.
const kindText = computed(() => props.kind ?? props.L.pageKind ?? '')

const store = getStore()
const version = ref(0)
const stop = store.subscribe(() => { version.value++ })
onBeforeUnmount(stop)

const waiting = computed(() => {
  void version.value
  const open = new Set(store.waitingKeys(props.decisions.map(d => d.key)))
  return props.decisions.filter(d => open.has(d.key)).sort((a, b) => a.number - b.number)
})

const summary = computed(() => summarize(props.tasks.map(t => mapTask(t, props.L))))
const summaryLabel = computed(() => summary.value.map(s => `${s.label} ${s.count}`).join(', '))
</script>
