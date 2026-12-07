<template>
  <div class="hidden overflow-x-auto rounded-xl border border-line bg-panel md:block">
    <table class="w-full border-collapse text-left text-sm">
      <thead class="bg-sunk text-xs text-muted">
        <tr><th class="w-10 px-4 py-2.5 font-medium">{{ L.colNumber }}</th><th class="px-4 py-2.5 font-medium">{{ L.colTask }}</th><th class="w-px whitespace-nowrap px-4 py-2.5 font-medium">{{ L.colState }}</th><th class="px-4 py-2.5 font-medium">{{ L.colNotes }}</th></tr>
      </thead>
      <tbody>
        <template v-for="(t, i) in tasks" :key="i">
          <tr :id="'task-' + i" class="read-row cursor-pointer scroll-mt-6 border-t border-line align-top" :class="[t.tone === 'cancel' ? 'text-muted' : '', open[i] ? 'is-open' : '']" @click="onClick($event, i)">
            <td class="px-4 py-3 font-mono text-muted">{{ i + 1 }}</td>
            <td class="px-4 py-3">
              <div class="flex flex-col items-start gap-1.5">
                <Category v-if="t.category" :name="t.category" />
                <div class="font-medium" :class="t.tone === 'cancel' ? 'line-through' : ''"><RichText :text="t.task" /></div>
                <button type="button" class="note-toggle" :class="hasNote(i) ? 'has-note' : ''" :aria-expanded="Boolean(open[i])" :aria-controls="'task-note-' + i" @mousedown.prevent @click.stop="toggle(i)"><Icon :node="hasNote(i) ? messageText : messagePlus" :size="13" /><span>{{ hasNote(i) ? L.taskNoteHas : L.taskNoteAdd }}</span></button>
              </div>
            </td>
            <td class="px-4 py-3"><StateChip :task="t" @jump="$emit('jump', $event)" /></td>
            <td class="min-w-0 px-4 py-3 text-muted"><RichText :text="t.notes" /></td>
          </tr>
          <tr v-if="open[i]" class="note-row">
            <td></td>
            <td colspan="3" class="px-4 pt-1 pb-4">
              <label :for="'task-note-' + i" class="mb-1.5 block text-xs font-medium text-muted">{{ fill(L.taskNoteLabel, { n: i + 1 }) }}</label>
              <textarea :id="'task-note-' + i" v-model="notes[i]" rows="2" class="w-full resize-y rounded-xl border border-line bg-page px-3 py-2 text-base md:text-sm focus-visible:outline-2 focus-visible:outline-accent" :placeholder="L.taskNotePlaceholder" @keydown.esc="close(i)" @blur="onBlur(i)"></textarea>
            </td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
  <ol class="flex flex-col gap-2 md:hidden">
    <li v-for="(t, i) in tasks" :key="i" :id="'task-card-' + i" class="read-card flex cursor-pointer scroll-mt-6 flex-col gap-2 rounded-xl border border-line bg-panel p-4" :class="open[i] ? 'is-open' : ''" @click="onClick($event, i)">
      <div class="flex items-start gap-3">
        <span class="font-mono text-sm text-muted">{{ i + 1 }}</span>
        <div class="flex min-w-0 flex-1 flex-col items-start gap-1.5">
          <Category v-if="t.category" :name="t.category" />
          <div class="font-medium" :class="t.tone === 'cancel' ? 'text-muted line-through' : ''"><RichText :text="t.task" /></div>
        </div>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2"><StateChip :task="t" @jump="$emit('jump', $event)" /><button type="button" class="note-toggle" :class="hasNote(i) ? 'has-note' : ''" :aria-expanded="Boolean(open[i])" :aria-controls="'task-note-card-' + i" @mousedown.prevent @click.stop="toggle(i)"><Icon :node="hasNote(i) ? messageText : messagePlus" :size="13" /><span>{{ hasNote(i) ? L.taskNoteHas : L.taskNoteAdd }}</span></button></div>
      <div v-if="t.notes" class="text-sm text-muted"><RichText :text="t.notes" /></div>
      <div v-if="open[i]" class="flex flex-col gap-1.5 border-t border-line pt-3">
        <label :for="'task-note-card-' + i" class="text-xs font-medium text-muted">{{ fill(L.taskNoteLabel, { n: i + 1 }) }}</label>
        <textarea :id="'task-note-card-' + i" v-model="notes[i]" rows="3" class="w-full resize-y rounded-xl border border-line bg-page px-3 py-2 text-base md:text-sm focus-visible:outline-2 focus-visible:outline-accent" :placeholder="L.taskNotePlaceholder" @keydown.esc="close(i)" @blur="onBlur(i)"></textarea>
      </div>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { reactive, nextTick } from 'vue'
import { fill } from './blocks.ts'
import RichText from './RichText.vue'
import StateChip from './StateChip.vue'
import Category from './Category.vue'
import Icon from './Icon.vue'
import messagePlus from 'lucide/dist/esm/icons/message-square-plus.mjs'
import messageText from 'lucide/dist/esm/icons/message-square-text.mjs'
import type { MappedTask } from './states.ts'
import type { TaskNotes } from './types.ts'

const props = withDefaults(defineProps<{ tasks?: MappedTask[]; L?: Record<string, string>; notes?: TaskNotes }>(), {
  tasks: () => [],
  L: () => ({}),
  notes: () => ({})
})
defineEmits<{ jump: [decision: number] }>()

const open = reactive<Record<number, boolean>>({})
const hasNote = (i: number): boolean => Boolean((props.notes[i] || '').trim())

// The table and the cards are both in the page; only the one on screen has a layout box.
const visibleNote = (i: number): HTMLTextAreaElement | null =>
  [document.getElementById('task-note-' + i), document.getElementById('task-note-card-' + i)]
    .find(el => el && (el as HTMLElement).offsetParent !== null) as HTMLTextAreaElement | null

async function toggle (i: number): Promise<void> {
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
  if ((event.target as Element).closest('a, button, textarea, input, label')) return
  if (closedAt && closedAt.i === i && Date.now() - closedAt.time < 500) return
  void toggle(i)
}
</script>
