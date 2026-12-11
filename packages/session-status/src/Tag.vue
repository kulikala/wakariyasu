<template>
  <span v-if="kind === 'effort'" class="wk-tag cat-tag inline-flex max-w-full items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium leading-tight" :style="{ '--cat-h': hueValue }" data-kind="effort">
    <span class="size-1.5 flex-none rounded-full bg-current opacity-70" aria-hidden="true"></span>
    <span class="truncate">{{ name }}</span>
  </span>
  <span v-else class="wk-tag inline-flex max-w-full items-center rounded-md bg-sunk px-1.5 py-0.5 text-[11px] font-medium leading-tight text-muted" data-kind="plain">
    <span class="truncate">{{ name }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ name: string; kind?: 'effort' | 'plain'; hue?: number }>(), { kind: 'plain' })

// An effort tag carries the effort's color; without one, the same name always gets the same hue.
const fallbackHue = computed(() => {
  let h = 2166136261
  for (const ch of props.name) h = Math.imul(h ^ (ch.codePointAt(0) as number), 16777619)
  return (h >>> 0) % 360
})
const hueValue = computed(() => props.hue ?? fallbackHue.value)
</script>
