<template>
  <span class="inline-block w-5 shrink-0 rounded text-center font-mono text-xs font-bold" :class="colors[status[0]] || 'bg-pink-100 text-pink-800'" :title="labels[status[0]]" :aria-label="labels[status[0]]">{{ status[0] }}</span>
</template>

<script setup lang="ts">
import { T } from './labels.ts'

defineProps<{ status: string }>()

const labels: Record<string, string> = Object.fromEntries('AMDRCTUXB'.split('').map(code => [code, T('status' + code)]))
const colors: Record<string, string> = { A: 'bg-emerald-100 text-emerald-800', M: 'bg-blue-100 text-blue-800', D: 'bg-rose-100 text-rose-800', R: 'bg-amber-100 text-amber-800', C: 'bg-purple-100 text-purple-800', T: 'bg-orange-100 text-orange-800' }
</script>
