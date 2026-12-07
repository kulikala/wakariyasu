# @wakariyasu/copy-selection

A small copy button that appears next to the text a reader selects on a page. It has no framework and no dependencies, and works with plain HTML.

When the reader selects non-blank text, a button appears just after the end of the selection. Pressing it copies the selected text to the clipboard. While the selection stays, the button follows the selection on scroll. It does not appear when the selection is inside an `input` or a `textarea`.

## Install

```bash
npm install @wakariyasu/copy-selection
```

```js
import installCopySelection from '@wakariyasu/copy-selection'

const uninstall = installCopySelection({
  copy: 'Copy',
  copied: 'Copied',
  failed: 'Could not copy',
})
```

### Without a bundler

The package has no dependencies, so a page can import its file `dist/index.js` from any place that serves the package, such as a CDN or the page's own server:

```html
<script type="module">
  import installCopySelection from '<location of this package>/dist/index.js'

  installCopySelection({
    copy: 'Copy',
    copied: 'Copied',
    failed: 'Could not copy',
  })
</script>
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `copy` | `string` | `"Copy"` | Label for the button before copying, used as `aria-label` and `title`. |
| `copied` | `string` | `"Copied"` | Label shown for 1200 ms after a successful copy. |
| `failed` | `string` | `"Copy failed"` | Text of the notice shown when copying fails. |
| `root` | `Element` | `document.body` | The element that the selection must be inside for the button to appear. |
| `className` | `string` | none | Extra class name (or names) added to the button. |

## CSS variables

The button and the notice read these custom properties. Each falls back to the value shown when the page does not set it.

| Variable | Fallback | Used for |
| --- | --- | --- |
| `--copy-selection-bg` | `Canvas` | Background of the button and the notice. |
| `--copy-selection-fg` | `CanvasText` | Text and icon color of the button, and its focus outline. |
| `--copy-selection-border` | `color-mix(in oklab, CanvasText 20%, transparent)` | Border of the button and the notice. |
| `--copy-selection-error` | `#b3372b` | Text color of the failure notice. |

```css
:root {
  --copy-selection-bg: #ffffff;
  --copy-selection-fg: #1f2933;
  --copy-selection-border: #d0d7de;
  --copy-selection-error: #b3372b;
}
```

## Return value

`installCopySelection` returns a function that removes the listeners, the button, and the notice.

```js
const uninstall = installCopySelection()

// Later, when the page no longer needs it:
uninstall()
```
