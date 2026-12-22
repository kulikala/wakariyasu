<template>
  <div ref="root" class="tray fixed inset-x-0 bottom-0 z-20 border-t border-line bg-panel/95 backdrop-blur" role="region" :aria-label="L.overallLabel">
    <div class="gutter mx-auto flex max-w-5xl flex-col gap-2 py-2.5 md:py-3">
      <div class="tray-top flex min-w-0 flex-col gap-2">
        <slot name="exchange" :count="countText" />
        <span v-if="countText" class="tray-count-alone text-xs text-muted md:hidden" role="status">{{ countText }}</span>
      </div>
      <p v-for="notice in notices" :key="notice" class="text-sm text-problem" role="status">{{ notice }}</p>
      <p v-if="sendNotice" class="text-sm" :class="sendNoticeDone ? 'text-done' : 'text-muted'" role="status">{{ sendNotice }}</p>
      <div class="flex min-w-0 flex-col gap-2 md:flex-row md:items-end md:gap-3">
        <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 md:h-10 md:shrink-0 md:flex-nowrap" :class="countText ? 'max-md:hidden' : ''">
          <span v-if="countText" class="wk-tray-count text-xs text-muted max-md:hidden md:text-sm md:whitespace-nowrap" role="status">{{ countText }}</span>
          <span v-else-if="progressText" class="text-xs whitespace-nowrap text-muted md:text-sm">{{ progressText }}</span>
        </div>
        <div class="flex min-w-0 items-end gap-2 md:flex-1">
          <label for="overall" class="sr-only">{{ L.overallLabel }}</label>
          <textarea id="overall" ref="box" :value="model" rows="1" class="tray-input min-w-0 flex-1 resize-none rounded-xl border border-line bg-page px-3 py-2 text-base md:text-sm focus-visible:outline-2 focus-visible:outline-accent" :placeholder="L.overallPlaceholder" @input="onInput" @focus="fit"></textarea>
          <button v-if="sendMode" type="button" class="flex size-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent text-sm font-medium text-accent-ink hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-60 md:w-auto md:px-4" :disabled="sending" :aria-busy="sending || undefined" :aria-label="sendLabel" @click="onSend">
            <span class="flex"><Icon v-if="sending" :node="loader" :size="16" class="motion-safe:animate-spin" /><Icon v-else-if="sent" :node="check" :size="16" /><Icon v-else :node="send" :size="16" /></span>
            <span class="hidden md:inline">{{ sendLabel }}</span>
          </button>
          <button v-else type="button" class="flex size-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent text-sm font-medium text-accent-ink hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:w-auto md:px-4" :aria-label="copied ? L.copied : copyLabel" @click="onCopy">
            <span class="flex"><Icon v-if="copied" :node="check" :size="16" /><Icon v-else :node="copy" :size="16" /></span>
            <span class="hidden md:inline">{{ copied ? L.copied : copyLabel }}</span>
          </button>
          <span class="sr-only" role="status">{{ announcement }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Icon from '../ui/Icon.vue'
import check from 'lucide/dist/esm/icons/check.mjs'
import copy from 'lucide/dist/esm/icons/copy.mjs'
import send from 'lucide/dist/esm/icons/send.mjs'
import loader from 'lucide/dist/esm/icons/loader-circle.mjs'
import type { DecisionWithOptions } from '../lib/types.ts'

// The bar at the bottom of the page: how many decisions are answered, the message to the agent, and the button that copies the answers or, where a session can receive them, sends them. It shows what you pass and copies nothing itself.
const props = withDefaults(defineProps<{
  // Kept for the page that still passes them; the new page passes countText and viewLabel instead.
  decisions?: DecisionWithOptions[]
  answered?: (d: DecisionWithOptions) => boolean
  noteCount?: number
  progressText?: string
  copyLabel?: string
  copied?: boolean
  // How many of the page's decisions are answered, as one line.
  countText?: string
  // The lines the store asks the tray to show (D-4).
  notices?: string[]
  L?: Record<string, string>
  // True while a session can receive the answers on an artifact host (see send.ts): the bar then shows the send button
  // in place of the copy button.
  sendMode?: boolean
  sending?: boolean
  sent?: boolean
  // How the send stands while it is not a problem: waiting for the session, or taken by it (sendNoticeDone).
  sendNotice?: string
  sendNoticeDone?: boolean
}>(), { sendNotice: '', sendNoticeDone: false, decisions: () => [], answered: () => false, noteCount: 0, progressText: '', copyLabel: '', copied: false, countText: '', notices: () => [], L: () => ({}), sendMode: false, sending: false, sent: false })

// VoiceOver skips a status message identical to the one before it, even after the region was emptied, so every other
// announcement carries a no-break space that is not read aloud.
const announcement = ref('')
let repeat = false
function announce (text: string): void {
  repeat = !repeat
  announcement.value = text + (repeat ? '' : '\u00A0')
}
watch(() => props.copied, now => { if (now) announce(props.L.copied ?? ''); else announcement.value = '' })
// While the comment is on its way the button says so; the sending word is announced too.
const sendLabel = computed(() => props.sending ? (props.L.sending ?? props.L.send) : props.sent ? props.L.sent : props.L.send)
watch(() => props.sending, now => { if (now) announce(props.L.sending ?? '') })
watch(() => props.sent, now => { if (now) announce(props.L.sent ?? ''); else announcement.value = '' })
const emit = defineEmits<{ jump: [decision: number]; copy: []; send: [] }>()
const model = defineModel<string>({ default: '' })

const root = ref<HTMLElement | null>(null)
const box = ref<HTMLTextAreaElement | null>(null)
let observer: ResizeObserver | undefined

// The message box grows with what is written, up to about half the height of the screen, and scrolls beyond (I-27).
function fit (): void {
  const el = box.value
  if (!el) return
  el.style.height = 'auto'
  const limit = Math.max(80, Math.round((globalThis.innerHeight || 800) * 0.5))
  el.style.height = Math.min(el.scrollHeight + 2, limit) + 'px'
}

// Copying hands the text over, so the box goes back to one line; the text stays, and the box grows again when the
// user returns to it.
function shrink (): void {
  const el = box.value
  if (!el) return
  el.blur()
  el.style.height = ''
  el.scrollTop = 0
}

function onCopy (): void {
  shrink()
  emit('copy')
}

function onSend (): void {
  shrink()
  emit('send')
}

function onInput (event: Event): void {
  const el = event.target as HTMLTextAreaElement
  model.value = el.value
  fit()
}

// The page keeps room below its last section for the bar, however tall the bar gets (I-27).
function reserve (): void {
  if (typeof document === 'undefined' || !root.value) return
  document.documentElement.style.setProperty('--wk-tray-height', root.value.offsetHeight + 'px')
}

watch(model, () => { nextTick(() => { if (box.value && globalThis.document?.activeElement === box.value) fit() }) }, { flush: 'post' })

onMounted(() => {
  fit()
  reserve()
  if (typeof ResizeObserver !== 'undefined' && root.value) {
    observer = new ResizeObserver(reserve)
    observer.observe(root.value)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
  if (typeof document !== 'undefined') document.documentElement.style.removeProperty('--wk-tray-height')
})
</script>

