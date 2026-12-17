<template>
  <section
    v-if="heading || hasContent"
    class="flex flex-col gap-3"
    :aria-labelledby="hideHeading ? undefined : headingId"
    :aria-label="hideHeading ? label : undefined"
  >
    <SectionHeading :id="headingId" :icon="note" :label="label" :hidden="hideHeading" />
    <div class="flex min-w-0 flex-col gap-3" :class="hasContent && heading ? 'wk-note-host' : ''" @click="hasContent && heading && comments.clickItem($event, sectionPlace(commentId || heading, heading, scope).key)">
    <div
      v-if="hasHtml"
      class="md-body flex min-w-0 flex-col gap-2.5 [&_img]:max-w-full text-[0.95rem] leading-relaxed [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-2 [&_blockquote]:my-0 [&_blockquote]:border-l-[3px] [&_blockquote]:border-line [&_blockquote]:pl-3 [&_blockquote]:text-muted [&_code]:rounded [&_code]:bg-sunk [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_h1]:my-0 [&_h1]:text-base [&_h1]:font-bold [&_h2]:my-0 [&_h2]:text-base [&_h2]:font-bold [&_h3]:my-0 [&_h3]:text-sm [&_h3]:font-semibold [&_h4]:my-0 [&_h4]:text-sm [&_h4]:font-semibold [&_h5]:my-0 [&_h5]:text-sm [&_h5]:font-semibold [&_h6]:my-0 [&_h6]:text-sm [&_h6]:font-semibold [&_li]:my-0.5 [&_ol]:my-0 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-0 [&_pre]:my-0 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-line [&_pre]:bg-sunk [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm [&_td]:border-t [&_td]:border-line [&_td]:px-3 [&_td]:py-2 [&_td]:align-top [&_th]:bg-sunk [&_th]:whitespace-nowrap [&_th]:px-3 [&_th]:py-[7px] [&_th]:text-left [&_th]:text-xs [&_th]:font-semibold [&_th]:text-muted [&_ul]:my-0 [&_ul]:list-disc [&_ul]:pl-5"
      v-html="html"
    />
    <div v-else-if="callouts.length" class="flex max-w-[72ch] flex-col gap-2">
      <Callout v-for="(item, i) in callouts" :key="i" :tone="item.tone" :text="item.text" :L="L" />
    </div>
    <CommentSpot v-if="hasContent && heading" :comments="comments" :place="sectionPlace(commentId || heading, heading, scope)" :L="L" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue'
import Callout from './Callout.vue'
import SectionHeading from '../ui/SectionHeading.vue'
import CommentSpot from '../answers/CommentSpot.vue'
import { useComments } from '../answers/useComments.ts'
import { sectionPlace } from '../answers/comments.ts'
import note from 'lucide/dist/esm/icons/notebook-text.mjs'
import { customBody } from '../lib/markdown.ts'
import type { Callout as CalloutData } from '../lib/types.ts'

const props = withDefaults(defineProps<{
  heading?: string
  icon?: string
  markdown?: string | string[]
  html?: string
  callout?: CalloutData
  id?: string
  hideHeading?: boolean
  L?: Record<string, string>
  // The section's id in the report, which names its message (the heading when it has none); the effort it belongs to;
  // and the messages attribute of a part placed on its own.
  commentId?: string
  scope?: string | null
  messages?: boolean
}>(), {
  heading: '',
  icon: '',
  markdown: undefined,
  html: '',
  callout: undefined,
  id: '',
  hideHeading: false,
  L: () => ({}),
  commentId: '',
  scope: null,
  messages: undefined
})
const comments = useComments({ messages: () => props.messages })

const uid = useId()
const headingId = computed(() => props.id || `h-custom-${uid}`)
const label = computed(() => props.heading)

const body = computed(() => customBody(props))
const html = computed(() => body.value.kind === 'markdown' || body.value.kind === 'html' ? body.value.html : '')
const hasHtml = computed(() => html.value !== '')
const callouts = computed(() => body.value.kind === 'callout' ? body.value.items : [])
const hasContent = computed(() => hasHtml.value || callouts.value.length > 0)
</script>
