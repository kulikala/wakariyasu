<template>
  <div class="hidden overflow-x-auto rounded-xl border border-line bg-panel md:block">
    <table class="w-full border-collapse text-left text-sm">
      <thead class="bg-sunk text-xs text-muted">
        <tr><th class="w-10 px-4 py-2.5 font-medium">{{ L.colNumber }}</th><th class="px-4 py-2.5 font-medium">{{ L.colTask }}</th><th class="w-64 px-4 py-2.5 font-medium">{{ L.colState }}</th><th class="px-4 py-2.5 font-medium">{{ L.colNotes }}</th></tr>
      </thead>
      <tbody>
        <tr v-for="(t, i) in tasks" :key="i" class="read-row border-t border-line align-top" :class="t.tone === 'cancel' ? 'text-muted' : ''">
          <td class="px-4 py-3 font-mono text-muted">{{ i + 1 }}</td>
          <td class="px-4 py-3 font-medium" :class="t.tone === 'cancel' ? 'line-through' : ''"><RichText :text="t.task" /></td>
          <td class="px-4 py-3"><StateChip :task="t" @jump="$emit('jump', $event)" /></td>
          <td class="min-w-0 px-4 py-3 text-muted"><RichText :text="t.notes" /></td>
        </tr>
      </tbody>
    </table>
  </div>
  <ol class="flex flex-col gap-2 md:hidden">
    <li v-for="(t, i) in tasks" :key="i" class="read-card flex flex-col gap-2 rounded-xl border border-line bg-panel p-4">
      <div class="flex items-start gap-3">
        <span class="font-mono text-sm text-muted">{{ i + 1 }}</span>
        <div class="min-w-0 flex-1 font-medium" :class="t.tone === 'cancel' ? 'text-muted line-through' : ''"><RichText :text="t.task" /></div>
      </div>
      <div><StateChip :task="t" @jump="$emit('jump', $event)" /></div>
      <div v-if="t.notes" class="text-sm text-muted"><RichText :text="t.notes" /></div>
    </li>
  </ol>
</template>

<script setup lang="ts">
import RichText from './RichText.vue'
import StateChip from './StateChip.vue'
import type { MappedTask } from './states.ts'

withDefaults(defineProps<{ tasks?: MappedTask[]; L?: Record<string, string> }>(), {
  tasks: () => [],
  L: () => ({})
})
defineEmits<{ jump: [decision: number] }>()
</script>
