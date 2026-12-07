<template>
  <div class="flex flex-col gap-4">
    <div v-for="(f, fi) in flows" :key="fi" class="flex flex-col gap-3 rounded-2xl border border-line bg-panel p-4 md:p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <Category v-if="f.category" :name="f.category" /><span v-else></span>
        <span class="font-mono text-xs text-muted">{{ fill(L.processProgress, { done: f.done, total: f.steps.length }) }}</span>
      </div>

      <!-- The steps scroll sideways, except while a note is open, so that the open note stays under its step. -->
      <div data-steps :class="openIn(fi) ? 'overflow-x-hidden' : 'overflow-x-auto pb-1.5'">
        <ol class="flex w-max">
          <li v-for="(s, si) in f.steps" :key="si" class="chev-item flex">
            <button :id="'step-' + fi + '-' + si" type="button" class="chev" :class="[TONES[s.tone].chip, lit(fi, si) ? 'is-lit' : '']" :aria-expanded="isOpen(fi, si)" :aria-controls="isOpen(fi, si) ? 'step-note-' + fi : undefined" :aria-label="fill(L.processNoteAdd, { n: si + 1, step: s.task, state: s.stateLabel })" @mousedown.prevent @click="toggle(fi, si)" @mouseenter="hover = key(fi, si)" @mouseleave="hover = null">
              <span class="flex items-center gap-1.5 text-xs font-medium"><span>{{ s.emoji }}</span><span>{{ s.stateLabel }}</span><span v-if="hasNote(fi, si)" class="-mr-1.5 ml-auto flex text-accent"><Icon :node="messageText" :size="13" /></span></span>
              <span class="text-[15px] font-bold text-ink">{{ si + 1 }}. {{ s.task }}</span>
              <span v-if="s.notes" class="text-xs text-muted">{{ s.notes }}</span>
            </button>
          </li>
        </ol>
      </div>

      <div v-if="openIn(fi)" ref="composeEl" class="relative pt-2.5">
        <span class="step-notch" :style="{ left: place.notch + 'px' }" aria-hidden="true"></span>
        <textarea :id="'step-note-' + fi" v-model="notes[open!]" rows="2" class="step-note" :style="{ marginLeft: place.left + 'px', width: place.width + 'px' }" :aria-label="fill(L.processNoteLabel, { n: openStep + 1, step: f.steps[openStep].task })" :placeholder="L.processNotePlaceholder" @keydown.esc="close" @blur="onBlur"></textarea>
      </div>

      <ul v-if="f.noted.length" class="flex flex-col gap-0.5">
        <li v-for="si in f.noted" :key="si" @mouseenter="hover = key(fi, si)" @mouseleave="hover = null">
          <button type="button" class="step-noted" :class="lit(fi, si) ? 'is-lit' : ''" :aria-label="fill(L.processNoteEdit, { n: si + 1, step: f.steps[si].task })" @mousedown.prevent @click="toggle(fi, si)">
            <span class="shrink-0 rounded-md px-2 py-px text-xs font-medium whitespace-nowrap" :class="TONES[f.steps[si].tone].chip">{{ si + 1 }}. {{ f.steps[si].task }}</span>
            <span class="min-w-0 whitespace-pre-wrap">{{ notes[key(fi, si)] }}</span>
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { fill } from './blocks.ts'
import { TONES, mapTask } from './states.ts'
import Category from './Category.vue'
import Icon from './Icon.vue'
import messageText from 'lucide/dist/esm/icons/message-square-text.mjs'
import type { Process, ProcessNotes } from './types.ts'

const props = withDefaults(defineProps<{ processes?: Process[]; L?: Record<string, string>; notes?: ProcessNotes }>(), {
  processes: () => [],
  L: () => ({}),
  notes: () => ({})
})

const key = (fi: number, si: number): string => fi + '-' + si
const hasNote = (fi: number, si: number): boolean => Boolean((props.notes[key(fi, si)] || '').trim())

// One note is open on the page at a time.
const open = ref<string | null>(null)
const hover = ref<string | null>(null)
const isOpen = (fi: number, si: number): boolean => open.value === key(fi, si)
const openIn = (fi: number): boolean => Boolean(open.value && open.value.startsWith(fi + '-'))
const openStep = computed(() => open.value ? Number(open.value.split('-')[1]) : 0)
const lit = (fi: number, si: number): boolean => isOpen(fi, si) || hover.value === key(fi, si)

// A written note is listed under its process with the step's name; the open note is in the box instead.
const flows = computed(() => props.processes.map((p, fi) => {
  const steps = p.steps.map(s => mapTask({ task: s.step, state: s.state, notes: s.notes }, props.L))
  return {
    category: p.category,
    steps,
    done: steps.filter(s => s.key === 'done').length,
    noted: steps.map((_, si) => si).filter(si => hasNote(fi, si) && !isOpen(fi, si))
  }
}))

// The box opens under its step: the notch points at the middle of the step, and the box moves as far as it fits.
const composeEl = ref<HTMLElement[] | HTMLElement | null>(null)
const place = reactive({ left: 0, width: 0, notch: 0 })
const BOX_MAX = 640
const BOX_LEAD = 96
function measure (): void {
  if (!open.value) return
  const step = document.getElementById('step-' + open.value)
  const box = Array.isArray(composeEl.value) ? composeEl.value[0] : composeEl.value
  if (!step || !box) return
  // Bring the step into view inside its row first, also after the window narrows.
  const row = step.closest('[data-steps]') as HTMLElement | null
  if (row) {
    const r = row.getBoundingClientRect()
    const s0 = step.getBoundingClientRect()
    if (s0.right > r.right) row.scrollLeft += s0.right - r.right
    if (s0.left < r.left) row.scrollLeft -= r.left - s0.left
  }
  const s = step.getBoundingClientRect()
  const b = box.getBoundingClientRect()
  const middle = s.left + s.width / 2 - b.left
  const width = Math.min(BOX_MAX, b.width)
  const left = Math.min(Math.max(0, middle - BOX_LEAD), b.width - width)
  place.width = width
  place.left = left
  place.notch = Math.min(Math.max(middle, left + 16), left + width - 16)
}

async function toggle (fi: number, si: number): Promise<void> {
  const k = key(fi, si)
  if (open.value === k) { close(); return }
  open.value = k
  await nextTick()
  measure()
  document.getElementById('step-note-' + fi)?.focus()
}

// Esc closes the note and returns to its step; an empty note closes when focus leaves it.
function close (): void {
  const k = open.value
  open.value = null
  if (k) document.getElementById('step-' + k)?.focus()
}
function onBlur (): void {
  if (open.value && !(props.notes[open.value] || '').trim()) open.value = null
}

onMounted(() => window.addEventListener('resize', measure))
onBeforeUnmount(() => window.removeEventListener('resize', measure))
</script>
