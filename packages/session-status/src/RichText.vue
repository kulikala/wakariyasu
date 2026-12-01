<template>
  <div class="flex flex-col gap-2">
    <template v-for="(b, i) in blocks" :key="i">
      <ul v-if="b.kind === 'ul'" class="flex list-disc flex-col gap-1 pl-5">
        <li v-for="(line, j) in b.lines" :key="j" class="read"><template v-for="(p, k) in line" :key="k"><code v-if="p.code" class="rounded bg-sunk px-1 py-0.5 font-mono text-[0.9em]">{{ p.text }}</code><a v-else-if="p.url" :href="p.url" target="_blank" rel="noopener noreferrer" class="text-accent underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-accent">{{ p.text }}</a><template v-else>{{ p.text }}</template></template></li>
      </ul>
      <p v-else class="read"><template v-for="(line, j) in b.lines" :key="j"><br v-if="j"><template v-for="(p, k) in line" :key="k"><code v-if="p.code" class="rounded bg-sunk px-1 py-0.5 font-mono text-[0.9em]">{{ p.text }}</code><a v-else-if="p.url" :href="p.url" target="_blank" rel="noopener noreferrer" class="text-accent underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-accent">{{ p.text }}</a><template v-else>{{ p.text }}</template></template></template></p>
    </template>
  </div>
</template>

<script>
import { computed } from 'vue'
import { toBlocks } from './blocks.js'

export default {
  name: 'RichText',
  props: { text: String },
  setup (props) {
    return { blocks: computed(() => toBlocks(props.text)) }
  }
}
</script>
