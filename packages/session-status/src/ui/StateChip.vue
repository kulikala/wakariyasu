<template>
  <button v-if="task.decision" type="button" class="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium hover:underline focus-visible:outline-2 focus-visible:outline-accent" :class="tone.chip" @click="$emit('jump', task.decision)"><span>{{ task.emoji }}</span><span>{{ task.stateLabel }}</span></button>
  <span v-else class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium" :class="tone.chip"><span>{{ task.emoji }}</span><span>{{ task.stateLabel }}</span></span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { TONES } from '../lib/states.ts'
import type { MappedTask } from '../lib/states.ts'

const props = defineProps<{ task: MappedTask }>()
defineEmits<{ jump: [decision: number] }>()

const tone = computed(() => TONES[props.task.tone])
</script>
