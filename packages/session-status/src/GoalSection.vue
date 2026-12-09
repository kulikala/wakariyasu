<template>
  <section v-if="text" class="flex flex-col gap-3" aria-labelledby="h-goal">
    <SectionHeading id="h-goal" :icon="target" :label="L.goal" />
    <div class="max-w-[65ch] text-lg leading-relaxed"><RichText :text="text" /></div>
  </section>
</template>

<script setup lang="ts">
import RichText from './RichText.vue'
import SectionHeading from './SectionHeading.vue'
import target from 'lucide/dist/esm/icons/target.mjs'

withDefaults(defineProps<{ text?: string; L?: Record<string, string> }>(), { text: '', L: () => ({}) })
</script>
