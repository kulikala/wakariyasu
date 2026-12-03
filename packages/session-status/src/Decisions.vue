<template>
  <article v-for="d in decisions" :key="d.number" :id="'decision-' + d.number" class="flex scroll-mt-6 flex-col gap-4 rounded-2xl border bg-panel p-5 transition-colors md:p-7" :class="isAnswered(d) ? 'border-accent' : 'border-line'">
    <div class="flex items-start gap-4">
      <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-decision-soft font-mono text-base font-medium text-decision">{{ d.number }}</span>
      <div class="flex min-w-0 flex-col items-start gap-1.5 pt-1"><Category v-if="d.category" :name="d.category" /><h3 class="text-lg font-bold leading-snug [text-wrap:balance]">{{ d.question }}</h3></div>
    </div>
    <div v-if="d.context" class="max-w-[65ch] text-muted md:pl-13"><RichText :text="d.context" /></div>

    <fieldset v-if="d.options.length" class="flex min-w-0 flex-col gap-2 md:pl-13">
      <legend class="sr-only">{{ d.question }}</legend>
      <div class="hidden grid-cols-[11rem_1fr] gap-3 px-4 text-xs text-muted md:grid"><span>{{ L.colOption }}</span><span>{{ L.colOptionDetail }}</span></div>
      <label v-for="o in d.options" :key="o.letter" class="grid cursor-pointer grid-cols-1 gap-2 rounded-xl border p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent md:grid-cols-[11rem_1fr] md:gap-3" :class="answers[d.number].choice === o.letter ? 'border-accent bg-accent-soft' : 'border-line hover:bg-sunk'">
        <input type="radio" class="sr-only" :name="'decision-' + d.number" :value="o.letter" v-model="answers[d.number].choice">
        <span class="flex flex-wrap items-center gap-2">
          <span class="flex size-7 items-center justify-center rounded-md border font-mono text-sm font-medium" :class="answers[d.number].choice === o.letter ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-panel'">{{ o.letter }}</span>
          <span v-if="o.label" class="text-sm font-medium">{{ o.label }}</span>
          <span v-if="o.recommended" class="rounded-full bg-done-soft px-2 py-0.5 text-xs font-medium text-done">{{ L.recommended }}</span>
        </span>
        <span class="min-w-0 text-sm"><RichText :text="o.text" /></span>
      </label>
    </fieldset>

    <div class="flex flex-col gap-2 md:pl-13">
      <label :for="'note-' + d.number" class="text-sm font-medium" :class="d.options.length ? 'text-muted' : ''">{{ d.options.length ? L.noteLabel : L.freeAnswerLabel }}</label>
      <textarea :id="'note-' + d.number" v-model="answers[d.number].note" rows="2" class="w-full resize-y rounded-xl border border-line bg-page px-3 py-2 text-base md:text-sm focus-visible:outline-2 focus-visible:outline-accent" :placeholder="d.options.length ? L.notePlaceholder : L.freeAnswerPlaceholder"></textarea>
      <div v-if="isAnswered(d)" class="flex justify-end">
        <button type="button" class="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-muted hover:bg-sunk focus-visible:outline-2 focus-visible:outline-accent" @click="clearAnswer(d)"><Icon :node="rotateCcw" :size="13" /><span>{{ L.clearAnswer }}</span></button>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import RichText from './RichText.vue'
import Icon from './Icon.vue'
import Category from './Category.vue'
import rotateCcw from 'lucide/dist/esm/icons/rotate-ccw.mjs'
import type { Answers, DecisionWithOptions } from './types.ts'

const props = withDefaults(defineProps<{
  decisions?: DecisionWithOptions[]
  L?: Record<string, string>
  answers?: Answers
}>(), {
  decisions: () => [],
  L: () => ({}),
  answers: () => ({})
})

const isAnswered = (d: DecisionWithOptions): boolean => {
  const a = props.answers[d.number] || { choice: '', note: '' }
  return Boolean(a.choice || (a.note || '').trim())
}
const clearAnswer = (d: DecisionWithOptions): void => {
  if (props.answers[d.number]) {
    props.answers[d.number].choice = ''
    props.answers[d.number].note = ''
  }
}
</script>
