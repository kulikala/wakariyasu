<template>
  <section v-if="status && status.length" class="flex flex-col gap-3" aria-labelledby="h-status">
    <SectionHeading id="h-status" :icon="activity" :label="L.status" />
    <Status :status="status" :L="L" />
  </section>
</template>

<script setup lang="ts">
import Status from './Status.vue'
import SectionHeading from './SectionHeading.vue'
import activity from 'lucide/dist/esm/icons/activity.mjs'
import type { StatusItem } from './types.ts'

withDefaults(defineProps<{ status?: string | StatusItem[]; L?: Record<string, string> }>(), { status: '', L: () => ({}) })
</script>
