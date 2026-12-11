<template>
  <span ref="root" class="inline-flex min-w-0 max-w-full" @click.stop>
    <button
      ref="trigger"
      type="button"
      class="press inline-flex max-w-full min-w-0 cursor-pointer items-center gap-1 whitespace-nowrap text-left border bg-panel py-0.5 pl-2.5 pr-2 text-[0.78rem] leading-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      :class="[
        asked ? 'border-accent bg-accent-soft font-semibold text-ink hover:bg-[color-mix(in_oklab,var(--color-accent)_22%,var(--color-panel))]' : 'border-dashed border-line text-muted hover:border-solid hover:border-accent hover:text-accent',
        open ? 'border-solid border-accent bg-accent-soft shadow-[0_0_0_3px_color-mix(in_oklab,var(--color-accent)_18%,transparent)]' : '',
        open && !asked ? 'text-accent' : ''
      ]"
      style="border-radius: 0.5rem"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-label="buttonLabel"
      data-instruction-button
      @click="onTriggerClick"
      @mouseenter="onTriggerEnter"
      @mouseleave="onHoverLeave"
    >
      <template v-if="asked">
        <span class="flex-none text-[0.68rem] font-semibold text-accent">{{ L.instructionAsked }}</span>
        <span class="min-w-0 max-sm:whitespace-normal max-sm:break-words sm:max-w-[16rem] sm:truncate" :title="asked">{{ asked }}</span>
      </template>
      <template v-else>{{ L.instructionOffer }}</template>
      <svg class="size-3 flex-none opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </button>

    <div
      v-if="open"
      ref="menu"
      popover="manual"
      class="fixed inset-auto z-60 m-0 flex text-ink w-[min(19rem,calc(100vw-2rem))] flex-col whitespace-normal text-left gap-0.5 overflow-y-auto overscroll-contain rounded-xl border border-line bg-panel p-2 shadow-[0_10px_30px_rgb(0_0_0/0.14)] [scrollbar-gutter:stable]"
      role="dialog"
      :aria-label="buttonLabel"
      :style="{ top: place.top + 'px', left: place.left + 'px', maxHeight: place.maxHeight + 'px' }"
      data-instruction-menu
      @mouseenter="cancelClose"
      @mouseleave="onHoverLeave"
    >
      <div class="flex flex-wrap items-center justify-between gap-1 px-2 pb-1.5 pt-1 text-[0.78rem] font-semibold">
        <span>{{ L.instructionMenuTitle }}</span>
        <span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.78rem] font-normal" :class="EFFORT_STATE_CHIPS[effort.state]">{{ stateWord }}</span>
      </div>

      <template v-if="view.cancellable">
        <button type="button" class="press w-full cursor-pointer px-2 py-1.5 text-left text-sm text-problem" data-instruction-cancel @click="cancel">{{ L.instructionCancel }}</button>
        <hr class="my-1.5 border-0 border-t border-line" />
      </template>

      <div role="radiogroup" :aria-label="L.instructionMenuTitle" class="flex flex-col gap-0.5">
      <template v-for="(group, gi) in groups" :key="gi">
        <hr v-if="gi > 0" class="my-1.5 border-0 border-t border-line" />
        <div v-for="def in group" :key="def.id" class="grid grid-cols-[1fr_auto] items-center gap-0.5">
          <button
            type="button"
            class="press flex w-full cursor-pointer items-center gap-2 px-2 py-1.5 text-left text-sm focus-visible:outline-2 focus-visible:outline-accent"
            role="radio"
            :aria-checked="view.value === def.id"
            :aria-describedby="tipId(def.id)"
            :data-instruction="def.id"
            @click="choose(def.id)"
          >
            <span class="flex size-4 flex-none items-center justify-center text-accent" aria-hidden="true"><template v-if="view.value === def.id">✓</template></span>
            <span :class="view.value === def.id ? 'font-semibold' : ''">{{ L[def.labelKey] }}</span>
          </button>
          <button
            type="button"
            class="mr-1 size-[22px] cursor-help rounded-full border bg-panel text-[0.72rem] font-bold leading-none hover:border-accent hover:text-accent focus-visible:border-accent focus-visible:text-accent focus-visible:outline-none"
            :class="tip.id === def.id ? 'border-accent text-accent' : 'border-line text-muted'"
            :aria-label="fill(L.instructionHelpOf || '{name}', { name: L[def.labelKey] })"
            :aria-expanded="tip.id === def.id"
            data-instruction-help
            @click="onHelpClick(def.id, $event)"
            @mouseenter="onHelpEnter(def.id, $event)"
            @mouseleave="onHelpLeave(def.id)"
          >?</button>
        </div>
      </template>
      </div>

      <hr class="my-1.5 border-0 border-t border-line" />
      <label :for="inputId" class="px-2 text-[0.78rem] font-semibold text-muted">{{ L.instructionFree }}</label>
      <input
        :id="inputId"
        v-model="draft"
        type="text"
        class="mx-2 mb-1 mt-0.5 rounded-lg border border-line bg-page px-2 py-1.5 text-base outline-none focus:border-accent sm:text-sm"
        :placeholder="L.instructionFreePlaceholder"
        data-instruction-free
        @focus="pinned = true"
        @change="commitDraft"
        @keydown.enter="onEnter"
      />
    </div>

    <div
      v-if="open && tip.id"
      :id="tipId(tip.id)"
      ref="tipBox"
      popover="manual"
      role="tooltip"
      class="pointer-events-none fixed inset-auto z-70 m-0 border-0 w-[min(260px,calc(100vw-2rem))] whitespace-normal break-words text-left rounded-lg bg-ink px-2.5 py-2 text-xs leading-relaxed text-panel shadow-[0_6px_18px_rgb(0_0_0/0.18)]"
      :style="{ top: tip.top + 'px', left: tip.left + 'px' }"
      data-instruction-tip
    >{{ tipText }}</div>
  </span>
</template>

<script lang="ts">
// The menu that is open now. Opening another closes it, because a click inside one menu does not reach the document.
let closeOpenMenu: (() => void) | null = null
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, useId, watch } from 'vue'
import { fill } from '../lib/blocks.ts'
import { EFFORT_STATE_LABEL_KEYS } from '../answers/answer.ts'
import { EFFORT_STATE_CHIPS, INSTRUCTIONS, cancelInstruction, instructionText, instructionView, instructionsFor, isInstructionId } from '../lib/states.ts'
import { getStore, instructionKey } from '../answers/store.ts'
import type { EffortState } from '../lib/types.ts'

// The button that shows an effort's chosen instruction, and the menu of the instructions its state allows (I-18, D-7).
// The choice is kept in the page's store under the effort's id. `open-change` tells the place that holds the button
// (an index row, an effort's heading) to keep its hover look while the menu is open.
const props = withDefaults(defineProps<{
  effort: { id: string; name: string; state: EffortState }
  L?: Record<string, string>
}>(), { L: () => ({}) })
const emit = defineEmits<{ 'open-change': [open: boolean] }>()

const store = getStore()
const version = ref(0)
const stopStore = store.subscribe(() => { version.value++ })

const uid = useId()
const inputId = `${uid}-free`
const tipId = (id: string): string => `${uid}-tip-${id}`

const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const menu = ref<HTMLElement | null>(null)

const open = ref(false)
const pinned = ref(false)
const place = reactive({ top: 0, left: 0, maxHeight: 0 })
const tip = reactive({ id: '', pinned: false, top: 0, left: 0 })
const tipBox = ref<HTMLElement | null>(null)
const draft = ref('')

const key = computed(() => instructionKey(props.effort.id))
const view = computed(() => {
  void version.value
  return instructionView(store.activeInstruction(props.effort.id, props.effort.state), props.effort.state)
})
const asked = computed(() => view.value.value === null ? '' : instructionText(view.value.value, props.L))
const groups = computed(() => instructionsFor(props.effort.state))
const stateWord = computed(() => props.L[EFFORT_STATE_LABEL_KEYS[props.effort.state]] || props.effort.state)
const buttonLabel = computed(() => fill(props.L.instructionOf || '{name}', { name: props.effort.name }) + (asked.value ? ': ' + asked.value : ''))
const tipText = computed(() => {
  const def = INSTRUCTIONS.find(item => item.id === tip.id)
  return def ? props.L[def.helpKey] || '' : ''
})

// The free text of the instruction, shown in the field. A listed instruction leaves the field empty.
function freeTextOf (value: string | null): string {
  return value !== null && !isInstructionId(value) ? value : ''
}
watch(() => view.value.value, value => { draft.value = freeTextOf(value) }, { immediate: true })

const canHover = (): boolean => typeof matchMedia === 'function' && matchMedia('(hover: hover)').matches
let closeTimer: ReturnType<typeof setTimeout> | undefined

function cancelClose (): void {
  clearTimeout(closeTimer)
}

// The menu sits under its button when it fits there, otherwise on the side with more room, and scrolls inside itself
// when it is taller than that room.
function layout (): void {
  const button = trigger.value
  if (!button) return
  const rect = button.getBoundingClientRect()
  const width = Math.min(304, window.innerWidth - 32)
  const margin = 12
  place.left = Math.max(16, Math.min(rect.left, window.innerWidth - width - 16))
  const natural = menu.value ? menu.value.scrollHeight + 2 : 320
  const below = window.innerHeight - rect.bottom - 6 - margin
  const above = rect.top - 6 - margin
  if (natural <= below || below >= above) {
    place.maxHeight = Math.max(160, below)
    place.top = rect.bottom + 6
  } else {
    place.maxHeight = Math.min(natural, above)
    place.top = rect.top - 6 - place.maxHeight
  }
}

function openMenu (keep: boolean): void {
  cancelClose()
  if (closeOpenMenu && !open.value) closeOpenMenu()
  closeOpenMenu = closeMenu
  pinned.value = keep
  tip.id = ''
  tip.pinned = false
  layout()
  const opening = !open.value
  if (opening) {
    open.value = true
    emit('open-change', true)
  }
  void nextTick(() => {
    layout()
    // A menu opened by a click or the keyboard takes focus; one opened by hovering leaves it where it is.
    if (opening && keep) focusFirstItem()
  })
}

// The chosen instruction when there is one, otherwise the first.
function focusFirstItem (): void {
  const items = menu.value?.querySelectorAll<HTMLElement>('[role="radio"]')
  if (!items || !items.length) return
  const target = [...items].find(el => el.getAttribute('aria-checked') === 'true') || items[0]
  target.focus()
}

// After a choice the menu goes away; focus returns to the button if it was inside the menu.
function closeAndReturnFocus (): void {
  const inside = Boolean(menu.value && document.activeElement && menu.value.contains(document.activeElement))
  closeMenu()
  if (inside) trigger.value?.focus()
}

function closeMenu (): void {
  cancelClose()
  if (closeOpenMenu === closeMenu) closeOpenMenu = null
  pinned.value = false
  tip.id = ''
  tip.pinned = false
  if (open.value) {
    open.value = false
    emit('open-change', false)
  }
}

function onTriggerClick (): void {
  if (open.value && pinned.value) closeMenu()
  else openMenu(true)
}

function onTriggerEnter (): void {
  if (canHover() && !pinned.value) openMenu(false)
  else cancelClose()
}

function onHoverLeave (): void {
  if (!canHover() || pinned.value) return
  cancelClose()
  closeTimer = setTimeout(closeMenu, 250)
}

function choose (id: string): void {
  if (view.value.value === id) cancelInstruction(store, key.value, props.effort.state)
  else store.set(key.value, id)
  closeAndReturnFocus()
}

function cancel (): void {
  cancelInstruction(store, key.value, props.effort.state)
  draft.value = ''
  closeAndReturnFocus()
}

// The free text is written when the field is left or Enter is pressed. An empty field cancels the instruction only if
// the instruction was free text.
function commitDraft (): void {
  const text = draft.value.trim()
  if (text) {
    if (text !== view.value.value) store.set(key.value, text)
  } else if (view.value.value !== null && !isInstructionId(view.value.value)) {
    cancelInstruction(store, key.value, props.effort.state)
  }
}

function onEnter (): void {
  commitDraft()
  closeAndReturnFocus()
}

// The help text floats over the page next to its mark, so it never changes the menu's size or scroll.
// It goes under the mark, or above it when the screen has no room below for its measured height.
function showTip (id: string, target: HTMLElement): void {
  const rect = target.getBoundingClientRect()
  const width = Math.min(260, window.innerWidth - 32)
  tip.left = Math.max(16, Math.min(rect.right - width, window.innerWidth - width - 16))
  tip.top = rect.bottom + 8
  tip.id = id
  void nextTick(() => {
    const height = tipBox.value?.offsetHeight ?? 90
    if (rect.bottom + 8 + height > window.innerHeight - 8) tip.top = Math.max(8, rect.top - 8 - height)
  })
}

function onHelpClick (id: string, event: Event): void {
  if (tip.id === id && tip.pinned) {
    tip.id = ''
    tip.pinned = false
  } else {
    showTip(id, event.currentTarget as HTMLElement)
    tip.pinned = true
  }
}

function onHelpEnter (id: string, event: Event): void {
  if (canHover() && !tip.pinned) showTip(id, event.currentTarget as HTMLElement)
}

function onHelpLeave (id: string): void {
  if (canHover() && !tip.pinned && tip.id === id) tip.id = ''
}

// A click outside the menu closes it. While the menu is open as a popup (opened by a click or the keyboard), that click
// only closes it: it does not also follow a link or press a button under it. The listener runs in the capture phase,
// before the page's own handlers.
function onDocumentClick (event: MouseEvent): void {
  if (!open.value || (root.value && event.composedPath().includes(root.value))) return
  if (pinned.value) {
    event.preventDefault()
    event.stopPropagation()
  }
  closeMenu()
}

function onKeydown (event: KeyboardEvent): void {
  if (event.key === 'Escape' && open.value) {
    closeMenu()
    trigger.value?.focus()
  }
}

// Focus that moves outside the menu, by Tab or by a click elsewhere, closes it, so the menu never stays open behind
// the control the user is now on.
function onFocusIn (event: FocusEvent): void {
  if (open.value && root.value && !event.composedPath().includes(root.value)) closeMenu()
}

// The menu and its help text go into the top layer where the browser has the Popover API, so that no stacking context
// of the page can cover them; elsewhere they stay fixed with a z-index.
function toTopLayer (el: HTMLElement | null): void {
  if (el && typeof el.showPopover === 'function' && !el.matches(':popover-open')) el.showPopover()
}
watch(menu, el => toTopLayer(el))
watch(tipBox, el => toTopLayer(el))

function onViewportChange (): void {
  if (open.value) layout()
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick, true)
  document.addEventListener('keydown', onKeydown)
  document.addEventListener('focusin', onFocusIn)
  window.addEventListener('scroll', onViewportChange, { passive: true })
  window.addEventListener('resize', onViewportChange)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick, true)
  document.removeEventListener('keydown', onKeydown)
  document.removeEventListener('focusin', onFocusIn)
  window.removeEventListener('scroll', onViewportChange)
  window.removeEventListener('resize', onViewportChange)
  stopStore()
  closeMenu()
})
</script>
