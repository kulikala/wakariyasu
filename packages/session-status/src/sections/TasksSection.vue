<template>
  <section v-if="tasks.length" class="flex flex-col gap-3" :aria-labelledby="hideHeading ? undefined : headingId" :aria-label="hideHeading ? label : undefined">
    <SectionHeading :id="headingId" :icon="listChecks" :label="label" :hidden="hideHeading" />
    <TaskTable :tasks="mapped" :L="L" :notes="notes" :scope="scope" :messages="messages" :columns="columns" :layout="layout" :label="label" @jump="n => emit('jump', n)" />
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ReportTask } from '../lib/types.ts'
import { mapTask } from '../lib/states.ts'
import TaskTable from './TaskTable.vue'
import SectionHeading from '../ui/SectionHeading.vue'
import listChecks from 'lucide/dist/esm/icons/list-checks.mjs'
import type { TaskNotes } from '../lib/types.ts'
import type { TaskLike } from './TaskTable.vue'

// The user's notes are written into notes, a reactive object keyed by row index. A task waiting for a decision
// emits jump with the decision's number when its state is clicked.
const props = withDefaults(defineProps<{ tasks?: TaskLike[]; L?: Record<string, string>; notes?: TaskNotes; scope?: string | null; messages?: boolean; hideHeading?: boolean; id?: string; heading?: string; columns?: string; layout?: 'auto' | 'table' | 'cards' }>(), {
  tasks: () => [],
  L: () => ({}),
  notes: () => ({}),
  scope: null,
  messages: undefined,
  hideHeading: false,
  id: '',
  heading: '',
  columns: '',
  layout: 'auto'
})
const emit = defineEmits<{ jump: [decision: number] }>()

const headingId = computed(() => props.id || 'h-tasks')
const label = computed(() => props.heading || props.L.tasks || '')
const mapped = computed(() => props.tasks.map(t => mapTask(t as ReportTask, props.L)))
</script>
