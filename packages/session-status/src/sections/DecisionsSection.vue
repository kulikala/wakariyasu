<template>
  <section v-if="decisions.length" class="flex flex-col gap-5" :aria-labelledby="hideHeading ? undefined : headingId" :aria-label="hideHeading ? label : undefined">
    <SectionHeading :id="headingId" :icon="flag" :label="label" :hidden="hideHeading" />
    <Decisions :decisions="decisions" :L="L" :answers="answers" :scope="scope" :answer="answer" :layout="layout" :no-note="noNote" />
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Decisions from './Decisions.vue'
import SectionHeading from '../ui/SectionHeading.vue'
import flag from 'lucide/dist/esm/icons/flag.mjs'
import type { Answers, DecisionItemWithOptions, DecisionWithOptions } from '../lib/types.ts'

// The user's answers are written into answers for the v2 status page and into the shared store for v3. The scope is the
// effort the section belongs to, or null for a page section. id is the heading's id, and heading changes its word.
const props = withDefaults(defineProps<{
  decisions?: (DecisionWithOptions | DecisionItemWithOptions)[]
  L?: Record<string, string>
  answers?: Answers
  hideHeading?: boolean
  scope?: string | null
  answer?: boolean
  id?: string
  heading?: string
  layout?: 'card' | 'plain'
  noNote?: boolean
}>(), {
  decisions: () => [],
  L: () => ({}),
  answers: () => ({}),
  hideHeading: false,
  scope: null,
  answer: undefined,
  id: '',
  heading: '',
  layout: 'card',
  noNote: false
})

const headingId = computed(() => props.id || 'h-decisions')
const label = computed(() => props.heading || props.L.decisions || '')
</script>
