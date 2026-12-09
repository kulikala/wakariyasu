<template>
  <header class="flex flex-col gap-5">
    <p class="font-mono text-xs uppercase tracking-[0.14em] text-muted">
      <span>{{ L.pageKind }}</span><template v-if="asOf"><span aria-hidden="true"> · </span><span>{{ fill(L.asOf, { asOf }) }}</span></template>
    </p>
    <h1 class="text-3xl font-bold leading-tight tracking-tight [text-wrap:balance] md:text-4xl">{{ title }}</h1>
    <div v-if="summary.length" class="flex flex-col gap-3">
      <div class="flex h-2.5 w-full overflow-hidden rounded-full bg-sunk" role="img" :aria-label="summaryLabel">
        <div v-for="s in summary" :key="s.key" class="h-full" :class="TONES[s.tone].bar" :style="{ flexGrow: s.count }"></div>
      </div>
      <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <li v-for="s in summary" :key="s.key" class="flex items-center gap-1.5"><span>{{ s.emoji }}</span><span>{{ s.label }}</span><span class="font-mono font-medium text-ink">{{ s.count }}</span></li>
      </ul>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { fill } from './blocks.ts'
import { TONES, mapTask, summarize } from './states.ts'
import type { ReportTask } from './types.ts'

// The bar under the title counts the tasks by state.
const props = withDefaults(defineProps<{ title?: string; asOf?: string; tasks?: ReportTask[]; L?: Record<string, string> }>(), {
  title: '',
  asOf: '',
  tasks: () => [],
  L: () => ({})
})

const summary = computed(() => summarize(props.tasks.map(t => mapTask(t, props.L))))
const summaryLabel = computed(() => summary.value.map(s => `${s.label} ${s.count}`).join(', '))
</script>
