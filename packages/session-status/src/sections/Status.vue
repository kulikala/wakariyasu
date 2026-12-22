<template>
  <div v-if="typeof status === 'string'" class="wk-note-host flex max-w-[65ch] flex-col items-start gap-2" @click="comments.clickItem($event, statusTextPlace(sectionId, textLabel, scope).key)"><RichText :text="status" /><CommentSpot :comments="comments" :place="statusTextPlace(sectionId, textLabel, scope)" :L="L" /></div>

  <div v-else-if="layout === 'grid'" class="flex flex-col gap-6">
    <div v-for="g in groups" :key="g.category" class="flex flex-col gap-3">
      <div v-if="g.category"><Category :name="g.category" /></div>
      <div class="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr))]">
        <div v-for="k in g.kinds" :key="k.kind" class="flex min-w-0 flex-col gap-2 rounded-xl border border-line bg-panel px-4 py-3" :style="{ boxShadow: 'inset 0 3px 0 var(--color-' + KINDS[k.kind].tone + ')' }">
          <h3 class="m-0 flex items-center gap-1.5 text-xs font-bold tracking-wide" :class="KINDS[k.kind].text"><Icon :node="KINDS[k.kind].icon" :size="12" /><span>{{ L[KINDS[k.kind].label] }}</span></h3>
          <ul class="m-0 flex list-none flex-col gap-2 p-0 text-[0.92rem]">
            <li v-for="(t, ti) in k.texts" :key="k.keys[ti]" class="wk-note-host read flex flex-wrap items-baseline gap-x-2 gap-y-1" @click="comments.clickItem($event, statusPlace(t.entry, scope).key)"><Tag v-if="t.tag" :name="t.tag" /><RichText :text="t.text" class="min-w-0 flex-1" /><CommentSpot :comments="comments" :place="statusPlace(t.entry, scope)" :L="L" /></li>
          </ul>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="flex flex-col gap-6">
    <div v-for="g in groups" :key="g.category" class="flex flex-col gap-3">
      <div v-if="g.category"><Category :name="g.category" /></div>
      <ol class="relative flex max-w-[65ch] flex-col gap-5 pl-7">
        <span v-if="g.kinds.length > 1" class="absolute top-2 bottom-2 left-[0.6875rem] w-px bg-line" aria-hidden="true"></span>
        <li v-for="k in g.kinds" :key="k.kind" class="relative flex flex-col gap-1.5">
          <span class="absolute top-0.5 -left-7 flex size-[1.4rem] items-center justify-center rounded-full border-2" :class="KINDS[k.kind].dot" aria-hidden="true"><Icon :node="KINDS[k.kind].icon" :size="11" /></span>
          <h3 class="text-xs font-bold tracking-wide" :class="KINDS[k.kind].text">{{ L[KINDS[k.kind].label] }}</h3>
          <div v-if="k.texts.length === 1" class="wk-note-host flex flex-wrap items-baseline gap-x-2 gap-y-1" @click="comments.clickItem($event, statusPlace(k.texts[0].entry, scope).key)"><Tag v-if="k.texts[0].tag" :name="k.texts[0].tag" /><RichText :text="k.texts[0].text" class="min-w-0 flex-1" /><CommentSpot :comments="comments" :place="statusPlace(k.texts[0].entry, scope)" :L="L" /></div>
          <ul v-else class="flex list-disc flex-col gap-2.5 pl-5 marker:text-muted">
            <li v-for="(t, ti) in k.texts" :key="k.keys[ti]"><div class="wk-note-host flex flex-wrap items-baseline gap-x-2 gap-y-1" @click="comments.clickItem($event, statusPlace(t.entry, scope).key)"><Tag v-if="t.tag" :name="t.tag" /><RichText :text="t.text" class="min-w-0 flex-1" /><CommentSpot :comments="comments" :place="statusPlace(t.entry, scope)" :L="L" /></div></li>
          </ul>
        </li>
      </ol>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import RichText from '../ui/RichText.vue'
import Category from '../ui/Category.vue'
import Tag from '../ui/Tag.vue'
import Icon from '../ui/Icon.vue'
import { itemKeys } from '../lib/keys.ts'
import CommentSpot from '../answers/CommentSpot.vue'
import { useComments } from '../answers/useComments.ts'
import { statusCommentId, statusPlace, statusTextPlace } from '../answers/comments.ts'
import type { IconNode, StatusEntry, StatusItem, StatusKind } from '../lib/types.ts'

type Entry = (StatusItem | StatusEntry) & { category?: string; tag?: string }

import check from 'lucide/dist/esm/icons/check.mjs'
import play from 'lucide/dist/esm/icons/play.mjs'
import arrowRight from 'lucide/dist/esm/icons/arrow-right.mjs'
import pause from 'lucide/dist/esm/icons/pause.mjs'

// timeline: the kinds one under another on a line. grid: one card per kind, side by side where the width allows.
// scope is the effort the section belongs to; messages is the attribute of a part placed on its own. sectionId and
// textLabel name the one place of a status written as text.
const props = withDefaults(defineProps<{ status: string | Entry[]; L?: Record<string, string>; layout?: 'timeline' | 'grid'; scope?: string | null; messages?: boolean; sectionId?: string; textLabel?: string }>(), { L: () => ({}), layout: 'timeline', scope: null, messages: undefined, sectionId: '', textLabel: '' })
const comments = useComments({ messages: () => props.messages })

const KINDS: Record<StatusKind, { label: string; icon: IconNode; dot: string; text: string; tone: string }> = {
  done: { label: 'statusDone', icon: check, dot: 'border-done bg-done text-page', text: 'text-done', tone: 'done' },
  running: { label: 'statusRunning', icon: play, dot: 'border-progress bg-progress-soft text-progress', text: 'text-progress', tone: 'progress' },
  blocked: { label: 'statusBlocked', icon: pause, dot: 'border-problem bg-problem-soft text-problem', text: 'text-problem', tone: 'problem' },
  next: { label: 'statusNext', icon: arrowRight, dot: 'border-accent bg-page text-accent', text: 'text-accent', tone: 'accent' }
}

// One line of flow per category, in the order the categories first appear; items without a category come first.
// Within a category, the items of one kind sit under one heading, and the kinds follow the flow of the work.
const ORDER: StatusKind[] = ['done', 'running', 'blocked', 'next']
const groups = computed(() => {
  const map = new Map<string, Entry[]>()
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
    kinds: ORDER.map(kind => ({ kind, texts: items.filter(s => s.kind === kind).map(s => ({ text: s.text, tag: s.tag, entry: s as StatusEntry })) })).filter(k => k.texts.length).map(k => ({ ...k, keys: itemKeys(k.texts, t => statusCommentId(t.entry)) }))
  }))
})
</script>
