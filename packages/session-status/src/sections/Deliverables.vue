<template>
  <section v-if="items.length" class="flex flex-col gap-3" :aria-labelledby="hideHeading ? undefined : headingId" :aria-label="hideHeading ? label : undefined">
    <SectionHeading :id="headingId" :icon="packageIcon" :label="label" :hidden="hideHeading" />
    <div :class="layout === 'grid' ? 'grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))]' : 'flex flex-col overflow-hidden rounded-xl border border-line bg-panel'">
      <div v-for="(item, i) in items" :key="rowKeys[i]" class="wk-note-host flex flex-col" @click="comments.clickItem($event, deliverablePlace(item, scope).key)" :class="layout === 'grid' ? 'rounded-xl border border-line bg-panel' : 'border-t border-line first:border-t-0'">
        <component
          :is="linkRow(item) ? 'a' : 'div'"
          :href="linkRow(item) ? item.href : undefined"
          class="read-row before:hidden! grid items-center gap-x-3 gap-y-1 px-3.5 py-2.5 text-inherit no-underline"
          :class="[linkRow(item) ? 'focus-visible:outline-2 focus-visible:outline-accent' : '', comments.canWrite.value && !noKind && layout !== 'grid' ? 'sm:pr-10' : '', layout === 'grid' ? 'grid-cols-[2.25rem_minmax(0,1fr)] py-3' : 'grid-cols-[2rem_minmax(0,1fr)] ' + (noKind ? 'sm:grid-cols-[2.25rem_minmax(0,1fr)]' : 'sm:grid-cols-[2.25rem_minmax(0,1fr)_auto]')]"
        >
          <span class="wk-kind-icon flex size-8 items-center justify-center rounded-lg sm:size-9" :style="{ '--wk-kind-hue': kindInfo(item.kind).hue }" aria-hidden="true">
            <Icon :node="kindIcon(item.kind)" :size="18" />
          </span>
          <span class="flex min-w-0 flex-col gap-0.5">
            <span class="flex min-w-0 flex-wrap items-center gap-x-1.5"><span class="font-semibold">{{ item.name }}</span><a v-if="item.href && !linkRow(item)" :href="item.href" class="wk-open-link inline-flex size-6 items-center justify-center rounded-md text-accent focus-visible:outline-2 focus-visible:outline-accent" :aria-label="fill(L.deliverableOpen || '{item}', { item: item.name })" :title="fill(L.deliverableOpen || '{item}', { item: item.name })"><Icon :node="externalLink" :size="14" /></a></span>
            <span v-if="item.sub || item.tag" class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-normal text-muted">
              <span v-if="!noKind" :class="layout === 'grid' ? 'basis-full' : 'sm:hidden'" aria-hidden="true">{{ kindText(item.kind) }}<template v-if="item.sub && layout !== 'grid'"> ·</template></span>
              <span v-if="item.sub" class="min-w-0 break-words">{{ item.sub }}</span>
              <Tag v-if="item.tag" :name="item.tag" kind="plain" />
            </span>
            <span v-else-if="!noKind" class="text-xs font-normal text-muted" :class="layout === 'grid' ? '' : 'sm:hidden'" aria-hidden="true">{{ kindText(item.kind) }}</span>
            <span class="sr-only">{{ kindText(item.kind) }}</span>
          </span>
          <span v-if="!noKind && layout !== 'grid'" class="hidden whitespace-nowrap text-[0.72rem] text-muted sm:block" aria-hidden="true">{{ kindText(item.kind) }}</span>
        </component>
        <div v-if="comments.canWrite.value" class="px-3.5" :class="[layout === 'grid' ? 'pl-[3.875rem]' : 'pl-[3.375rem] sm:pl-[3.625rem]', comments.isOpen(deliverablePlace(item, scope).key) || comments.has(deliverablePlace(item, scope).key) ? 'pb-2.5' : '']"><CommentSpot :comments="comments" :place="deliverablePlace(item, scope)" :L="L" /></div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../ui/Icon.vue'
import SectionHeading from '../ui/SectionHeading.vue'
import Tag from '../ui/Tag.vue'
import CommentSpot from '../answers/CommentSpot.vue'
import { useComments } from '../answers/useComments.ts'
import { deliverableCommentId, deliverablePlace } from '../answers/comments.ts'
import { fill } from '../lib/blocks.ts'
import { itemKeys } from '../lib/keys.ts'
import externalLink from 'lucide/dist/esm/icons/external-link.mjs'
import packageIcon from 'lucide/dist/esm/icons/package.mjs'
import appWindow from 'lucide/dist/esm/icons/app-window.mjs'
import linkIcon from 'lucide/dist/esm/icons/link.mjs'
import fileIcon from 'lucide/dist/esm/icons/file.mjs'
import table from 'lucide/dist/esm/icons/table.mjs'
import presentation from 'lucide/dist/esm/icons/presentation.mjs'
import fileText from 'lucide/dist/esm/icons/file-text.mjs'
import gitBranch from 'lucide/dist/esm/icons/git-branch.mjs'
import gitPullRequest from 'lucide/dist/esm/icons/git-pull-request.mjs'
import type { Deliverable, IconNode } from '../lib/types.ts'

// list: rows in one frame. grid: one card per item, side by side where the width allows. noKind: the word for the
// kind does not show; the icon still tells the kinds apart.
// scope is the effort the section belongs to; messages is the attribute of a part placed on its own.
const props = withDefaults(defineProps<{ items?: Deliverable[]; hideHeading?: boolean; L?: Record<string, string>; id?: string; heading?: string; layout?: 'list' | 'grid'; noKind?: boolean; scope?: string | null; messages?: boolean }>(), {
  items: () => [],
  hideHeading: false,
  L: () => ({}),
  id: '',
  heading: '',
  layout: 'list',
  noKind: false,
  scope: null,
  messages: undefined
})
const comments = useComments({ messages: () => props.messages })
const rowKeys = computed(() => itemKeys(props.items, deliverableCommentId))

const headingId = computed(() => props.id || 'h-deliverables')
const label = computed(() => props.heading || props.L.deliverables || '')

// A deliverable's kind picks its icon, the hue of the icon's tile and its word, so that the kinds tell apart at a
// glance. The words are the page's, so they come from L.
interface Kind { icon: IconNode; hue: number; label: string }
const KINDS: Record<string, Kind> = {
  artifact: { icon: appWindow, hue: 265, label: 'deliverableArtifact' },
  url: { icon: linkIcon, hue: 220, label: 'deliverableUrl' },
  file: { icon: fileIcon, hue: 60, label: 'deliverableFile' },
  sheet: { icon: table, hue: 145, label: 'deliverableSheet' },
  slides: { icon: presentation, hue: 35, label: 'deliverableSlides' },
  doc: { icon: fileText, hue: 250, label: 'deliverableDoc' },
  repo: { icon: gitBranch, hue: 0, label: 'deliverableRepo' },
  pr: { icon: gitPullRequest, hue: 300, label: 'deliverablePr' }
}
const ALIASES: Record<string, string> = {
  link: 'url',
  spreadsheet: 'sheet',
  presentation: 'slides',
  document: 'doc',
  repository: 'repo',
  'pull-request': 'pr',
  pullrequest: 'pr'
}
const FALLBACK: Kind = { icon: fileIcon, hue: 80, label: 'deliverableOther' }

function kindInfo (kind: string): Kind {
  const key = kind.toLowerCase()
  return KINDS[ALIASES[key] || key] || FALLBACK
}
function kindIcon (kind: string): IconNode { return kindInfo(kind).icon }
function kindText (kind: string): string {
  const info = kindInfo(kind)
  return props.L[info.label] || kind
}
// While the reader can write messages, a click on the item opens its message field, so the item's link is the icon after
// its name. Without messages the whole row is the link.
const linkRow = (item: Deliverable): boolean => Boolean(item.href) && !comments.canWrite.value
</script>
