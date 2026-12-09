<template>
  <h2 :id="id" class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em]" :class="tone === 'decision' ? 'text-decision' : 'text-muted'"><div><Icon :node="icon" :size="16" /></div><span>{{ label }}</span></h2>
</template>

<script setup lang="ts">
import Icon from './Icon.vue'
import type { IconNode } from './types.ts'

withDefaults(defineProps<{ id: string; icon: IconNode; label?: string; tone?: 'muted' | 'decision' }>(), { label: '', tone: 'muted' })
</script>
