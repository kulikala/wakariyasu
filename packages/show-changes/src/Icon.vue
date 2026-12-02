<script setup lang="ts">
type IconNode = [string, Record<string, string>?]

withDefaults(defineProps<{ node?: IconNode[]; size?: number }>(), {
  node: () => [],
  size: 24
})
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" :width="size" :height="size" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <component v-for="(child, i) in node" :is="child[0]" v-bind="child[1] || {}" :key="i" />
  </svg>
</template>
