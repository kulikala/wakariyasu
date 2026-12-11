<template>
  <div class="overflow-x-auto rounded-xl border border-line bg-panel focus-visible:outline-2 focus-visible:outline-accent" tabindex="0" role="region" :aria-label="label || undefined" :class="layout === 'cards' ? 'hidden' : layout === 'table' ? 'block' : 'hidden md:block'">
    <table class="w-full border-collapse text-left text-sm">
      <thead class="bg-sunk text-xs text-muted">
        <tr><th v-if="shows('number')" class="w-px whitespace-nowrap px-4 py-2.5 font-medium">{{ L.colNumber }}</th><th class="px-4 py-2.5 font-medium">{{ L.colTask }}</th><th v-if="shows('state')" class="w-px whitespace-nowrap px-4 py-2.5 font-medium">{{ L.colState }}</th><th v-if="shows('notes')" class="px-4 py-2.5 font-medium">{{ L.colNotes }}</th></tr>
      </thead>
      <tbody>
        <template v-for="(t, i) in tasks" :key="i">
          <tr :id="uid + '-task-' + i" class="read-row cursor-pointer scroll-mt-6 border-t border-line align-top" :class="[t.tone === 'cancel' ? 'text-muted' : '', open[i] ? 'is-open' : '']" @click="onClick($event, i)">
            <td v-if="shows('number')" class="whitespace-nowrap px-4 py-3 font-mono text-muted">{{ i + 1 }}</td>
            <td class="px-4 py-3">
              <div class="flex flex-col items-start gap-1.5">
                <div class="font-medium" :class="t.tone === 'cancel' ? 'line-through' : ''"><RichText :text="t.task" /></div>
                <Tag v-if="t.tag" :name="t.tag" />
                <Category v-if="t.category" :name="t.category" />
                <button v-if="canWrite && !shows('notes')" type="button" class="note-toggle" :class="hasNote(i) ? 'has-note' : ''" :aria-expanded="Boolean(open[i])" :aria-controls="uid + '-task-note-' + i" @mousedown.prevent @click.stop="toggle(i)"><Icon :node="hasNote(i) ? messageText : messagePlus" :size="13" /><span>{{ hasNote(i) ? L.taskNoteHas : L.taskNoteAdd }}</span></button>
              </div>
            </td>
            <td v-if="shows('state')" class="px-4 py-3"><StateChip :task="asMapped(t)" @jump="$emit('jump', $event)" /></td>
            <td v-if="shows('notes')" class="min-w-0 px-4 py-3">
              <div class="flex flex-col items-start gap-2">
                <div v-if="t.notes" class="w-full text-muted">
                  <Fold v-if="isFoldedText(t.notes)" :summary="t.notes.summary" :text="t.notes.text" />
                  <RichText v-else :text="t.notes" />
                </div>
                <button v-if="canWrite" type="button" class="note-toggle" :class="hasNote(i) ? 'has-note' : ''" :aria-expanded="Boolean(open[i])" :aria-controls="uid + '-task-note-' + i" @mousedown.prevent @click.stop="toggle(i)"><Icon :node="hasNote(i) ? messageText : messagePlus" :size="13" /><span>{{ hasNote(i) ? L.taskNoteHas : L.taskNoteAdd }}</span></button>
              </div>
            </td>
          </tr>
          <tr v-if="canWrite && open[i]" class="note-row">
            <td :colspan="columnCount" class="px-4 pt-1 pb-4">
              <label :for="uid + '-task-note-' + i" class="mb-1.5 block text-xs font-medium text-muted">{{ fill(L.taskNoteLabel, { n: i + 1 }) }}</label>
              <textarea :ref="el => keepNote('table', i, el)" :id="uid + '-task-note-' + i" :value="noteOf(i)" @input="setNote(i, $event)" rows="2" class="w-full resize-y rounded-xl border border-line bg-page px-3 py-2 text-base md:text-sm focus-visible:outline-2 focus-visible:outline-accent" :placeholder="L.taskNotePlaceholder" @keydown.esc="close(i)" @blur="onBlur(i)"></textarea>
            </td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
  <ol class="flex-col gap-2" :class="layout === 'cards' ? 'flex' : layout === 'table' ? 'hidden' : 'flex md:hidden'">
    <li v-for="(t, i) in tasks" :key="i" :id="uid + '-task-card-' + i" class="read-card flex cursor-pointer hover:bg-[color-mix(in_oklab,var(--color-accent)_5%,var(--color-panel))] scroll-mt-6 flex-col gap-2 rounded-xl border border-line bg-panel p-4 transition-colors" :class="open[i] ? 'is-open' : ''" @click="onClick($event, i)">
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
      <div class="flex flex-wrap items-center justify-between gap-2"><StateChip v-if="shows('state')" :task="asMapped(t)" @jump="$emit('jump', $event)" /><button v-if="canWrite" type="button" class="note-toggle" :class="hasNote(i) ? 'has-note' : ''" :aria-expanded="Boolean(open[i])" :aria-controls="uid + '-task-note-card-' + i" @mousedown.prevent @click.stop="toggle(i)"><Icon :node="hasNote(i) ? messageText : messagePlus" :size="13" /><span>{{ hasNote(i) ? L.taskNoteHas : L.taskNoteAdd }}</span></button></div>
      <div v-if="canWrite && open[i]" class="flex flex-col gap-1.5 border-t border-line pt-3">
        <label :for="uid + '-task-note-card-' + i" class="text-xs font-medium text-muted">{{ fill(L.taskNoteLabel, { n: i + 1 }) }}</label>
        <textarea :ref="el => keepNote('card', i, el)" :id="uid + '-task-note-card-' + i" :value="noteOf(i)" @input="setNote(i, $event)" rows="3" class="w-full resize-y rounded-xl border border-line bg-page px-3 py-2 text-base md:text-sm focus-visible:outline-2 focus-visible:outline-accent" :placeholder="L.taskNotePlaceholder" @keydown.esc="close(i)" @blur="onBlur(i)"></textarea>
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
import { computed, useId, reactive, nextTick, onUnmounted, ref } from 'vue'
import { fill } from '../lib/blocks.ts'
import { pickList } from '../lib/options.ts'
import RichText from '../ui/RichText.vue'
import StateChip from '../ui/StateChip.vue'
import Category from '../ui/Category.vue'
import Tag from '../ui/Tag.vue'
import Fold from '../ui/Fold.vue'
import { isFoldedText } from '../lib/parts.ts'
import Icon from '../ui/Icon.vue'
import messagePlus from 'lucide/dist/esm/icons/message-square-plus.mjs'
import messageText from 'lucide/dist/esm/icons/message-square-text.mjs'
import type { MappedTask } from '../lib/states.ts'
import type { TaskNotes } from '../lib/types.ts'
import { getStore, taskKey } from '../answers/store.ts'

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

const open = reactive<Record<number, boolean>>({})

// A note is kept in the shared store under the task's key, which the answer text reads. The notes prop is the v2 page's
// own object, and is kept in step; it is read only where the store has nothing for the task.
const store = getStore()
// Several efforts put a task section on one page, so the ids carry this part's own prefix and the fields are found by ref.
const uid = useId()
const noteEls = new Map<string, HTMLTextAreaElement>()
function keepNote (kind: string, i: number, el: unknown): void {
  if (el) noteEls.set(kind + ':' + i, el as HTMLTextAreaElement)
  else noteEls.delete(kind + ':' + i)
}
const canWrite = computed(() => store.showInput(props.messages))
const version = ref(0)
onUnmounted(store.subscribe(() => { version.value++ }))
const keyOf = (i: number): string => taskKey(props.scope, props.tasks[i].id ?? props.tasks[i].task)
function noteOf (i: number): string {
  void version.value
  const stored = store.get(keyOf(i))
  return typeof stored === 'string' ? stored : props.notes[i] || ''
}
function setNote (i: number, event: Event): void {
  const text = (event.target as HTMLTextAreaElement).value
  props.notes[i] = text
  store.set(keyOf(i), text)
}
const hasNote = (i: number): boolean => noteOf(i).trim() !== ''

// The table and the cards are both in the page; only the one on screen has a layout box.
const visibleNote = (i: number): HTMLTextAreaElement | null =>
  [noteEls.get('table:' + i), noteEls.get('card:' + i)].find(el => el && el.offsetParent !== null) ?? null

async function toggle (i: number): Promise<void> {
  if (!canWrite.value) return
  open[i] = !open[i]
  if (open[i]) { await nextTick(); visibleNote(i)?.focus() }
}
function close (i: number): void { open[i] = false }

// An empty note closes when focus leaves it. The click that moved focus away must not open it again at once.
let closedAt: { i: number; time: number } | null = null
function onBlur (i: number): void {
  if (hasNote(i)) return
  open[i] = false
  closedAt = { i, time: Date.now() }
}

// A click that ends a text selection, or lands on a link, a button or a field, does not open the note.
function onClick (event: MouseEvent, i: number): void {
  if ((window.getSelection()?.toString() || '').length) return
  if ((event.target as Element).closest('a, button, textarea, input, label, details')) return
  if (closedAt && closedAt.i === i && Date.now() - closedAt.time < 500) return
  void toggle(i)
}
</script>
