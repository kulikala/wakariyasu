<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" :width="size" :height="size" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <component :is="tag" v-for="([tag, attrs], i) in node" :key="i" v-bind="attrs || {}" />
  </svg>
</template>

<script setup lang="ts">
import type { IconNode } from '../lib/types.ts'

withDefaults(defineProps<{ node?: IconNode; size?: number }>(), {
  node: () => [],
  size: 24
})
</script>
