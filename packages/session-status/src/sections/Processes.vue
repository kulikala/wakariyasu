<template>
  <div class="flex flex-col gap-4">
    <div v-for="(f, fi) in flows" :key="f.key" class="flex flex-col gap-3 rounded-2xl border border-line bg-panel p-4 md:p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex min-w-0 flex-wrap items-center gap-1.5"><Category v-if="f.category" :name="f.category" /><Tag v-if="f.tag" :name="f.tag" /></div>
        <span class="font-mono text-xs text-muted">{{ fill(L.processProgress, { done: f.done, total: f.steps.length }) }}</span>
      </div>

      <!-- The steps scroll sideways, except while a step is open, so that its panel stays under it. -->
      <div data-steps :class="openIn(fi) ? 'overflow-x-hidden' : 'overflow-x-auto pb-1.5'">
        <ol class="flex w-max">
          <li v-for="(s, si) in f.steps" :key="f.stepKeys[si]" class="chev-item flex">
            <button :ref="el => setStep(key(fi, si), el)" :id="uid + '-step-' + fi + '-' + si" type="button" class="chev hover:brightness-95" :class="[TONES[s.tone].chip, lit(fi, si) ? 'is-lit' : '']" :aria-expanded="isOpen(fi, si)" :aria-controls="isOpen(fi, si) ? uid + '-step-panel-' + fi : undefined" :aria-label="fill(L.processStepOpen, { n: si + 1, step: s.task, state: s.stateLabel })" @mousedown.prevent @click="toggle(fi, si)" @mouseenter="hover = key(fi, si)" @mouseleave="hover = null">
              <span class="flex items-center gap-1.5 text-xs font-medium"><span>{{ s.emoji }}</span><span>{{ s.stateLabel }}</span><span class="-mr-1.5 ml-auto flex gap-1 text-accent"><Icon v-if="s.detail" :node="notebookText" :size="13" /><Icon v-if="hasNote(fi, si)" :node="messageText" :size="13" /></span></span>
              <span class="text-[15px] font-bold text-ink">{{ si + 1 }}. {{ s.task }}</span>
              <span v-if="s.noteLine" class="text-xs text-muted">{{ s.noteLine }}</span>
            </button>
          </li>
        </ol>
      </div>

      <!-- The open step's panel: its description, then the note to the agent. -->
      <div v-if="openIn(fi)" ref="panelEl" class="relative pt-2.5" @keydown.esc="close">
        <span class="step-notch" :style="{ left: place.notch + 'px' }" aria-hidden="true"></span>
        <section :id="uid + '-step-panel-' + fi" class="step-panel" :aria-label="fill(L.processStepPanel, { n: openStep + 1, step: f.steps[openStep].task })">
          <div class="flex items-start justify-between gap-3">
            <h3 class="flex flex-wrap items-baseline gap-x-2 text-[15px] font-bold text-ink"><span>{{ openStep + 1 }}. {{ f.steps[openStep].task }}</span><span class="text-xs font-medium text-muted">{{ f.steps[openStep].emoji }} {{ f.steps[openStep].stateLabel }}</span></h3>
            <button type="button" class="step-close" :aria-label="L.processStepClose" @click="close"><Icon :node="xIcon" :size="16" /></button>
          </div>
          <RichText v-if="f.steps[openStep].detail" :text="f.steps[openStep].detail" class="step-detail" />
          <RichText v-if="f.steps[openStep].noteText && f.steps[openStep].noteFolded" :text="f.steps[openStep].noteText" class="step-detail" />
          <textarea v-if="canWrite" :ref="el => setNote(fi, el)" :id="uid + '-step-note-' + fi" :value="noteAt(open!)" @input="setNoteAt(open!, $event)" rows="2" class="step-note" :aria-label="fill(L.processNoteLabel, { n: openStep + 1, step: f.steps[openStep].task })" :placeholder="L.processNotePlaceholder"></textarea>
        </section>
      </div>

      <ul v-if="canWrite && f.noted.length" class="flex flex-col gap-0.5">
        <li v-for="si in f.noted" :key="f.stepKeys[si]" @mouseenter="hover = key(fi, si)" @mouseleave="hover = null">
          <button type="button" class="step-noted" :class="lit(fi, si) ? 'is-lit' : ''" :aria-label="fill(L.processNoteEdit, { n: si + 1, step: f.steps[si].task })" @mousedown.prevent @click="toggle(fi, si)">
            <span class="shrink-0 rounded-md px-2 py-px text-xs font-medium whitespace-nowrap" :class="TONES[f.steps[si].tone].chip">{{ si + 1 }}. {{ f.steps[si].task }}</span>
            <span class="min-w-0 whitespace-pre-wrap">{{ noteOf(fi, si) }}</span>
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<script lang="ts">
import type { FoldText, Process, ProcessStep } from '../lib/types.ts'

// A process as the page gives it: the old `category` and the new `tag`, and notes that may be folded.
export type ProcessLike = Omit<Process, 'steps'> & { tag?: string; steps: (Omit<ProcessStep, 'notes'> & { id?: string; notes?: FoldText })[] }
</script>

<script setup lang="ts">
import { computed, useId, nextTick, onBeforeUnmount, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { fill } from '../lib/blocks.ts'
import { followItem, itemKeys } from '../lib/keys.ts'
import { TONES, mapTask } from '../lib/states.ts'
import Category from '../ui/Category.vue'
import Tag from '../ui/Tag.vue'
import { isFoldedText } from '../lib/parts.ts'
import Icon from '../ui/Icon.vue'
import RichText from '../ui/RichText.vue'
import messageText from 'lucide/dist/esm/icons/message-square-text.mjs'
import notebookText from 'lucide/dist/esm/icons/notebook-text.mjs'
import xIcon from 'lucide/dist/esm/icons/x.mjs'
import type { ProcessNotes } from '../lib/types.ts'
import { processKey } from '../answers/store.ts'
import { useComments } from '../answers/useComments.ts'

const props = withDefaults(defineProps<{
  processes?: ProcessLike[]
  L?: Record<string, string>
  notes?: ProcessNotes
  // The effort the processes belong to, or null for a page section. It makes the store keys of two efforts differ.
  scope?: string | null
  // The messages attribute of a part placed on its own; the store decides whether the message fields show (I-28).
  messages?: boolean
}>(), {
  processes: () => [],
  L: () => ({}),
  notes: () => ({}),
  scope: null,
  messages: undefined
})

const key = (fi: number, si: number): string => fi + '-' + si

// A note is kept in the shared store under the step's key, which the answer text reads. The notes prop is the v2 page's
// own object (keyed by "<process>-<step>"), kept in step and read only where the store has nothing for the step.
const comments = useComments({ messages: () => props.messages })
const canWrite = comments.canWrite
function storeKeyAt (k: string): string {
  const [fi, si] = k.split('-').map(Number)
  const step = props.processes[fi].steps[si]
  return processKey(props.scope, step.id ?? step.step)
}
const noteAt = (k: string): string => comments.text(storeKeyAt(k), props.notes[k] || '')
function setNoteAt (k: string, event: Event): void {
  const text = (event.target as HTMLTextAreaElement).value
  props.notes[k] = text
  comments.set(storeKeyAt(k), text)
}
const noteOf = (fi: number, si: number): string => noteAt(key(fi, si))
const hasNote = (fi: number, si: number): boolean => noteOf(fi, si).trim() !== ''

// One step is open on the page at a time.
const open = ref<string | null>(null)
const hover = ref<string | null>(null)
const isOpen = (fi: number, si: number): boolean => open.value === key(fi, si)
const openIn = (fi: number): boolean => Boolean(open.value && open.value.startsWith(fi + '-'))
const openStep = computed(() => open.value ? Number(open.value.split('-')[1]) : 0)
const lit = (fi: number, si: number): boolean => isOpen(fi, si) || hover.value === key(fi, si)

// A report that arrives can add, remove or move steps. The open step stays open under its new numbers, and closes when it
// is gone. This runs before the page is drawn again, so that no number points past the end.
const processName = (p: ProcessLike): string => p.tag ?? p.category ?? ''
const stepName = (s: ProcessLike['steps'][number]): string => s.id ?? s.step
function followStep (k: string | null, before: ProcessLike[], after: ProcessLike[]): string | null {
  if (!k) return null
  const [fi, si] = k.split('-').map(Number)
  const nextProcess = followItem(before, fi, after, processName)
  if (nextProcess < 0) return null
  const nextStep = followItem(before[fi].steps, si, after[nextProcess].steps, stepName)
  return nextStep < 0 ? null : key(nextProcess, nextStep)
}
watch(() => props.processes, (after, before) => {
  open.value = followStep(open.value, before, after)
  hover.value = followStep(hover.value, before, after)
  void nextTick(measure)
})

// A written note is listed under its process with the step's name; the open step's note is in its panel instead.
const flows = computed(() => props.processes.map((p, fi) => {
  const stepKeys = itemKeys(p.steps, stepName)
  const steps = p.steps.map(s => {
    // A folded note shows its summary on the step and its text in the open step's panel.
    const note = s.notes
    const folded = isFoldedText(note)
    const noteLine = isFoldedText(note) ? note.summary : note || ''
    const noteText = isFoldedText(note) ? note.text : ''
    return { ...mapTask({ task: s.step, state: s.state }, props.L), detail: s.detail, noteLine, noteText, noteFolded: folded }
  })
  return {
    key: itemKeys(props.processes, processName)[fi],
    stepKeys,
    category: p.category,
    tag: p.tag,
    steps,
    done: steps.filter(s => s.key === 'done').length,
    noted: steps.map((_, si) => si).filter(si => hasNote(fi, si) && !isOpen(fi, si))
  }
}))

// The elements this part draws are kept by ref, not looked up by id, because several efforts put a process section on one
// page; the ids carry the part's own prefix so that no two parts share one.
const uid = useId()
const stepEls = new Map<string, HTMLElement>()
const noteEls = new Map<number, HTMLElement>()
function setStep (k: string, el: unknown): void { if (el) stepEls.set(k, el as HTMLElement); else stepEls.delete(k) }
function setNote (fi: number, el: unknown): void { if (el) noteEls.set(fi, el as HTMLElement); else noteEls.delete(fi) }

// The panel spans the process under the row of steps, and its notch points at the middle of the open step.
const panelEl = ref<HTMLElement[] | HTMLElement | null>(null)
const place = reactive({ notch: 0 })
function measure (): void {
  if (!open.value) return
  const step = stepEls.get(open.value) ?? null
  const panel = Array.isArray(panelEl.value) ? panelEl.value[0] : panelEl.value
  if (!step || !panel) return
  // Bring the step into view inside its row first, also after the window narrows.
  const row = step.closest('[data-steps]') as HTMLElement | null
  if (row) {
    const r = row.getBoundingClientRect()
    const s0 = step.getBoundingClientRect()
    if (s0.right > r.right) row.scrollLeft += s0.right - r.right
    if (s0.left < r.left) row.scrollLeft -= r.left - s0.left
  }
  const s = step.getBoundingClientRect()
  const b = panel.getBoundingClientRect()
  place.notch = Math.min(Math.max(s.left + s.width / 2 - b.left, 24), b.width - 24)
}

// Opening a step puts the cursor in its note, whether or not the step has a description, as every other item does.
async function toggle (fi: number, si: number): Promise<void> {
  const k = key(fi, si)
  if (open.value === k) { close(); return }
  open.value = k
  await nextTick()
  measure()
  noteEls.get(fi)?.focus()
}

// The panel stays open while the reader selects text or follows a link in it; the step, the close button and Esc close it.
// Focus returns to the step without its focus ring, which would otherwise stay on the step as if it were still selected;
// the ring comes back once focus leaves the step.
function close (): void {
  const k = open.value
  open.value = null
  const step = k ? stepEls.get(k) ?? null : null
  if (!step) return
  step.dataset.quiet = ''
  step.addEventListener('blur', () => { delete step.dataset.quiet }, { once: true })
  step.focus()
}

onMounted(() => window.addEventListener('resize', measure))
onBeforeUnmount(() => window.removeEventListener('resize', measure))
</script>
