<template>
  <div class="flex flex-col gap-2">
    <template v-for="(b, i) in blocks" :key="i">
      <component :is="b.kind" v-if="b.kind !== 'p'" class="flex flex-col gap-1 pl-5" :class="b.kind === 'ul' ? 'list-disc' : 'list-decimal'">
        <li v-for="(line, j) in b.lines" :key="j" class="read"><Inline :parts="line" /></li>
      </component>
      <p v-else class="read"><template v-for="(line, j) in b.lines" :key="j"><br v-if="j"><Inline :parts="line" /></template></p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, h, type FunctionalComponent } from 'vue'
import { toBlocks, type TextPart } from '../lib/blocks.ts'

const props = defineProps<{ text?: string }>()

const blocks = computed(() => toBlocks(props.text))

const LINK = 'text-accent underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-accent'
const CODE = 'rounded bg-sunk px-1 py-0.5 font-mono text-[0.9em]'
const part = (p: TextPart) => {
  const node = p.code
    ? h('code', { class: CODE }, p.text)
    : p.url
      ? h('a', { href: p.url, target: '_blank', rel: 'noopener noreferrer', class: LINK }, p.text)
      : p.text
  return p.bold ? h('strong', { class: 'font-bold' }, [node]) : node
}
const Inline: FunctionalComponent<{ parts: TextPart[] }> = ({ parts }) => parts.map(part)
Inline.props = ['parts']
</script>
