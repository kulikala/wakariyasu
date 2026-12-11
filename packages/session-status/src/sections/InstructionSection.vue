<template>
  <section v-if="text" class="flex flex-col gap-3" :aria-labelledby="hideHeading ? undefined : headingId" :aria-label="hideHeading ? label : undefined">
    <SectionHeading :id="headingId" :icon="cornerDownRight" :label="label" :hidden="hideHeading" />
    <div class="max-w-[65ch] border-l-4 border-accent pl-4"><RichText :text="text" /></div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import RichText from '../ui/RichText.vue'
import SectionHeading from '../ui/SectionHeading.vue'
import cornerDownRight from 'lucide/dist/esm/icons/corner-down-right.mjs'

const props = withDefaults(defineProps<{ text?: string; L?: Record<string, string>; hideHeading?: boolean; id?: string; heading?: string }>(), {
  text: '', L: () => ({}), hideHeading: false, id: '', heading: ''
})

const headingId = computed(() => props.id || 'h-instruction')
const label = computed(() => props.heading || props.L.instruction || '')
</script>
