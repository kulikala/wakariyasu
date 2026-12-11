# @wakariyasu/link-card

A small card that appears below a link when the reader rests the pointer on it for a moment, or focuses it with the keyboard (then at once). The card has up to three lines:

- the kind: "Artifact" for a claude.ai artifact (a URL that starts with `https://claude.ai/artifact/` or `https://claude.ai/code/artifact/`), or "Web page" and the host, such as "Web page · example.com", for any other link;
- the link's text, when it differs from the URL, so a link written with a title shows that title;
- a button that opens the link in a new tab (with `rel="noopener noreferrer"`).

The words can be changed (see "Options"). Links to claude.ai artifacts also get a small window icon before their text. The card and the icon apply to `http` and `https` links in the page, or inside the element given as `root`, including links added later. The links stay as they are: clicking a link does what the page made it do. It has no framework and no dependencies, and works with plain HTML.

## Install

```bash
npm install @wakariyasu/link-card
```

Call it once. If you pass `root`, call it after that element exists. Every option has a default, so `installLinkCard()` also works.

```js
import installLinkCard from '@wakariyasu/link-card'

const uninstall = installLinkCard({
  artifact: 'Artifact',
  webPage: 'Web page',
  open: 'Open in a new tab',
})
```

### Without a bundler

The package has no dependencies, so a page can import its file `dist/index.js` from any place that serves the package, such as a CDN or the page's own server:

```html
<script type="module">
  import installLinkCard from '<location of this package>/dist/index.js'

  installLinkCard({
    artifact: 'Artifact',
    webPage: 'Web page',
    open: 'Open in a new tab',
  })
</script>
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `artifact` | `string` | `"Artifact"` | The kind shown for a link to a claude.ai artifact. |
| `webPage` | `string` | `"Web page"` | The kind shown for any other link, followed by its host. |
| `open` | `string` | `"Open in a new tab"` | The text of the button that opens the link in a new tab. |
| `root` | `Element` | `document.body` | The element whose links get the card and the icon, including links added later. |
| `delay` | `number` | `600` | How long, in milliseconds, the pointer rests on a link before the card appears. |

## CSS variables

The card reads these custom properties. Each falls back to the value shown when the page does not set it.

| Variable | Fallback | Used for |
| --- | --- | --- |
| `--link-card-bg` | `Canvas` | Background of the card. |
| `--link-card-fg` | `CanvasText` | Text of the card. |
| `--link-card-muted` | `color-mix(in oklab, CanvasText 60%, transparent)` | The line that names the kind. |
| `--link-card-border` | `color-mix(in oklab, CanvasText 20%, transparent)` | Border of the card. |
| `--link-card-accent` | `LinkText` | Background of the button, and its focus outline. |
| `--link-card-accent-fg` | `Canvas` | Text of the button. |

## Return value

`installLinkCard` returns a function that removes the listeners, the card, and the icons it added.

```js
const uninstall = installLinkCard()

// Later, when the page no longer needs it:
uninstall()
```

## Provenance

`@wakariyasu/link-card`, like the other `@wakariyasu/` packages, is published to npm from the `packages/link-card` folder of [kulikala/wakariyasu](https://github.com/kulikala/wakariyasu) by the workflow `.github/workflows/publish.yml` of that repository, through npm trusted publishing. For each version, npm records which commit and which workflow run built it, a record called provenance. The version's page on npmjs.com shows the record, and `npm audit signatures` in a project that installs the package verifies it.
