<template>
  <section v-if="text" class="flex flex-col gap-3" aria-labelledby="h-instruction">
    <SectionHeading id="h-instruction" :icon="cornerDownRight" :label="L.instruction" />
    <div class="max-w-[65ch] border-l-4 border-accent pl-4"><RichText :text="text" /></div>
  </section>
</template>

<script setup lang="ts">
import RichText from './RichText.vue'
import SectionHeading from './SectionHeading.vue'
import cornerDownRight from 'lucide/dist/esm/icons/corner-down-right.mjs'

withDefaults(defineProps<{ text?: string; L?: Record<string, string> }>(), { text: '', L: () => ({}) })
</script>
