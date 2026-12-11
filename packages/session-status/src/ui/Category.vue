<template>
  <Tag kind="effort" :name="name" :hue="hue" />
</template>

<script setup lang="ts">
import Tag from './Tag.vue'

// A name in the color of an effort. Without a hue, the same name gets the same hue on every page.
defineProps<{ name: string; hue?: number }>()
</script>
