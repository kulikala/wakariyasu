<template>
  <section class="mb-2 overflow-hidden border-y border-line bg-panel md:rounded-lg md:border-x">
    <div v-edges class="scroll-x"><button type="button" :title="T(open ? 'commitsClose' : 'commitsOpen')" class="commit-header flex min-w-full cursor-pointer items-center gap-x-3 gap-y-1 px-2 py-2.5 text-left text-xs focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-500 lg:w-full lg:flex-wrap lg:p-3 lg:focus-visible:outline-offset-0" :aria-expanded="open" @click="$emit('toggle')">
      <div class="text-muted"><Icon v-if="open" :node="chevronDown" :size="16" /><Icon v-else :node="chevronRight" :size="16" /></div>
      <div class="text-teal-600"><Icon :node="gitCommitHorizontal" :size="16" /></div>
      <span class="font-bold">{{ item.name }}</span>
      <span class="flex min-w-0 items-center gap-1 font-mono">
        <span class="rounded bg-hunk px-1.5 py-0.5" :title="item.base">{{ item.base_ref }}</span>
        <span v-if="item.merge_base" class="text-muted">{{ T('mergeBase') }}</span>
        <div class="text-muted"><Icon :node="arrowRight" :size="12" /></div>
        <span class="rounded bg-hunk px-1.5 py-0.5" :title="item.target">{{ item.target_ref }}</span>
      </span>
      <span class="ml-auto flex items-center gap-2 text-muted"><span v-if="span">{{ span }}</span><span class="rounded-full bg-teal-600 px-2 py-0.5 font-bold text-white">{{ T(item.commits.length === 1 ? 'commitsOne' : 'commitsMany', { n: item.commits.length }) }}</span></span>
    </button></div>
    <div v-if="open" class="commit-body border-t border-line px-3 pb-3 text-xs">
      <p class="py-2 font-mono text-muted">{{ short(item.base) }} → {{ short(item.target) }}<span class="ml-2 font-sans">{{ T('newestFirst') }}</span></p>
      <div v-for="group in days" :key="group.day" class="mb-2">
        <p class="sticky top-0 bg-panel py-1 font-bold text-muted">{{ group.label }}</p>
        <ol class="ml-1.5 border-l-2 border-line">
          <li v-for="commit in group.commits" :key="commit.hash" class="commit relative -ml-px py-1.5 pl-4">
            <span class="absolute top-3 -left-[5px] size-2 rounded-full bg-teal-600 ring-2 ring-panel"></span>
            <button type="button" class="block w-full cursor-pointer rounded px-1 text-left hover:bg-hunk" :aria-expanded="!!expanded[commit.hash]" :title="T(expanded[commit.hash] ? 'subjectShrink' : 'subjectExpand')" @click="expanded[commit.hash] = !expanded[commit.hash]">
              <span class="block leading-relaxed" :class="expanded[commit.hash] ? 'whitespace-pre-wrap break-all' : 'line-clamp-2'"><span v-if="commit.tag" class="mr-1.5 rounded bg-teal-600/15 px-1.5 py-0.5 font-mono text-[11px] text-teal-600">{{ commit.tag }}</span>{{ commit.text }}</span>
              <span class="mt-0.5 flex gap-2 font-mono text-[11px] text-muted"><span>{{ short(commit.hash) }}</span><span v-if="commit.time">{{ commit.time }}</span></span>
            </button>
          </li>
        </ol>
      </div>
      <button v-if="rest" type="button" :title="T(all ? 'newestOnlyTitle' : 'restTitle')" class="mt-1 cursor-pointer rounded border border-line px-3 py-1 hover:bg-hunk" @click="all = !all">{{ all ? T('newestOnly') : T('rest', { n: rest }) }}</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { dayLabel, monthDay } from './render.ts'
import { T } from './labels.ts'
import Icon from './Icon.vue'
import { vEdges } from './edges.ts'
import type { DiffSource } from './types.ts'

import chevronDown from 'lucide/dist/esm/icons/chevron-down.mjs'
import chevronRight from 'lucide/dist/esm/icons/chevron-right.mjs'
import gitCommitHorizontal from 'lucide/dist/esm/icons/git-commit-horizontal.mjs'
import arrowRight from 'lucide/dist/esm/icons/arrow-right.mjs'

const props = defineProps<{ item: DiffSource; open: boolean }>()
defineEmits<{ toggle: [] }>()

const all = ref(false)
const expanded = reactive<Record<string, boolean>>({})
const short = (hash: string) => hash ? hash.slice(0, 7) : ''
// Newest first, grouped by the author's calendar day as written in the ISO date.
const days = computed(() => {
  const list = [...props.item.commits].reverse()
  const shown = all.value ? list : list.slice(0, 10)
  const groups: Array<{ day: string; label: string; commits: Array<{ hash: string; time: string; tag: string; text: string }> }> = []
  for (const [hash, date, subject] of shown) {
    const day = String(date).slice(0, 10)
    const scope = /^([\w.\/-]+)\s*[：:]\s*(.+)$/s.exec(subject)
    if (groups.at(-1)?.day !== day) groups.push({ day, label: dayLabel(day), commits: [] })
    groups.at(-1)!.commits.push({ hash, time: String(date).slice(11, 16), tag: scope?.[1] || '', text: scope?.[2] || subject })
  }
  return groups
})
const span = computed(() => {
  const dates = props.item.commits.map(c => String(c[1]).slice(0, 10)).filter(Boolean)
  if (!dates.length) return ''
  const first = monthDay(dates[0])
  const last = monthDay(dates.at(-1)!)
  return first === last ? first : T('spanRange', { first, last })
})
const rest = computed(() => Math.max(0, props.item.commits.length - 10))
</script>
