<template>
  <div v-if="typeof status === 'string'" class="max-w-[65ch]"><RichText :text="status" /></div>

  <div v-else class="flex flex-col gap-6">
    <div v-for="(g, gi) in groups" :key="gi" class="flex flex-col gap-3">
      <div v-if="g.category"><Category :name="g.category" /></div>
      <ol class="relative flex max-w-[65ch] flex-col gap-5 pl-7">
        <span v-if="g.kinds.length > 1" class="absolute top-2 bottom-2 left-[0.6875rem] w-px bg-line" aria-hidden="true"></span>
        <li v-for="k in g.kinds" :key="k.kind" class="relative flex flex-col gap-1.5">
          <span class="absolute top-0.5 -left-7 flex size-[1.4rem] items-center justify-center rounded-full border-2" :class="KINDS[k.kind].dot" aria-hidden="true"><Icon :node="KINDS[k.kind].icon" :size="11" /></span>
          <h3 class="text-xs font-bold tracking-wide" :class="KINDS[k.kind].text">{{ L[KINDS[k.kind].label] }}</h3>
          <RichText v-if="k.texts.length === 1" :text="k.texts[0]" />
          <ul v-else class="flex list-disc flex-col gap-2.5 pl-5 marker:text-muted">
            <li v-for="(t, ti) in k.texts" :key="ti"><RichText :text="t" /></li>
          </ul>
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
// Within a category, the items of one kind sit under one heading, and the kinds follow the flow of the work.
const ORDER: StatusKind[] = ['done', 'running', 'blocked', 'next']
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
  return [...map].filter(([, items]) => items.length).map(([category, items]) => ({
    category,
    kinds: ORDER.map(kind => ({ kind, texts: items.filter(s => s.kind === kind).map(s => s.text) })).filter(k => k.texts.length)
  }))
})
</script>
