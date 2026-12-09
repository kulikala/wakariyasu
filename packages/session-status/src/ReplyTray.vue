<template>
  <div class="tray fixed inset-x-0 bottom-0 z-20 border-t border-line bg-panel/95 backdrop-blur" :class="open ? 'is-open' : ''">
    <div class="gutter mx-auto flex max-w-5xl items-end gap-2 py-2.5 md:gap-3 md:py-3">
      <div v-if="decisions.length || noteCount" class="hidden h-10 shrink-0 items-center gap-3 md:flex">
        <div v-if="decisions.length" class="flex gap-1" aria-hidden="true">
          <button v-for="d in decisions" :key="d.number" type="button" tabindex="-1" class="size-2.5 cursor-pointer rounded-full" :class="answered(d) ? 'bg-accent' : 'bg-line'" @click="emit('jump', d.number)"></button>
        </div>
        <span class="text-sm whitespace-nowrap text-muted">{{ progressText }}</span>
      </div>
      <label for="overall" class="sr-only">{{ L.overallLabel }}</label>
      <textarea id="overall" v-model="overall" class="tray-input min-w-0 flex-1 resize-none rounded-xl border border-line bg-page px-3 py-2 text-base md:text-sm focus-visible:outline-2 focus-visible:outline-accent" :placeholder="L.overallPlaceholder" @focus="open = true" @blur="open = false"></textarea>
      <span v-if="decisions.length || noteCount" class="flex h-10 shrink-0 items-center gap-1.5 font-mono text-xs text-muted md:hidden" :aria-label="progressText">
        <span v-if="decisions.length">{{ decisions.filter(answered).length }}/{{ decisions.length }}</span>
        <span v-if="noteCount" class="flex items-center gap-0.5"><Icon :node="messageText" :size="12" />{{ noteCount }}</span>
      </span>
      <button type="button" class="flex size-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent text-sm font-medium text-accent-ink hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:w-auto md:px-4" :aria-label="copied ? L.copied : copyLabel" @click="emit('copy')">
        <div><Icon v-if="copied" :node="check" :size="16" /><Icon v-else :node="copy" :size="16" /></div>
        <span class="hidden md:inline">{{ copied ? L.copied : copyLabel }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Icon from './Icon.vue'
import check from 'lucide/dist/esm/icons/check.mjs'
import copy from 'lucide/dist/esm/icons/copy.mjs'
import messageText from 'lucide/dist/esm/icons/message-square-text.mjs'
import type { DecisionWithOptions } from './types.ts'

// The bar at the bottom of the page: progress, the message to the agent (v-model) and the copy button, which emits copy.
withDefaults(defineProps<{
  decisions?: DecisionWithOptions[]
  answered?: (d: DecisionWithOptions) => boolean
  noteCount?: number
  progressText?: string
  copyLabel?: string
  copied?: boolean
  L?: Record<string, string>
}>(), { decisions: () => [], answered: () => false, noteCount: 0, progressText: '', copyLabel: '', copied: false, L: () => ({}) })
const emit = defineEmits<{ jump: [decision: number]; copy: [] }>()
const overall = defineModel<string>({ default: '' })

// The message box grows while it has focus and returns to one line when focus leaves it.
const open = ref(false)
</script>
