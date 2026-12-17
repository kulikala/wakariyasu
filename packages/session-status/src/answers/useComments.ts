// The state of the message fields of one part. A part asks for it once and then puts a CommentButton and a CommentField
// wherever its layout has room for them, naming the place by its key (see comments.ts). The messages are kept in the
// shared store, so the answer text, the count on the tray and the saved state read them without the part.
import { computed, nextTick, onUnmounted, reactive, ref } from 'vue'
import { getStore } from './store.ts'

// Whether a pointer is pressed anywhere on the page. A field that loses focus during a press decides whether to close
// after the press ends, once the click it makes has reached the item. The release is settled a task later, so that the
// click reaches the item first; a new press before then cancels it. The listeners stay only while a part uses them.
let pressing = false
let release: ReturnType<typeof setTimeout> | undefined
const pressEnds = new Set<() => void>()
function down (): void {
  clearTimeout(release)
  pressing = true
}
function up (): void {
  clearTimeout(release)
  release = setTimeout(() => {
    pressing = false
    for (const f of pressEnds) f()
  }, 0)
}
function onPressEnd (fn: () => void): () => void {
  if (typeof document === 'undefined') return () => {}
  if (pressEnds.size === 0) {
    document.addEventListener('pointerdown', down, true)
    document.addEventListener('pointerup', up, true)
    document.addEventListener('pointercancel', up, true)
  }
  pressEnds.add(fn)
  return () => {
    pressEnds.delete(fn)
    if (pressEnds.size > 0) return
    document.removeEventListener('pointerdown', down, true)
    document.removeEventListener('pointerup', up, true)
    document.removeEventListener('pointercancel', up, true)
    clearTimeout(release)
    pressing = false
  }
}

export interface CommentsOptions {
  // The part's `messages` attribute, when it is placed on its own; the store decides whether the fields show (I-28).
  messages?: () => boolean | undefined
}

export function useComments (options: CommentsOptions = {}) {
  const store = getStore()
  const version = ref(0)
  onUnmounted(store.subscribe(() => { version.value++ }))

  const canWrite = computed(() => store.showInput(options.messages?.()))
  const open = reactive<Record<string, boolean>>({})
  // A place can have a field in more than one layout (a table and cards); only the one on screen takes the focus.
  const fields = new Map<string, Set<HTMLTextAreaElement>>()

  function text (key: string, fallback = ''): string {
    void version.value
    const stored = store.get(key)
    return typeof stored === 'string' ? stored : fallback
  }
  const has = (key: string, fallback = ''): boolean => text(key, fallback).trim() !== ''
  function set (key: string, value: string): void { store.set(key, value) }
  const isOpen = (key: string): boolean => canWrite.value && Boolean(open[key])

  function field (key: string) {
    let held: HTMLTextAreaElement | null = null
    return (el: unknown): void => {
      const set = fields.get(key) ?? new Set<HTMLTextAreaElement>()
      if (el) { held = el as HTMLTextAreaElement; set.add(held) }
      else if (held) { set.delete(held); held = null }
      fields.set(key, set)
    }
  }
  const visible = (key: string): HTMLTextAreaElement | null =>
    [...(fields.get(key) ?? [])].find(el => el.isConnected && el.offsetParent !== null) ?? null

  async function toggle (key: string): Promise<void> {
    if (!canWrite.value) return
    open[key] = !open[key]
    if (open[key]) { await nextTick(); visible(key)?.focus() }
  }
  function close (key: string): void { open[key] = false }

  // An empty field closes when focus leaves it. When a pointer press moved the focus away, the close waits until the
  // press ends: a click on the field's own item puts the cursor back instead of closing and reopening the field.
  const pending = new Map<string, string>()
  function settle (): void {
    for (const [key, fallback] of pending) {
      const el = visible(key)
      if (!has(key, fallback) && (!el || document.activeElement !== el)) open[key] = false
    }
    pending.clear()
  }
  onUnmounted(onPressEnd(settle))
  function blur (key: string, fallback = ''): void {
    if (has(key, fallback)) return
    if (pressing) { pending.set(key, fallback); return }
    open[key] = false
  }

  // A click on the item itself opens its field, unless it ends a text selection or lands on a link, a button or a field.
  // It never closes the field: a second click on an open item only puts the cursor back in it. The field closes with
  // Esc, or when focus leaves it empty.
  async function clickItem (event: MouseEvent, key: string): Promise<void> {
    if (!canWrite.value) return
    // Only controls inside the item count: a fold around the item (a details element) must not stop the click.
    const control = (event.target as Element).closest('a, button, textarea, input, label, details, summary')
    const host = event.currentTarget as Element | null
    if (control && (!host || host.contains(control))) return
    // A click on the item keeps its field open. One that ends a text selection (a drag, or a double click that selects
    // a word) leaves the cursor where it is, so that the selection stays.
    pending.delete(key)
    if ((window.getSelection()?.toString() || '').length) return
    if (!open[key]) open[key] = true
    await nextTick()
    visible(key)?.focus()
  }

  return { canWrite, text, has, set, isOpen, field, toggle, close, blur, clickItem }
}

export type Comments = ReturnType<typeof useComments>
