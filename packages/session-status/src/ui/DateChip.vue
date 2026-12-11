<template>
  <span class="wk-date-chip inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium" :class="toneClass" :data-date="date" :data-tone="nearness ? nearness.tone : undefined">
    <span>{{ shownDate }}</span>
    <template v-if="nearness">
      <span aria-hidden="true">·</span>
      <span>{{ relative }}</span>
    </template>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { fill } from '../lib/blocks.ts'
import { dateNearness, formatMonthDay } from '../lib/dates.ts'
import type { DateTone } from '../lib/dates.ts'

const props = withDefaults(defineProps<{ date: string; today?: string; L?: Record<string, string> }>(), {
  today: '',
  L: () => ({})
})

const TONES: Record<DateTone, string> = {
  past: 'bg-problem-soft text-problem',
  soon: 'bg-process-soft text-process',
  later: 'bg-sunk text-muted'
}

const nearness = computed(() => dateNearness(props.date, props.today || undefined))
const shownDate = computed(() => formatMonthDay(props.date) || props.date)
const toneClass = computed(() => nearness.value ? TONES[nearness.value.tone] : 'bg-sunk text-muted')

const relative = computed(() => {
  if (!nearness.value) return ''
  const days = nearness.value.days
  if (days < 0) return fill(props.L.dateDaysOver || '{n}', { n: -days })
  if (days === 0) return props.L.dateToday || ''
  if (days === 1) return props.L.dateTomorrow || ''
  return fill(props.L.dateDaysAfter || '{n}', { n: days })
})
</script>
