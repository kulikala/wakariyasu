<template>
  <div class="overflow-x-auto rounded-xl border border-line bg-panel focus-visible:outline-2 focus-visible:outline-accent" tabindex="0" role="region" :aria-label="label || undefined" :class="layout === 'cards' ? 'hidden' : layout === 'table' ? 'block' : 'hidden md:block'">
    <table class="w-full border-collapse text-left text-sm">
      <thead class="bg-sunk text-xs text-muted">
        <tr><th v-if="shows('number')" class="w-px whitespace-nowrap px-4 py-2.5 font-medium">{{ L.colNumber }}</th><th class="px-4 py-2.5 font-medium">{{ L.colTask }}</th><th v-if="shows('state')" class="w-px whitespace-nowrap px-4 py-2.5 font-medium">{{ L.colState }}</th><th v-if="shows('notes')" class="px-4 py-2.5 font-medium">{{ L.colNotes }}</th></tr>
      </thead>
      <tbody>
        <template v-for="(t, i) in tasks" :key="rowKeys[i]">
          <tr :id="uid + '-task-' + i" class="wk-note-host read-row cursor-pointer scroll-mt-6 border-t border-line align-top" :class="[t.tone === 'cancel' ? 'text-muted' : '', comments.isOpen(keyOf(i)) ? 'is-open' : '']" @click="comments.clickItem($event, keyOf(i))">
            <td v-if="shows('number')" class="whitespace-nowrap px-4 py-3 font-mono text-muted">{{ i + 1 }}</td>
            <td class="px-4 py-3">
              <div class="flex flex-col items-start gap-1.5">
                <div class="font-medium" :class="t.tone === 'cancel' ? 'line-through' : ''"><RichText :text="t.task" /></div>
                <Tag v-if="t.tag" :name="t.tag" />
                <Category v-if="t.category" :name="t.category" />
                <CommentButton v-if="!shows('notes')" :comments="comments" :at="keyOf(i)" :controls="uid + '-task-note-' + i" :fallback="fallbackOf(i)" :item-label="t.task" :add-word="L.taskNoteAdd" :has-word="L.taskNoteHas" :L="L" />
              </div>
            </td>
            <td v-if="shows('state')" class="px-4 py-3"><StateChip :task="asMapped(t)" @jump="$emit('jump', $event)" /></td>
            <td v-if="shows('notes')" class="min-w-0 px-4 py-3">
              <div class="flex flex-col items-start gap-2">
                <div v-if="t.notes" class="w-full text-muted">
                  <Fold v-if="isFoldedText(t.notes)" :summary="t.notes.summary" :text="t.notes.text" />
                  <RichText v-else :text="t.notes" />
                </div>
                <CommentButton :comments="comments" :at="keyOf(i)" :controls="uid + '-task-note-' + i" :fallback="fallbackOf(i)" :item-label="t.task" :add-word="L.taskNoteAdd" :has-word="L.taskNoteHas" :L="L" />
              </div>
            </td>
          </tr>
          <tr v-if="comments.isOpen(keyOf(i)) || exchange.has(keyOf(i))" class="note-row">
            <td :colspan="columnCount" class="px-4 pt-1 pb-4">
              <CommentField :comments="comments" :at="keyOf(i)" :id="uid + '-task-note-' + i" :label="fill(L.taskNoteLabel, { n: i + 1 })" :placeholder="L.taskNotePlaceholder" :fallback="fallbackOf(i)" :L="L" @input="props.notes[i] = $event" />
            </td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
  <ol class="flex-col gap-2" :class="layout === 'cards' ? 'flex' : layout === 'table' ? 'hidden' : 'flex md:hidden'">
    <li v-for="(t, i) in tasks" :key="rowKeys[i]" :id="uid + '-task-card-' + i" class="wk-note-host read-card flex cursor-pointer hover:bg-[color-mix(in_oklab,var(--color-accent)_5%,var(--color-panel))] scroll-mt-6 flex-col gap-2 rounded-xl border border-line bg-panel p-4 transition-colors" :class="comments.isOpen(keyOf(i)) ? 'is-open' : ''" @click="comments.clickItem($event, keyOf(i))">
      <div class="flex items-start gap-3">
        <span v-if="shows('number')" class="shrink-0 whitespace-nowrap font-mono text-sm text-muted">{{ i + 1 }}</span>
        <div class="flex min-w-0 flex-1 flex-col items-start gap-1.5">
          <div class="font-medium" :class="t.tone === 'cancel' ? 'text-muted line-through' : ''"><RichText :text="t.task" /></div>
          <Tag v-if="t.tag" :name="t.tag" />
          <Category v-if="t.category" :name="t.category" />
        </div>
      </div>
      <div v-if="t.notes && shows('notes')" class="text-sm text-muted">
        <Fold v-if="isFoldedText(t.notes)" :summary="t.notes.summary" :text="t.notes.text" />
        <RichText v-else :text="t.notes" />
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2"><StateChip v-if="shows('state')" :task="asMapped(t)" @jump="$emit('jump', $event)" /><CommentButton :comments="comments" :at="keyOf(i)" :controls="uid + '-task-note-card-' + i" :fallback="fallbackOf(i)" :item-label="t.task" :add-word="L.taskNoteAdd" :has-word="L.taskNoteHas" :L="L" /></div>
      <div v-if="comments.isOpen(keyOf(i)) || exchange.has(keyOf(i))" class="border-t border-line pt-3">
        <CommentField :comments="comments" :at="keyOf(i)" :id="uid + '-task-note-card-' + i" :label="fill(L.taskNoteLabel, { n: i + 1 })" :placeholder="L.taskNotePlaceholder" :fallback="fallbackOf(i)" :rows="3" :L="L" @input="props.notes[i] = $event" />
      </div>
    </li>
  </ol>
</template>

<script lang="ts">
import type { FoldText, ReportTask } from '../lib/types.ts'

// A task as the page gives it: the old `category` and the new `tag`, and a note that may be folded.
export type TaskLike = Omit<ReportTask, 'notes'> & { id?: string; tag?: string; notes?: FoldText }
</script>

<script setup lang="ts">
import { computed, useId } from 'vue'
import { fill } from '../lib/blocks.ts'
import { itemKeys } from '../lib/keys.ts'
import { pickList } from '../lib/options.ts'
import RichText from '../ui/RichText.vue'
import StateChip from '../ui/StateChip.vue'
import Category from '../ui/Category.vue'
import Tag from '../ui/Tag.vue'
import Fold from '../ui/Fold.vue'
import { isFoldedText } from '../lib/parts.ts'
import { useExchanges } from '../answers/useExchanges.ts'
import CommentButton from '../answers/CommentButton.vue'
import CommentField from '../answers/CommentField.vue'
import { useComments } from '../answers/useComments.ts'
import type { MappedTask } from '../lib/states.ts'
import type { TaskNotes } from '../lib/types.ts'
import { taskKey } from '../answers/store.ts'

type TaskRow = Omit<MappedTask, 'notes'> & { id?: string; tag?: string; notes?: FoldText }
// The state chip only reads the state; the row's notes are drawn here.
const asMapped = (t: TaskRow): MappedTask => t as unknown as MappedTask

const props = withDefaults(defineProps<{
  tasks?: TaskRow[]
  L?: Record<string, string>
  notes?: TaskNotes
  // The effort the tasks belong to, or null for a page section. It makes the store keys of two efforts differ.
  scope?: string | null
  // The messages attribute of a part placed on its own; the store decides whether the message fields show (I-28).
  messages?: boolean
  // The columns shown, as a comma-separated list of number, task, state and notes; the task column always shows.
  columns?: string
  // auto: a table on wide screens and cards on narrow ones. table or cards: the same form at every width.
  layout?: 'auto' | 'table' | 'cards'
  // The name of the table's scroll region, which keyboard users reach with Tab; the section's heading.
  label?: string
}>(), {
  tasks: () => [],
  L: () => ({}),
  notes: () => ({}),
  scope: null,
  messages: undefined,
  columns: '',
  layout: 'auto',
  label: ''
})

const COLUMNS = ['number', 'task', 'state', 'notes'] as const
const shown = computed(() => new Set<string>([...pickList(props.columns, COLUMNS), 'task']))
const shows = (column: string): boolean => shown.value.has(column)
const columnCount = computed(() => shown.value.size)
defineEmits<{ jump: [decision: number] }>()

// A message is kept in the shared store under the task's key, which the answer text reads. The notes prop is the v2 page's
// own object, and is kept in step; it is read only where the store has nothing for the task.
const comments = useComments({ messages: () => props.messages })
const exchange = useExchanges()
// Several efforts put a task section on one page, so the ids carry this part's own prefix.
const uid = useId()
const rowKeys = computed(() => itemKeys(props.tasks, t => t.id ?? t.task))
const keyOf = (i: number): string => taskKey(props.scope, props.tasks[i].id ?? props.tasks[i].task)
const fallbackOf = (i: number): string => props.notes[i] || ''
</script>
