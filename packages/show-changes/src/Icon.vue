<script>
import { h } from 'vue'

export default {
  props: {
    node: { type: Array, default: () => [] },
    size: { type: Number, default: 24 }
  },
  render () {
    return h('svg', {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 0 24 24',
      width: this.size,
      height: this.size,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true'
    }, (this.node || []).map(([tag, attrs]) => h(tag, attrs || {})))
  }
}
</script>
