<template>
  <h2 v-if="!hidden" :id="id" class="wk-heading" :class="tone === 'decision' ? 'text-decision' : ''"><span class="wk-heading-icon" aria-hidden="true"><Icon :node="icon" :size="16" /></span><span>{{ label }}</span></h2>
</template>

<script setup lang="ts">
import Icon from './Icon.vue'
import type { IconNode } from '../lib/types.ts'

// hidden: the section sits in a fold whose summary names it, so no heading is drawn.
withDefaults(defineProps<{ id: string; icon: IconNode; label?: string; tone?: 'muted' | 'decision'; hidden?: boolean }>(), { label: '', tone: 'muted', hidden: false })
</script>
