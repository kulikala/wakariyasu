<template>
  <details id="answer-sheet" class="wk-fold wk-sheet scroll-mt-6" :open="open" @toggle="onToggle">
    <summary>
      <span>{{ L.previewLabel }}</span>
      <span v-if="countText" class="wk-fold-count">{{ countText }}</span>
    </summary>
    <div class="flex flex-col gap-2">
      <label class="sr-only" for="answer-text">{{ L.previewLabel }}</label>
      <textarea id="answer-text" ref="box" readonly :value="text" :rows="Math.min(18, text.split('\n').length + 1)" class="w-full resize-y rounded-xl border border-line bg-panel px-3 py-2 font-mono text-base leading-relaxed md:text-[13px] focus-visible:outline-2 focus-visible:outline-accent" @focus="select"></textarea>
      <p v-if="failed" class="text-sm text-problem" role="status">{{ L.copyFailed }}</p>
    </div>
  </details>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// The text the copy button copies, folded so that it does not stand open on the page (I-26). The parent opens it when
// the copy fails, and this component selects the whole text then.
withDefaults(defineProps<{
  text?: string
  failed?: boolean
  // Whether the fold is open. The page opens it on a failed copy and on the tray's "view the text".
  open?: boolean
  countText?: string
  L?: Record<string, string>
}>(), { text: '', failed: false, open: false, countText: '', L: () => ({}) })
const emit = defineEmits<{ toggle: [open: boolean] }>()

const box = ref<HTMLTextAreaElement | null>(null)
const select = (): void => { box.value?.select() }
function onToggle (event: Event): void {
  emit('toggle', (event.target as HTMLDetailsElement).open)
}
defineExpose({ select })
</script>
