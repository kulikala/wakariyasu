<template>
  <span v-if="picked" class="read inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
    <DateChip :date="picked.date" :today="today" :L="L" />
    <span class="min-w-0 break-words">{{ picked.text }}</span>
    <a
      v-if="rest > 0"
      class="whitespace-nowrap text-xs text-muted underline underline-offset-2 hover:text-accent hover:no-underline focus-visible:outline-2 focus-visible:outline-accent"
      :href="moreHref ? '#' + moreHref : undefined"
      @click.stop
    >{{ fill(L.effortDueMore || '{n}', { n: rest }) }}</a>
  </span>
  <span v-else class="text-sm text-muted">{{ L.effortDueNone }}</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import DateChip from '../ui/DateChip.vue'
import { fill } from '../lib/blocks.ts'
import { pickHeadingDeadline } from '../lib/deadlines.ts'
import type { Deadline } from '../lib/types.ts'

// The one deadline an effort shows in its heading and in the efforts index (I-30): the oldest one that has passed, or
// else the next one, with the number of the rest as a link to the effort's deadlines section.
// The props are those of EffortDeadlineSlot; `moreHref` is the id of that section, without "#".
const props = withDefaults(defineProps<{ items: Deadline[]; moreHref?: string; L?: Record<string, string>; today?: string }>(), {
  moreHref: undefined,
  L: () => ({}),
  today: ''
})

const picked = computed(() => pickHeadingDeadline(props.items, props.today || undefined))
const rest = computed(() => props.items.length - (picked.value ? 1 : 0))
</script>
