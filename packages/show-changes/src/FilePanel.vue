<template>
  <article ref="root" :id="item.id" :data-file-id="item.id" class="overflow-clip rounded-lg border border-line bg-panel" :class="open ? 'my-5' : 'my-1'">
    <div ref="head" class="file-header-row sticky top-0 z-10 flex w-full cursor-pointer flex-wrap items-center gap-2 bg-panel p-3" :class="open ? 'border-b border-line' : ''" :title="T(open ? 'fileClose' : 'fileOpen')" @click="$emit('toggle')">
      <button type="button" class="file-header flex min-w-0 cursor-pointer items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-teal-500" :aria-expanded="open" :aria-controls="item.id + '-body'"><div><Icon v-if="open" :node="chevronDown" :size="16" /><Icon v-else :node="chevronRight" :size="16" /></div><StatusBadge :status="item.file.status"></StatusBadge><span class="min-w-0 break-all font-mono text-xs font-bold">{{ item.source.name }} / {{ item.file.path }}</span></button><button type="button" class="copy-path shrink-0 cursor-pointer rounded p-0.5 text-muted hover:bg-hover hover:text-ink focus-visible:outline-2 focus-visible:outline-teal-500" :aria-label="T(copied ? 'copiedPath' : 'copyPath')" :title="T(copied ? 'copied' : 'copyPath')" @click.stop="copyPath"><Icon v-if="copied" :node="check" :size="13" /><Icon v-else :node="copy" :size="13" /></button><span class="flex-1"></span><span v-if="item.file.old" class="break-all text-xs text-muted">← {{ item.file.old }}</span><span class="font-mono text-xs"><span class="text-emerald-600">+{{ counts.added ?? '—' }}</span> <span class="text-rose-500">−{{ counts.deleted ?? '—' }}</span></span>
    </div>
    <div v-if="open" :id="item.id + '-body'" :class="html ? '' : 'min-h-80'">
      <div v-if="html" class="diff-body overflow-x-clip bg-panel text-ink" :class="lightDiff ? '[--color-panel:#fff] [--color-ink:#1d2422] [--color-line:#d9dfdc] [--color-muted:#64748b] [--color-add:#e6f4ea] [--color-del:#fbeaea] [--color-add-word:#a6e7b6] [--color-del-word:#f7b9b9] [--color-hunk:#eef2f6] [--color-chg:#f6e08a] [--color-del-mark:#d6453d]' : '[--color-panel:#18201d] [--color-ink:#e3e8e6] [--color-add:#14301e] [--color-del:#3a1d1d] [--color-add-word:#2f7d48] [--color-del-word:#a3403f] [--color-hunk:#253142] [--color-chg:#6b5a14] [--color-del-mark:#f07a72] [&_.text-purple-600]:text-purple-300 [&_.text-emerald-700]:text-emerald-300 [&_.text-blue-600]:text-blue-300 [&_.text-cyan-700]:text-cyan-300 [&_.text-orange-600]:text-orange-300 [&_.bg-slate-200]:bg-slate-700 [&_.text-slate-800]:text-slate-100'">
        <p v-if="scope === 'full' && typeof item.file.full_body !== 'string'" class="p-3 text-xs text-muted">{{ T('fullMissing') }}</p><p v-if="mode" class="file-mode px-3 pt-3 text-xs text-muted">{{ mode }}</p><p v-if="item.file.notice" class="p-3 text-xs text-muted">{{ noticeText(item.file.notice) }}</p><div v-html="html"></div>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { copyText } from './copy.ts'
import { modeText, renderDiff } from './render.ts'
import { T, noticeText } from './labels.ts'
import StatusBadge from './StatusBadge.vue'
import Icon from './Icon.vue'
import type { Counts, FileItem, Layout, Scope, Whitespace } from './types.ts'

import chevronDown from 'lucide/dist/esm/icons/chevron-down.mjs'
import chevronRight from 'lucide/dist/esm/icons/chevron-right.mjs'
import check from 'lucide/dist/esm/icons/check.mjs'
import copy from 'lucide/dist/esm/icons/copy.mjs'

const props = defineProps<{ item: FileItem; open: boolean; layout: Layout; scope: Scope; query: string; theme: string; whitespace: Whitespace; counts: Counts }>()
defineEmits<{ toggle: [] }>()

const root = ref<HTMLElement | null>(null)
const head = ref<HTMLElement | null>(null)
const near = ref(false)
let observer: IntersectionObserver | undefined
let sizer: ResizeObserver | undefined
onMounted(() => {
  observer = new IntersectionObserver(entries => { near.value = entries[0].isIntersecting }, { root: document.getElementById('main'), rootMargin: '300px' })
  observer.observe(root.value!)
  // The file header sticks to the top while scrolling; hunk headers stick just below it.
  sizer = new ResizeObserver(() => root.value?.style.setProperty('--head', head.value!.offsetHeight + 'px'))
  sizer.observe(head.value!)
})
onBeforeUnmount(() => { observer?.disconnect(); sizer?.disconnect() })
// Render only opened panels near the viewport; reserve height after leaving to keep scroll stable.
const visited = ref(false)
watch(() => props.open, open => { if (!open) visited.value = false })
watch(() => [near.value, props.open], ([nearby, open]) => { if (nearby && open) visited.value = true }, { immediate: true })
const html = computed(() => props.open && (near.value || visited.value) ? renderDiff(props.item.file, props.layout, props.scope, props.query, props.whitespace, props.item.source.kind === 'files') : '')
const copied = ref(false)
const copyPath = async () => {
  if (!await copyText(props.item.file.path)) return
  copied.value = true
  setTimeout(() => { copied.value = false }, 1200)
}
const mode = computed(() => modeText(props.item.file))
const lightDiff = computed(() => props.theme !== 'dark')
</script>
