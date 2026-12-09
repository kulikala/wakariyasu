<template>
  <section id="answer-sheet" class="flex scroll-mt-6 flex-col gap-2 rounded-2xl border border-dashed border-line bg-sunk p-5 md:p-7" aria-labelledby="answer-text-label">
    <label id="answer-text-label" for="answer-text" class="text-sm font-medium">{{ L.previewLabel }}</label>
    <textarea id="answer-text" ref="box" readonly :value="text" :rows="Math.min(18, text.split('\n').length + 1)" class="w-full resize-y rounded-xl border border-line bg-panel px-3 py-2 font-mono text-base leading-relaxed md:text-[13px] focus-visible:outline-2 focus-visible:outline-accent" @focus="select"></textarea>
    <p v-if="failed" class="text-sm text-problem" role="status">{{ L.copyFailed }}</p>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// The text the copy button copies, shown so that the user can select and copy it by hand when the copy fails.
withDefaults(defineProps<{ text?: string; failed?: boolean; L?: Record<string, string> }>(), { text: '', failed: false, L: () => ({}) })

const box = ref<HTMLTextAreaElement | null>(null)
const select = (): void => { box.value?.select() }
defineExpose({ select })
</script>
