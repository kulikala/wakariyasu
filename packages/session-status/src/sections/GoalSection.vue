<template>
  <section v-if="text" class="flex flex-col gap-3" :aria-labelledby="hideHeading ? undefined : headingId" :aria-label="hideHeading ? label : undefined">
    <SectionHeading :id="headingId" :icon="target" :label="label" :hidden="hideHeading" />
    <div class="max-w-[65ch] text-lg leading-relaxed"><RichText :text="text" /></div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import RichText from '../ui/RichText.vue'
import SectionHeading from '../ui/SectionHeading.vue'
import target from 'lucide/dist/esm/icons/target.mjs'

const props = withDefaults(defineProps<{ text?: string; L?: Record<string, string>; hideHeading?: boolean; id?: string; heading?: string }>(), {
  text: '', L: () => ({}), hideHeading: false, id: '', heading: ''
})

const headingId = computed(() => props.id || 'h-goal')
const label = computed(() => props.heading || props.L.goal || '')
</script>
