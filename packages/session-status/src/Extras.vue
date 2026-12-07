<template>
  <section v-for="(s, i) in sections" :key="i" class="flex flex-col gap-3" :aria-labelledby="'h-extra-' + place + '-' + i">
    <h2 :id="'h-extra-' + place + '-' + i" class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted"><div><Icon :node="notebookText" :size="16" /></div><span>{{ s.heading }}</span></h2>
    <div class="max-w-[65ch]"><RichText :text="s.text" /></div>
  </section>
</template>

<script setup lang="ts">
import RichText from './RichText.vue'
import Icon from './Icon.vue'
import notebookText from 'lucide/dist/esm/icons/notebook-text.mjs'
import type { ExtraSection } from './types.ts'

withDefaults(defineProps<{ sections?: ExtraSection[]; place: string }>(), { sections: () => [] })
</script>
