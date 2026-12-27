import type { Directive } from 'vue'

interface Row { update: () => void; stop: () => void }
const rows = new WeakMap<HTMLElement, Row>()

/**
 * Marks which sides of a sideways-scrolling row (.scroll-x) have more content, in data-more, so that the style can
 * fade those sides. With the value 'end' the row opens at its end and stays there until the viewer scrolls it: the
 * end of a path is the file name.
 */
export const vEdges: Directive<HTMLElement, 'end' | undefined> = {
  mounted (el, { value }) {
    let atEnd = value === 'end'
    const update = () => {
      const max = el.scrollWidth - el.clientWidth
      if (atEnd && el.scrollLeft < max - 1) el.scrollLeft = max
      const more = [el.scrollLeft > 1 ? 'left' : '', el.scrollLeft < max - 1 ? 'right' : ''].join(' ').trim()
      if (el.dataset.more !== more) el.dataset.more = more
    }
    const onScroll = () => {
      if (value === 'end') atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 1
      update()
    }
    const sizer = new ResizeObserver(update)
    sizer.observe(el)
    el.addEventListener('scroll', onScroll, { passive: true })
    rows.set(el, { update, stop: () => { sizer.disconnect(); el.removeEventListener('scroll', onScroll) } })
  },
  updated (el) { rows.get(el)?.update() },
  beforeUnmount (el) { rows.get(el)?.stop(); rows.delete(el) }
}
