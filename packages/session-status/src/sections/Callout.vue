<template>
  <aside class="wk-callout read-card flex items-start gap-3 rounded-xl border border-line border-l-4 bg-panel px-4 py-3 hover:bg-[color-mix(in_oklab,var(--color-accent)_5%,var(--color-panel))]" :class="tone.frame" :data-tone="toneName">
    <span class="inline-flex flex-none items-center rounded-full px-2 py-0.5 text-[11px] font-bold leading-tight whitespace-nowrap" :class="tone.badge">{{ tone.label }}</span>
    <div class="min-w-0 flex-1">
      <slot><RichText v-if="text" :text="text" /></slot>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import RichText from '../ui/RichText.vue'
import type { CalloutTone } from '../lib/types.ts'

const props = withDefaults(defineProps<{ tone?: CalloutTone; text?: string; L?: Record<string, string> }>(), {
  tone: 'note',
  text: '',
  L: () => ({})
})

const TONES: Record<CalloutTone, { key: string; frame: string; badge: string }> = {
  note: { key: 'calloutNote', frame: 'border-l-accent', badge: 'bg-accent-soft text-accent' },
  warn: { key: 'calloutWarn', frame: 'border-l-problem', badge: 'bg-problem-soft text-problem' },
  decided: { key: 'calloutDecided', frame: 'border-l-done', badge: 'bg-done-soft text-done' }
}

const toneName = computed(() => props.tone)
const tone = computed(() => {
  const entry = TONES[props.tone]
  return { ...entry, label: props.L[entry.key] || '' }
})
</script>
