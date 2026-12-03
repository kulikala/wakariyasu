<template>
  <div v-if="typeof status === 'string'" class="max-w-[65ch]"><RichText :text="status" /></div>

  <div v-else class="flex flex-col gap-6">
    <div v-for="(g, gi) in groups" :key="gi" class="flex flex-col gap-3">
      <div v-if="g.category"><Category :name="g.category" /></div>
      <ol class="relative flex max-w-[65ch] flex-col gap-4 pl-7">
        <span v-if="g.items.length > 1" class="absolute top-2 bottom-2 left-[0.6875rem] w-px bg-line" aria-hidden="true"></span>
        <li v-for="(s, i) in g.items" :key="i" class="relative flex flex-col gap-1">
          <span class="absolute top-0.5 -left-7 flex size-[1.4rem] items-center justify-center rounded-full border-2" :class="KINDS[s.kind].dot" aria-hidden="true"><Icon :node="KINDS[s.kind].icon" :size="11" /></span>
          <span class="text-xs font-bold tracking-wide" :class="KINDS[s.kind].text">{{ L[KINDS[s.kind].label] }}</span>
          <RichText :text="s.text" />
        </li>
      </ol>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import RichText from './RichText.vue'
import Category from './Category.vue'
import Icon from './Icon.vue'
import type { IconNode, StatusItem, StatusKind } from './types.ts'

import check from 'lucide/dist/esm/icons/check.mjs'
import play from 'lucide/dist/esm/icons/play.mjs'
import arrowRight from 'lucide/dist/esm/icons/arrow-right.mjs'
import pause from 'lucide/dist/esm/icons/pause.mjs'

const props = withDefaults(defineProps<{ status: string | StatusItem[]; L?: Record<string, string> }>(), { L: () => ({}) })

const KINDS: Record<StatusKind, { label: string; icon: IconNode; dot: string; text: string }> = {
  done: { label: 'statusDone', icon: check, dot: 'border-done bg-done text-page', text: 'text-done' },
  running: { label: 'statusRunning', icon: play, dot: 'border-progress bg-progress-soft text-progress', text: 'text-progress' },
  blocked: { label: 'statusBlocked', icon: pause, dot: 'border-problem bg-problem-soft text-problem', text: 'text-problem' },
  next: { label: 'statusNext', icon: arrowRight, dot: 'border-accent bg-page text-accent', text: 'text-accent' }
}

// One line of flow per category, in the order the categories first appear; items without a category come first.
const groups = computed(() => {
  const map = new Map<string, StatusItem[]>()
  if (Array.isArray(props.status)) {
    if (props.status.some(s => !s.category)) map.set('', [])
    for (const s of props.status) {
      const key = s.category || ''
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(s)
    }
  }
  return [...map].map(([category, items]) => ({ category, items }))
})
</script>
