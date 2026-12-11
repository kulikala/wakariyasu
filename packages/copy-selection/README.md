# @wakariyasu/copy-selection

A small copy button that appears next to the text a reader selects on a page. It has no framework and no dependencies, and works with plain HTML.

When the reader selects text that is not only whitespace, a button appears next to the end of the selection: beside the last line on a device with a mouse, and under the selection on a touch screen. Pressing or tapping the button copies the selected text to the clipboard, including a selection of several lines.

The button remembers the text of the last selection, so a touch that clears the selection just before the tap still copies it. While the selection stays, the button follows it on scroll and on resize. The button keeps out of the area just above the top center of the selection, where some pages (an artifact viewer, for example) show their own "comment" button.

The button is an icon. After a copy, the icon changes to a check mark for the time set by `copied`. When copying fails (the clipboard needs a secure context such as HTTPS or localhost), a short notice with the `failed` text appears next to the button. Screen readers announce the result through a status region that is hidden from view. The button does not appear when the selection is inside an `input` or a `textarea`.

## Install

Install the package from npm:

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

## Provenance

`@wakariyasu/copy-selection`, like the other `@wakariyasu/` packages, is published to npm from the `packages/copy-selection` folder of [kulikala/wakariyasu](https://github.com/kulikala/wakariyasu) by the workflow `.github/workflows/publish.yml` of that repository, through npm trusted publishing. For each version, npm records which commit and which workflow run built it, a record called provenance. The version's page on npmjs.com shows the record, and `npm audit signatures` in a project that installs the package verifies it.

## License

MIT
