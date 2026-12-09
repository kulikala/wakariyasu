<template>
  <section v-if="decisions.length" class="flex flex-col gap-5" aria-labelledby="h-decisions">
    <SectionHeading id="h-decisions" :icon="flag" :label="L.decisions" tone="decision" />
    <Decisions :decisions="decisions" :L="L" :answers="answers" />
  </section>
</template>

<script setup lang="ts">
import Decisions from './Decisions.vue'
import SectionHeading from './SectionHeading.vue'
import flag from 'lucide/dist/esm/icons/flag.mjs'
import type { Answers, DecisionWithOptions } from './types.ts'

// The user's answers are written into answers, a reactive object with { choice, note } for each decision's number.
withDefaults(defineProps<{ decisions?: DecisionWithOptions[]; L?: Record<string, string>; answers?: Answers }>(), {
  decisions: () => [],
  L: () => ({}),
  answers: () => ({})
})
</script>
