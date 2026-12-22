<template>
  <article v-for="d in decisions" :key="decisionId(d)" :id="'decision-' + d.number" class="flex scroll-mt-6 flex-col gap-4" :class="layout === 'plain' ? 'border-t border-line pt-6 first:border-t-0 first:pt-0' : ['read-card rounded-2xl border-2 p-5 transition-colors md:px-7 md:py-6', cardClass(d)]">
    <div class="flex items-center gap-4">
      <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-decision-soft font-mono text-base font-medium text-decision">{{ d.number }}</span>
      <div class="flex min-w-0 flex-col items-start gap-1.5"><Category v-if="d.category" :name="d.category" /><h3 class="text-lg font-bold leading-snug [text-wrap:balance]">{{ d.question }}</h3><p v-if="d.asked" class="wk-decision-asked m-0 font-mono text-xs text-muted">{{ fill(L.decisionAsked || '{asked}', { asked: shortDateTime(d.asked) }) }}</p></div>
    </div>

    <div v-if="d.context" class="max-w-[65ch] text-muted">
      <Fold v-if="isFoldedText(d.context)" :summary="d.context.summary"><RichText :text="d.context.text" /></Fold>
      <RichText v-else :text="contextText(d.context)" />
    </div>

    <div v-if="hasOptions(d)" class="flex flex-col gap-4">
      <component :is="showAnswer ? 'fieldset' : 'div'" v-for="(g, gi) in groupsOf(d)" :key="gi" class="flex min-w-0 flex-col gap-2">
        <component :is="showAnswer ? 'legend' : 'p'" v-if="g.label || g.multiple" class="m-0 mb-2 flex flex-wrap items-baseline gap-x-2 p-0 text-sm">
          <span v-if="g.label" class="font-bold">{{ g.label }}</span><span v-else class="sr-only">{{ d.question }}</span>
          <span v-if="g.multiple" class="text-xs text-muted">{{ L.chooseMany }}</span>
        </component>
        <legend v-else-if="showAnswer" class="sr-only">{{ d.question }}</legend>
        <div v-if="gi === 0 && (L.colOption || L.colOptionDetail)" class="hidden grid-cols-[11rem_1fr] gap-3 px-4 text-xs text-muted md:grid" aria-hidden="true"><span>{{ L.colOption }}</span><span>{{ L.colOptionDetail }}</span></div>
        <template v-if="showAnswer">
          <label v-for="o in g.options" :key="o.letter" class="read-row grid cursor-pointer grid-cols-1 gap-2 rounded-xl border p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent md:grid-cols-[11rem_1fr] md:gap-3" :class="chosen(d, o.letter) ? 'border-accent bg-accent-soft hover:bg-[color-mix(in_oklab,var(--color-accent)_14%,var(--color-accent-soft))]' : 'border-line bg-panel hover:bg-[color-mix(in_oklab,var(--color-accent)_8%,var(--color-panel))]'">
            <input v-if="g.multiple" type="checkbox" class="sr-only" :value="o.letter" :checked="chosen(d, o.letter)" @change="choose(d, o.letter)">
            <input v-else type="radio" class="sr-only" :name="'decision-' + d.number + '-' + gi" :value="o.letter" :checked="chosen(d, o.letter)" @change="choose(d, o.letter)">
            <span class="flex flex-wrap items-center gap-2">
              <span class="flex size-7 items-center justify-center border font-mono text-sm font-medium" :class="[g.multiple ? 'rounded-md' : 'rounded-full', chosen(d, o.letter) ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-page']">{{ o.letter }}</span>
              <span v-if="o.label" class="text-sm font-semibold">{{ o.label }}</span>
              <span v-if="o.recommended" class="rounded-full bg-done-soft px-2 py-0.5 text-xs font-medium text-done">{{ L.recommended }}</span>
            </span>
            <span class="min-w-0 text-sm"><RichText :text="o.text" /></span>
          </label>
        </template>
        <ul v-else class="m-0 flex list-none flex-col gap-2 p-0" :aria-label="g.label || d.question">
          <li v-for="o in g.options" :key="o.letter" class="read grid grid-cols-1 gap-2 rounded-xl border border-line bg-panel p-4 md:grid-cols-[11rem_1fr] md:gap-3">
            <span class="flex flex-wrap items-center gap-2">
              <span class="flex size-7 items-center justify-center border border-line bg-page font-mono text-sm font-medium" :class="g.multiple ? 'rounded-md' : 'rounded-full'">{{ o.letter }}</span>
              <span v-if="o.label" class="text-sm font-semibold">{{ o.label }}</span>
              <span v-if="o.recommended" class="rounded-full bg-done-soft px-2 py-0.5 text-xs font-medium text-done">{{ L.recommended }}</span>
            </span>
            <span class="min-w-0 text-sm"><RichText :text="o.text" /></span>
          </li>
        </ul>
      </component>
    </div>

    <Exchange :keys="[storeKey(d)]" :L="L" />
    <div v-if="showAnswer" class="flex flex-col gap-2">
      <template v-if="!noNote || !hasOptions(d)">
      <label :for="'note-' + d.number" class="text-sm font-medium" :class="hasOptions(d) ? 'text-muted' : ''">{{ hasOptions(d) ? L.noteLabel : L.freeAnswerLabel }}</label>
      <textarea :id="'note-' + d.number" :value="model[uid(d)].note" rows="2" class="w-full resize-y rounded-xl border border-line bg-page px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-accent md:text-sm" :placeholder="hasOptions(d) ? L.notePlaceholder : L.freeAnswerPlaceholder" @input="setNote(d, $event)"></textarea>
      </template>
      <div v-if="isAnswered(d)" class="flex justify-end">
        <button type="button" class="press flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-muted" @click="clearAnswer(d)"><Icon :node="rotateCcw" :size="13" /><span>{{ L.clearAnswer }}</span></button>
      </div>
    </div>
  </article>
</template>

<script lang="ts">
// The answer of a decision is one choice and one note, the shape the shared store keeps (D-4). A multiple question
// keeps the chosen letters in the order of its options, joined by commas, so a single string still holds every choice.
export type DecisionOptionView = { letter: string; label?: string; recommended?: boolean; text: string }

// The old report names a decision's tag category; schemaVersion 3 adds an id, multiple and groups, and lets the
// context be folded. The old shape stays usable, so the status page keeps working until it moves to v3.
export type DecisionView = {
  id?: string
  number: number
  category?: string
  question: string
  // The time the decision was first put on the page, YYYY-MM-DD HH:MM.
  asked?: string
  context?: string | { summary: string; text: string }
  multiple?: boolean
  options?: DecisionOptionView[]
  groups?: { label: string; multiple?: boolean; options: DecisionOptionView[] }[]
}

export function parseChoice (choice: string): string[] {
  return choice ? choice.split(',').map(s => s.trim()).filter(Boolean) : []
}

export function isChosen (choice: string, letter: string): boolean {
  return parseChoice(choice).includes(letter)
}

// A single question replaces the choice; a multiple question adds or removes the letter and keeps the options' order.
export function toggleChoice (choice: string, letter: string, multiple: boolean, order: string[] = []): string {
  const current = parseChoice(choice)
  if (!multiple) return letter
  const next = current.includes(letter) ? current.filter(x => x !== letter) : [...current, letter]
  const sequence = order.length ? order : next
  return sequence.filter(x => next.includes(x)).join(',')
}

// A choice in a question with several lists: the letter's own list is answered as toggleChoice answers one list, and
// the letters of the other lists stay. The letters keep the order of all the options.
export function chooseInGroups (choice: string, letter: string, groups: { multiple: boolean; options: { letter: string }[] }[]): string {
  const group = groups.find(g => g.options.some(o => o.letter === letter))
  if (!group) return choice
  const own = group.options.map(o => o.letter)
  const current = parseChoice(choice)
  const mine = toggleChoice(current.filter(x => own.includes(x)).join(','), letter, group.multiple, own)
  const next = [...current.filter(x => !own.includes(x)), ...parseChoice(mine)]
  const order = groups.flatMap(g => g.options.map(o => o.letter))
  return order.filter(x => next.includes(x)).join(',')
}

// An unanswered decision's own frame is colored; answering it (a choice or a note) takes the color away (I-23).
export function decisionCardClass (answered: boolean): string {
  return answered
    ? 'border-line bg-panel hover:bg-[color-mix(in_oklab,var(--color-accent)_5%,var(--color-panel))]'
    : 'border-decision bg-[color-mix(in_oklab,var(--color-decision-soft)_65%,var(--color-panel))] shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-decision)_12%,transparent)] hover:bg-[color-mix(in_oklab,var(--color-decision-soft)_90%,var(--color-panel))]'
}

// The saved value of a decision: the store keeps { choice, note } (D-4), and a plain string is a message alone.
export function toAnswerValue (value: unknown): { choice: string; note: string } | null {
  if (typeof value === 'string') return { choice: '', note: value }
  if (value && typeof value === 'object') {
    const saved = value as { choice?: unknown; note?: unknown }
    if (typeof saved.choice === 'string' || typeof saved.note === 'string') {
      return {
        choice: typeof saved.choice === 'string' ? saved.choice : '',
        note: typeof saved.note === 'string' ? saved.note : ''
      }
    }
  }
  return null
}
</script>

<script setup lang="ts">
import { computed, onUnmounted, reactive, watch } from 'vue'
import RichText from '../ui/RichText.vue'
import Icon from '../ui/Icon.vue'
import Category from '../ui/Category.vue'
import Fold from '../ui/Fold.vue'
import rotateCcw from 'lucide/dist/esm/icons/rotate-ccw.mjs'
import { isFoldedText, optionGroups } from '../lib/parts.ts'
import { fill } from '../lib/blocks.ts'
import { shortDateTime } from '../lib/dates.ts'
import { decisionId, decisionKey, getStore, isAnsweredValue } from '../answers/store.ts'
import Exchange from '../answers/Exchange.vue'
import type { AnswerValue, Answers, FoldText } from '../lib/types.ts'

const props = withDefaults(defineProps<{
  decisions?: DecisionView[]
  L?: Record<string, string>
  answers?: Answers
  // The effort the decisions belong to, or null for a page section. It makes the store keys of two efforts differ.
  scope?: string | null
  // The answer attribute of a part placed on its own; the store decides whether the fields show (I-28).
  answer?: boolean
  // card: each decision in a tinted frame. plain: decisions separated by rules, without frames.
  layout?: 'card' | 'plain'
  // Decisions with options show no message field.
  noNote?: boolean
}>(), {
  decisions: () => [],
  L: () => ({}),
  answers: () => ({}),
  scope: null,
  answer: undefined,
  layout: 'card',
  noNote: false
})

const store = getStore()

const uid = (d: DecisionView): string => decisionId(d)
const storeKey = (d: DecisionView): string => decisionKey(props.scope, decisionId(d))
const groupsOf = (d: DecisionView) => optionGroups(d)
const hasOptions = (d: DecisionView): boolean => groupsOf(d).length > 0
const contextText = (context: FoldText | undefined): string => typeof context === 'string' ? context : ''

function storedValue (d: DecisionView): AnswerValue | null {
  const value = store.get(storeKey(d))
  if (value && typeof value === 'object' && typeof value.choice === 'string' && typeof value.note === 'string') {
    return { choice: value.choice, note: value.note }
  }
  return null
}

// The store is the new home of an answer; the answers prop is what the status page of v2 passes until it moves to v3.
function initialValue (d: DecisionView): AnswerValue {
  const stored = storedValue(d)
  if (stored && isAnsweredValue(stored)) return stored
  const answer = props.answers[d.number]
  if (answer && isAnsweredValue(answer)) return { choice: answer.choice || '', note: answer.note || '' }
  if (stored) return stored
  if (answer) return { choice: answer.choice || '', note: answer.note || '' }
  return { choice: '', note: '' }
}

const model = reactive<Record<string, AnswerValue>>({})
// The model follows the decisions prop: a decision that arrives with an update gets its entry before the template reads it.
watch(() => props.decisions, decisions => {
  for (const d of decisions) if (!model[uid(d)]) model[uid(d)] = initialValue(d)
}, { immediate: true, deep: true })

const showAnswer = computed(() => store.showInput(props.answer))
const isAnswered = (d: DecisionView): boolean => isAnsweredValue(model[uid(d)])
// A decision that is shown without its answer fields is not waiting for an answer, so it is not colored as one.
const cardClass = (d: DecisionView): string => decisionCardClass(isAnswered(d) || !showAnswer.value)
const chosen = (d: DecisionView, letter: string): boolean => isChosen(model[uid(d)].choice, letter)

function persist (d: DecisionView): void {
  const value = { choice: model[uid(d)].choice, note: model[uid(d)].note }
  store.set(storeKey(d), value)
  // Keep the v2 answers object in step, so the status page's tray and answer text see the same answer.
  const answer = props.answers[d.number]
  if (answer) {
    answer.choice = value.choice
    answer.note = value.note
  }
}

function choose (d: DecisionView, letter: string): void {
  model[uid(d)].choice = chooseInGroups(model[uid(d)].choice, letter, groupsOf(d))
  persist(d)
}

function setNote (d: DecisionView, event: Event): void {
  model[uid(d)].note = (event.target as HTMLTextAreaElement).value
  persist(d)
}

function clearAnswer (d: DecisionView): void {
  model[uid(d)].choice = ''
  model[uid(d)].note = ''
  persist(d)
}

// A restored or later answer in the shared store is shown here too, without writing it back.
const stop = store.subscribe(() => {
  for (const d of props.decisions) {
    const stored = storedValue(d)
    if (!stored) continue
    const current = model[uid(d)]
    if (!current) { model[uid(d)] = stored; continue }
    if (current.choice !== stored.choice) current.choice = stored.choice
    if (current.note !== stored.note) current.note = stored.note
  }
})
onUnmounted(stop)
</script>
