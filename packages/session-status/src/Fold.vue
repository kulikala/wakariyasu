<template>
  <details class="wk-fold" :open="open" @toggle="onToggle">
    <summary>{{ summary }}<span v-if="count !== undefined" class="wk-fold-count">{{ count }}</span></summary>
    <slot><RichText v-if="text" :text="text" /></slot>
  </details>
</template>

<script setup lang="ts">
import RichText from './RichText.vue'

withDefaults(defineProps<{ summary: string; open?: boolean; count?: number | string; text?: string }>(), {
  open: undefined,
  count: undefined,
  text: ''
})

const emit = defineEmits<{ toggle: [open: boolean] }>()

function onToggle (event: Event): void {
  emit('toggle', (event.currentTarget as HTMLDetailsElement).open)
}
</script>
