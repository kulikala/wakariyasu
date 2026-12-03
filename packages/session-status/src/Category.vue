<template>
  <span class="cat-tag inline-flex max-w-full items-center rounded-md px-1.5 py-0.5 text-[11px] font-medium leading-tight" :style="{ '--cat-h': hue }">{{ name }}</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ name: string }>()

// The same name gets the same hue on every page, so a category is recognised by its colour.
const hue = computed(() => {
  let h = 2166136261
  for (const ch of props.name) h = Math.imul(h ^ (ch.codePointAt(0) as number), 16777619)
  return (h >>> 0) % 360
})
</script>
