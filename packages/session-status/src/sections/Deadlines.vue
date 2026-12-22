<template>
  <section v-if="all.length" class="flex flex-col gap-3" :aria-labelledby="hideHeading ? undefined : headingId" :aria-label="hideHeading ? label : undefined">
    <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <SectionHeading :id="headingId" :icon="calendar" :label="label" :hidden="hideHeading" />
      <div v-if="offered.length > 1" class="ml-auto inline-flex w-fit overflow-hidden rounded-lg border border-line" role="group" :aria-label="L.deadlineViews">
        <button
          v-for="v in offered"
          :key="v"
          type="button"
          class="border-0 border-l border-line px-3.5 py-1 text-[0.85rem] first:border-l-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
          :class="current === v ? 'cursor-default bg-accent text-accent-ink' : 'cursor-pointer bg-panel text-ink hover:bg-sunk'"
          :aria-pressed="current === v"
          :data-view="v"
          @click="current = v"
        >{{ viewLabel(v) }}</button>
      </div>
    </div>

    <div v-if="current === 'board'" class="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))]" data-view-body="board">
      <div
        v-for="g in groups"
        :key="g.bucket"
        class="flex min-w-0 flex-col gap-2 rounded-xl border px-3.5 py-3"
        :class="g.bucket === 'past' ? 'border-[color-mix(in_oklab,var(--color-problem)_45%,var(--color-line))] bg-[color-mix(in_oklab,var(--color-problem-soft)_55%,var(--color-panel))]' : 'border-line bg-panel'"
        :data-bucket="g.bucket"
      >
        <h3 class="m-0 flex items-baseline justify-between gap-2 text-[0.9rem] font-bold">
          <span>{{ bucketLabel(g.bucket) }}</span><span class="text-xs font-normal text-muted">{{ countText(g.items.length) }}</span>
        </h3>
        <div class="flex flex-col">
          <div v-for="(item, i) in g.items" :key="g.keys[i]" class="wk-note-host read-card -mx-1.5 grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-2.5 gap-y-1 rounded-md border-t border-dashed border-line px-1.5 py-1.5 text-[0.9rem] first:border-t-0 hover:bg-[color-mix(in_oklab,var(--color-accent)_6%,transparent)]" :class="[comments.canWrite.value ? 'cursor-pointer' : '', comments.isOpen(placeOf(item).key) ? 'is-open' : '']" @click="comments.clickItem($event, placeOf(item).key)">
            <DateChip :date="item.date" :today="todayValue" :L="L" />
            <span class="min-w-0 break-words font-semibold">{{ item.text }}</span>
            <div v-if="item.notes" class="col-start-2 text-[0.84rem] leading-relaxed text-muted">
              <Fold v-if="isFoldedText(item.notes)" :summary="item.notes.summary" :text="item.notes.text" />
              <RichText v-else :text="item.notes" />
            </div>
            <span v-if="severalEfforts && effortName(item)" class="col-start-2 flex items-center gap-1.5 text-xs text-muted">
              <span class="inline-block size-2.5 flex-none rounded-[3px]" :style="{ background: effortSwatch(item) }" aria-hidden="true"></span><span>{{ effortLabel(item) }}</span>
            </span>
            <div v-if="comments.canWrite.value" class="col-start-2 flex flex-col items-start gap-1.5">
              <CommentButton :comments="comments" :at="placeOf(item).key" :controls="fieldId('board', g.bucket, i)" :item-label="item.text" :L="L" />
              <CommentField class="w-full" :comments="comments" :at="placeOf(item).key" :id="fieldId('board', g.bucket, i)" :label="fill(L.messageLabel || '{item}', { item: item.text })" :placeholder="L.messagePlaceholder" :L="L" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="current === 'list'" class="overflow-x-auto rounded-xl border border-line bg-panel focus-visible:outline-2 focus-visible:outline-accent" tabindex="0" role="region" :aria-label="label || undefined" data-view-body="list">
      <table class="w-full border-collapse text-left text-[0.9rem]" :class="severalEfforts ? 'min-w-[36rem]' : 'min-w-[22rem]'">
        <thead>
          <tr class="bg-sunk text-[0.72rem] text-muted">
            <th scope="col" class="w-px whitespace-nowrap px-3 py-2 font-semibold">{{ L.deadlineColDate }}</th>
            <th scope="col" class="px-3 py-2 font-semibold">{{ L.deadlineColText }}</th>
            <th v-if="severalEfforts" scope="col" class="w-px whitespace-nowrap px-3 py-2 font-semibold">{{ L.deadlineColEffort }}</th>
          </tr>
        </thead>
        <tbody v-for="g in groups" :key="g.bucket" :data-bucket="g.bucket">
          <tr>
            <th scope="colgroup" :colspan="severalEfforts ? 3 : 2" class="border-t border-line bg-[color-mix(in_oklab,var(--color-sunk)_60%,var(--color-panel))] px-3 py-1 text-[0.75rem] font-bold tracking-[0.08em]" :class="g.bucket === 'past' ? 'text-problem' : 'text-muted'">{{ fill(L.deadlineGroup || '{bucket} ({n})', { bucket: bucketLabel(g.bucket), n: g.items.length }) }}</th>
          </tr>
          <tr v-for="(item, i) in g.items" :key="g.keys[i]" class="wk-note-host read-row border-t border-line align-top hover:bg-[color-mix(in_oklab,var(--color-accent)_6%,transparent)]" :class="comments.isOpen(placeOf(item).key) ? 'is-open' : ''" @click="comments.clickItem($event, placeOf(item).key)">
            <td class="whitespace-nowrap px-3 py-2" :class="g.bucket === 'past' ? 'shadow-[inset_3px_0_0_var(--color-problem)]' : ''"><DateChip :date="item.date" :today="todayValue" :L="L" /></td>
            <td class="min-w-[14rem] px-3 py-2">
              <div class="flex flex-col items-start gap-1">
                <span class="block break-words font-semibold">{{ item.text }}</span>
                <div v-if="item.notes" class="w-full text-[0.84rem] leading-relaxed text-muted">
                  <Fold v-if="isFoldedText(item.notes)" :summary="item.notes.summary" :text="item.notes.text" />
                  <RichText v-else :text="item.notes" />
                </div>
                <CommentButton :comments="comments" :at="placeOf(item).key" :controls="fieldId('list', g.bucket, i)" :item-label="item.text" :L="L" />
                <CommentField class="w-full" :comments="comments" :at="placeOf(item).key" :id="fieldId('list', g.bucket, i)" :label="fill(L.messageLabel || '{item}', { item: item.text })" :placeholder="L.messagePlaceholder" :L="L" />
              </div>
            </td>
            <td v-if="severalEfforts" class="whitespace-nowrap px-3 py-2"><span v-if="effortName(item)" class="inline-flex items-center gap-1.5"><span class="inline-block size-2.5 flex-none rounded-[3px]" :style="{ background: effortSwatch(item) }" aria-hidden="true"></span><span>{{ effortLabel(item) }}</span></span></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else data-view-body="timeline" class="flex flex-col gap-2">
      <ul v-if="!noLegend" class="m-0 flex list-none flex-wrap items-center gap-x-[18px] gap-y-1.5 p-0 text-[0.78rem] text-muted" :aria-label="L.deadlineLegend">
        <li class="flex items-center gap-1.5"><i class="inline-block size-2.5 flex-none rotate-45 bg-accent" aria-hidden="true"></i>{{ L.deadlineLegendMark }}</li>
        <li class="flex items-center gap-1.5"><i class="inline-block h-1.5 w-[22px] flex-none rounded-full bg-accent opacity-45" aria-hidden="true"></i>{{ L.deadlineLegendBand }}</li>
        <li class="flex items-center gap-1.5"><i class="inline-block h-1.5 w-[22px] flex-none rounded-full bg-problem opacity-40" aria-hidden="true"></i>{{ L.deadlineLegendOver }}</li>
        <li class="flex items-center gap-1.5"><i class="inline-block h-3.5 w-3 flex-none border-2 border-accent bg-[color-mix(in_oklab,var(--color-accent)_10%,transparent)]" aria-hidden="true"></i>{{ L.deadlineLegendToday }}</li>
        <li class="flex items-center gap-1.5"><i class="inline-block h-3.5 w-3 flex-none bg-sunk" aria-hidden="true"></i>{{ L.deadlineLegendWeekend }}</li>
      </ul>
      <div ref="scroller" class="wk-tl overflow-x-auto overscroll-x-contain rounded-xl border border-line bg-panel focus-visible:outline-2 focus-visible:outline-accent" :class="severalEfforts ? '' : 'wk-tl-single'" tabindex="0" :aria-label="label">
        <div class="relative" :style="{ width: `calc(var(--wk-tl-name) + ${trackWidth}px)` }">
          <!-- header: months, then days; today is marked -->
          <div class="relative flex h-[58px] border-b border-line">
            <div class="wk-tl-name wk-tl-head-name sticky left-0 z-[3] flex flex-none items-end border-r border-line bg-panel pb-2 pl-3.5 text-[0.72rem] font-medium text-muted">{{ severalEfforts ? L.deadlineColEffort : '' }}</div>
            <div class="relative flex-none" :style="{ width: trackWidth + 'px' }">
              <span v-for="m in months" :key="m.from" class="absolute top-1 h-4 border-l border-line pl-1.5 text-[0.72rem] font-bold text-muted" :style="{ left: m.from * COL + 'px', width: m.len * COL + 'px' }">{{ monthLabel(m.month) }}</span>
              <span
                v-for="(day, i) in range.days"
                :key="day"
                class="absolute bottom-0 flex h-9 flex-col items-center justify-center leading-[1.1] tabular-nums"
                :class="day === todayValue ? 'rounded-t-lg bg-accent text-accent-ink' : weekend(day) ? 'text-muted' : ''"
                :style="{ left: i * COL + 'px', width: COL + 'px' }"
                :data-today="day === todayValue ? '' : undefined"
              >
                <b class="text-[0.82rem] font-semibold">{{ dayNumber(day) }}</b>
                <small class="text-[0.65rem]" :class="day === todayValue ? 'font-bold' : 'text-muted'">{{ day === todayValue ? L.dateToday : weekdayLabel(day) }}</small>
              </span>
            </div>
          </div>
          <!-- one lane per effort -->
          <div v-for="lane in lanes" :key="lane.effort" class="read-row group/lane relative flex border-b border-line last:border-b-0" :style="{ height: laneHeight(lane) + 'px', '--wk-lane-hue': laneHue(lane.effort) }">
            <div class="wk-tl-name sticky left-0 z-[3] flex flex-none items-start gap-1.5 border-r border-line bg-panel pt-3.5 pr-2.5 pl-3.5 text-[0.82rem] font-semibold leading-snug group-hover/lane:bg-[color-mix(in_oklab,var(--color-accent)_8%,var(--color-panel))]">
              <span class="mt-[0.3em] inline-block size-2.5 flex-none rounded-[3px]" :style="{ background: `oklch(0.6 0.13 ${laneHue(lane.effort)})` }" aria-hidden="true"></span>
              <span v-if="laneEffort(lane.effort)?.emoji" aria-hidden="true">{{ laneEffort(lane.effort)?.emoji }}</span>
              <span class="wk-tl-lane-name min-w-0" :title="laneName(lane.effort)">{{ laneName(lane.effort) }}</span>
            </div>
            <div class="relative flex-none" :style="{ width: trackWidth + 'px' }">
              <span
                v-for="(day, i) in range.days"
                :key="day"
                class="absolute inset-y-0"
                :class="day === todayValue ? 'border-x-2 border-accent bg-[color-mix(in_oklab,var(--color-accent)_10%,transparent)]' : weekend(day) ? 'bg-[color-mix(in_oklab,var(--color-sunk)_70%,transparent)]' : ''"
                :style="{ left: i * COL + 'px', width: COL + 'px' }"
                aria-hidden="true"
              ></span>
              <template v-for="(c, ci) in lane.cards" :key="ci">
                <span
                  v-if="c.over !== 0"
                  class="absolute h-1.5 rounded-[3px]"
                  :class="c.over < 0 ? 'bg-problem opacity-35' : 'opacity-55'"
                  :style="bandStyle(c)"
                  :data-band="c.over < 0 ? 'over' : 'ahead'"
                  aria-hidden="true"
                ></span>
                <span class="wk-tl-mark absolute z-[1] size-3.5 border-2 border-panel" :class="c.over < 0 ? 'is-over' : ''" :style="markStyle(c)" aria-hidden="true"></span>
                <div class="wk-tl-card read-card absolute z-[2] flex flex-col whitespace-nowrap rounded-lg border border-l-[3px] px-2.5 py-1 text-[0.78rem] leading-[1.35]" :class="c.over < 0 ? 'is-over' : ''" :style="cardStyle(c)">
                  <span class="flex gap-2 text-[0.7rem] tabular-nums text-muted">{{ shortDate(c.item.date) }}<b class="wk-tl-when font-semibold">{{ relative(c.over) }}</b></span>
                  <span class="overflow-hidden text-ellipsis font-semibold" :title="c.item.notes ? c.item.text + '\n' + plainNotes(c.item.notes) : undefined">{{ c.item.text }}</span>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId, watch } from 'vue'
import DateChip from '../ui/DateChip.vue'
import Fold from '../ui/Fold.vue'
import RichText from '../ui/RichText.vue'
import CommentButton from '../answers/CommentButton.vue'
import CommentField from '../answers/CommentField.vue'
import { useComments } from '../answers/useComments.ts'
import { deadlinePlace } from '../answers/comments.ts'
import { isFoldedText } from '../lib/parts.ts'
import SectionHeading from '../ui/SectionHeading.vue'
import { fill } from '../lib/blocks.ts'
import { itemKeys } from '../lib/keys.ts'
import { pickList } from '../lib/options.ts'
import { daysFromToday, formatMonthDay, todayIso } from '../lib/dates.ts'
import { collectDeadlines, groupDeadlines, hasSeveralEfforts, initialScroll, isWeekend, timelineLanes, timelineRange, weekdayOf } from '../lib/deadlines.ts'
import type { DeadlineBucket, LaneCard, TimelineLane } from '../lib/deadlines.ts'
import { effortHue as hueOf } from '../lib/states.ts'
import calendar from 'lucide/dist/esm/icons/calendar.mjs'
import type { Deadline, Effort, FoldText } from '../lib/types.ts'

type View = 'board' | 'timeline' | 'list'

// items are the deadlines of the section. When the page's section has none, the deadlines of every effort in efforts
// are gathered. The effort column and mark appear only when the items belong to more than one effort (showEffort
// overrides). id is the heading's id, heading changes its word, and today is a YYYY-MM-DD day for tests and previews.
const props = withDefaults(defineProps<{
  items?: Deadline[]
  efforts?: Effort[]
  hideHeading?: boolean
  L?: Record<string, string>
  id?: string
  heading?: string
  today?: string
  view?: View
  showEffort?: boolean
  // The hue of the effort the section belongs to, for the marks of a section inside an effort.
  hue?: number
  // The views offered, as a comma-separated list of board, timeline and list; with one view there is no switch.
  views?: string
  // The timeline shows no legend.
  noLegend?: boolean
  // The effort the section belongs to, or null for a page section; a gathered deadline belongs to its own effort.
  scope?: string | null
  // The messages attribute of a part placed on its own; the store decides whether the message fields show (I-28).
  messages?: boolean
}>(), {
  items: () => [],
  efforts: () => [],
  hideHeading: false,
  L: () => ({}),
  id: '',
  heading: '',
  today: '',
  view: 'board',
  showEffort: undefined,
  hue: undefined,
  views: '',
  noLegend: false,
  scope: null,
  messages: undefined
})

const VIEWS: View[] = ['board', 'timeline', 'list']
const COL = 40
// The days kept after the last deadline, so that the card beside it fits.
const TAIL = 7
const LANE_ROW = 44

// A message on a deadline is kept under the deadline's place (comments.ts), so the board and the list show the same one.
const comments = useComments({ messages: () => props.messages })
const uid = useId()
const placeOf = (item: Deadline) => deadlinePlace(item, props.scope)
const fieldId = (view: string, bucket: string, i: number): string => `${uid}-deadline-${view}-${bucket}-${i}`
const plainNotes = (notes: FoldText): string => typeof notes === 'string' ? notes : notes.summary

const offered = computed<View[]>(() => pickList(props.views, VIEWS))
const current = ref<View>(offered.value.includes(props.view) ? props.view : offered.value[0])
const scroller = ref<HTMLElement | null>(null)

const headingId = computed(() => props.id || 'h-deadlines')
const label = computed(() => props.heading || props.L.deadlines || '')
const todayValue = computed(() => props.today || todayIso())
const all = computed(() => collectDeadlines(props.items, props.efforts))
const severalEfforts = computed(() => props.showEffort ?? hasSeveralEfforts(all.value))
const groups = computed(() => groupDeadlines(all.value, todayValue.value).map(g => ({ ...g, keys: itemKeys(g.items, item => placeOf(item).key) })))
const range = computed(() => timelineRange(all.value, todayValue.value, TAIL))
const trackWidth = computed(() => range.value.days.length * COL)
const effortOrder = computed(() => props.efforts.map(e => e.id))
// A card is as wide as its words need, within limits, so that it reads on one line.
const cardWidth = (item: Deadline): number => Math.min(280, Math.max(120, item.text.length * 13 + 64))
const lanes = computed(() => timelineLanes(all.value, range.value, COL, cardWidth, severalEfforts.value, effortOrder.value).map(lane => ({
  ...lane,
  cards: lane.cards.map(c => ({ ...c, over: daysFromToday(c.item.date, todayValue.value) as number }))
})))
const months = computed(() => {
  const out: { month: number; from: number; len: number }[] = []
  range.value.days.forEach((day, i) => {
    const month = Number(day.slice(5, 7))
    const last = out[out.length - 1]
    if (last && last.month === month) last.len++
    else out.push({ month, from: i, len: 1 })
  })
  return out
})

type PlacedCard = LaneCard & { over: number }

const effortById = computed(() => new Map(props.efforts.map(e => [e.id, e])))
const effortName = (item: Deadline): string => (item.effort && effortById.value.get(item.effort)?.name) || item.effort || ''
// An effort is named by its color mark, its emoji and its name, as in the lanes of the timeline.
const effortSwatch = (item: Deadline): string => `oklch(0.6 0.13 ${item.effort ? hueOf(item.effort, effortById.value.get(item.effort)?.hue) : props.hue ?? 250})`
const effortLabel = (item: Deadline): string => [item.effort && effortById.value.get(item.effort)?.emoji, effortName(item)].filter(Boolean).join(' ')
const laneEffort = (id: string): Effort | undefined => effortById.value.get(id)
const laneName = (id: string): string => effortById.value.get(id)?.name || id
const laneHue = (id: string): number => id ? hueOf(id, effortById.value.get(id)?.hue) : (props.hue ?? 250)

function countText (n: number): string { return fill(props.L.itemCount || '{n}', { n }) }

function viewLabel (v: View): string {
  return v === 'board' ? props.L.deadlineViewBoard : v === 'timeline' ? props.L.deadlineViewTimeline : props.L.deadlineViewList
}
function bucketLabel (b: DeadlineBucket): string {
  return b === 'past' ? props.L.deadlinePast : b === 'soon' ? props.L.deadlineSoon : props.L.deadlineLater
}

const weekend = isWeekend
function dayLabel (day: string): string { return formatMonthDay(day) || day }
function weekdayLabel (day: string): string {
  const w = weekdayOf(day)
  return w === null ? '' : (props.L.weekdays || '').split(',')[w] || ''
}
function shortDate (date: string): string { return formatMonthDay(date) || date }

function dayNumber (day: string): string { return String(Number(day.slice(8, 10))) }
function monthLabel (month: number): string { return (props.L.months || '').split(',')[month - 1] || String(month) }
function relative (over: number): string {
  if (over < 0) return fill(props.L.dateDaysOver || '{n}', { n: -over })
  if (over === 0) return props.L.dateToday || ''
  if (over === 1) return props.L.dateTomorrow || ''
  return fill(props.L.dateDaysAfter || '{n}', { n: over })
}

// A lane is as tall as its rows of cards. Each card's diamond sits on its day, on the card's row, and the band joins
// the diamond to today.
function laneHeight (lane: TimelineLane): number { return 18 + lane.levels * LANE_ROW }
const centre = (col: number): number => col * COL + COL / 2
const cardTop = (c: PlacedCard): number => 12 + c.level * LANE_ROW
function markStyle (c: PlacedCard): Record<string, string> {
  return { left: `${centre(c.col)}px`, top: `${cardTop(c) + 18}px`, transform: 'translate(-50%, -50%) rotate(45deg)' }
}
function bandStyle (c: PlacedCard): Record<string, string> {
  const todayCol = c.col - c.over
  const from = Math.min(todayCol, c.col)
  const to = Math.max(todayCol, c.col)
  return { left: `${centre(from)}px`, width: `${centre(to) - centre(from)}px`, top: `${cardTop(c) + 15}px`, ...(c.over < 0 ? {} : { background: 'oklch(0.75 0.09 var(--wk-lane-hue))' }) }
}
function cardStyle (c: PlacedCard): Record<string, string> {
  return { left: `${c.left}px`, top: `${cardTop(c)}px`, maxWidth: `${c.width}px` }
}

function scrollToStart (): void {
  const el = scroller.value
  if (!el) return
  el.scrollLeft = initialScroll(all.value, range.value, COL, todayValue.value)
}

onMounted(() => { if (current.value === 'timeline') scrollToStart() })
watch(current, async v => {
  if (v !== 'timeline') return
  await nextTick()
  scrollToStart()
})
</script>
