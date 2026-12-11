<template>
  <section v-if="status && status.length" class="flex flex-col gap-3" :aria-labelledby="hideHeading ? undefined : headingId" :aria-label="hideHeading ? label : undefined">
    <SectionHeading :id="headingId" :icon="activity" :label="label" :hidden="hideHeading" />
    <Status :status="status" :L="L" :layout="layout" />
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Status from './Status.vue'
import SectionHeading from '../ui/SectionHeading.vue'
import activity from 'lucide/dist/esm/icons/activity.mjs'
import type { StatusItem } from '../lib/types.ts'
import type { StatusEntry } from '../lib/types.ts'

const props = withDefaults(defineProps<{ status?: string | (StatusItem | StatusEntry)[]; L?: Record<string, string>; hideHeading?: boolean; id?: string; heading?: string; layout?: 'timeline' | 'grid' }>(), {
  status: '', L: () => ({}), hideHeading: false, id: '', heading: '', layout: 'timeline'
})

const headingId = computed(() => props.id || 'h-status')
const label = computed(() => props.heading || props.L.status || '')
</script>
