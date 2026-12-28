# @wakariyasu/session-status

Draws the status page of the skill `session-status` of [wakariyasu](https://github.com/kulikala/wakariyasu), and offers the page's parts (decisions, tasks, deadlines and others) for use in any page. wakariyasu is a set of rules and skills that make an AI agent report in terms a reader can follow.

The skill has the agent write a *report*, a JSON file of what it is doing and what it needs the reader to decide, and `skills/session-status/scripts/build.py` turns the report into the page. A *language pack* is the module `lang/<code>.js` of this package, with the words of one language. *Labels* are words you give directly, and they override those of the pack.

Install it from npm:

```bash
npm install @wakariyasu/session-status
```

Or load it from a CDN such as jsDelivr (`https://cdn.jsdelivr.net/npm/@wakariyasu/session-status@0.6.1/dist/index.js`). The package is an ES module that imports its dependencies and its language packs by name. The page that loads it resolves those names, for example with an import map that points each name to a file of the version in `dependencies` of this package's `package.json`, served from a CDN or from any other place:

```html
<script type="importmap">
{
  "imports": {
    "@wakariyasu/session-status": "<location of this package>/dist/index.js",
    "@wakariyasu/session-status/lang/": "<location of this package>/dist/lang/",
    …
  }
}
</script>
<script type="module">import '@wakariyasu/session-status'</script>
```

A page that cannot use an import map provides every word in `labels` without `pack`; the package then imports no language pack by name. Its other imports must then come as URLs, as in an ES module build of the package in which a CDN has replaced each name with a URL.

## What the page provides

- The names this package imports, resolved by the import map above: `vue`, `lucide/dist/esm/icons/`, `marked`, `@wakariyasu/copy-selection`, `@wakariyasu/link-card` and `@wakariyasu/session-status/lang/`.
- `globalThis.wakariyasuPage = { lang, labels, pack }`, set by a script before the package.
  - `pack`: the code of the language pack whose words the package imports, as `@wakariyasu/session-status/lang/<pack>.js`. Absent for a language without a pack.
  - `labels`: the words to put over those of the pack (every word for a language without a pack).
- `<script type="application/json" id="data">`: the report.
- `<div id="app" lang="…"></div>`: empty; the package draws the page into it.

## Using the parts

The parts of the status page can be used one at a time in any page, as HTML elements (`wk-…`) or as Vue components. Both read and write the same saved answers (see "What the page saves"), and both take the words of the page from a language module such as `@wakariyasu/session-status/lang/en.js`. Resolve the package's imports with the import map above, or let a bundler resolve them from the package's `dependencies`.

`@wakariyasu/session-status/components` exports `installStyles()`, which puts the parts' stylesheet into the document once, and `styles`, the same CSS as a string. Call `installStyles()` before the parts draw, whichever way you use them. The stylesheet resets the browser's default styles only inside elements with the attribute `data-wk`, so the rest of the page keeps its own styles. The `wk-` elements add `data-wk` themselves; a Vue app that uses the components adds `data-wk` to the element it mounts them in.

The keys of the report and the shape of the data of each part are in [the reference of the skill](https://github.com/kulikala/wakariyasu/blob/main/skills/session-status/references/status-page.md).

An *effort* is one line of work in a report (a project, a request), with its own state, tasks, decisions and deadlines, identified by its `id`; a *task* is one step inside an effort, and a *process* is an ordered row of steps with states. An *artifact host* is a service that publishes a page you write and runs it for its viewers (an artifact viewer in a chat application is one); it offers the page `window.claude`, through which the page reaches the host's per-user database.

### Elements

`@wakariyasu/session-status/elements` exports `defineElements(options)`. Importing the module registers nothing; call `defineElements` after `installStyles()`. It registers the elements that are not registered yet and returns a promise that settles when they are.

```html
<script type="module">
  import { installStyles } from '@wakariyasu/session-status/components'
  import { defineElements } from '@wakariyasu/session-status/elements'

  installStyles()
  await defineElements({ lang: 'en', pageId: 'agenda' })
</script>

<wk-decisions heading="Agenda" answer>
  <script type="application/json">
    [{ "id": "order", "number": 1, "question": "Which item first?", "options": [{ "letter": "A", "text": "Budget" }, { "letter": "B", "text": "Schedule" }] }]
  </script>
</wk-decisions>
<wk-reply-tray></wk-reply-tray>
```

| Option of `defineElements` | Meaning |
|---|---|
| `lang` | The code of a language pack to load, such as `"ja"`. Needs the import map entry for `@wakariyasu/session-status/lang/`. |
| `labels` | Words that go over those of the pack. On a page that cannot use an import map, give every word here. |
| `standalone` | `true` by default: a part placed alone shows no input field unless it is given the attribute `messages` (`wk-tasks`, `wk-processes`) or `answer` (`wk-decisions`). `false` shows every input field. |
| `pageId` | The name the readers' answers are saved under on a page without `wk-page` (see "What the page saves"). Give each page its own: pages of one origin, such as files opened from one computer, share the browser's storage, and two pages with one name delete each other's saved answers. |

An element takes simple options as attributes in kebab-case. A list or an object goes in a child `<script type="application/json">`, which the element reads when it connects and then removes; the same data can be set as a property of the element.

Elements for sections take `heading` (without it the element draws no heading), `heading-id`, `fold` (wraps the section in a fold with that summary) and `fold-open`. Every element except `wk-page`, `wk-tag`, `wk-fold`, `wk-reply-tray` and `wk-answer-sheet` also takes `accent` (one CSS color, or two separated by a space for the light and the dark appearance) and `words` (a JSON object whose keys are word keys of the language pack, replacing those words for this element). A page sets the colors of every part by setting custom properties on `:root`, outside any CSS layer, once for the light and once for the dark color scheme: `--color-page`, `--color-panel`, `--color-sunk` (backgrounds), `--color-ink`, `--color-muted`, `--color-line` (text and rules), `--color-accent` with `-soft` and `-ink`, and one color and its `-soft` variant for each state (`done`, `progress`, `process`, `decision`, `todo`, `problem`, `cancel`).

| Element | Attributes | JSON child |
|---|---|---|
| `wk-page` | `lang`, `today` | the whole report |
| `wk-header` | `page-title`, `as-of`, `kind`, `no-counts`, `no-notice` | tasks, for the counts |
| `wk-goal`, `wk-instruction` | `text` | text |
| `wk-status` | `layout` (`timeline` or `grid`) | status items |
| `wk-deliverables` | `layout` (`list` or `grid`), `no-kind` | items |
| `wk-processes`, `wk-tasks` | `scope`, `messages`; `wk-tasks` also `columns` (a comma-separated list of `number`, `task`, `state`, `notes`; the task column always shows) and `layout` (`auto`, `table` or `cards`) | processes, tasks |
| `wk-decisions` | `scope`, `answer`, `layout` (`card` or `plain`), `no-note` | decisions |
| `wk-deadlines` | `today`, `view` (`board`, `timeline` or `list`), `show-effort`, `views` (the views offered, of `board`, `timeline`, `list`), `no-legend` | items |
| `wk-efforts-index` | `today` | efforts (taken from the `wk-effort` elements when absent) |
| `wk-effort` | `index`, `total`, `today` | the effort; child HTML after the JSON is drawn below its sections |
| `wk-custom` | `markdown`, `html` | an object of the same keys, and `callout` |
| `wk-callout` | `tone` (`note`, `warn`, `decided`), `text` | text |
| `wk-date-chip` | `date`, `today` | |
| `wk-tag` | `name`, `kind` (`plain` or `effort`), `hue` | |
| `wk-fold` | `summary`, `open` | none; the child HTML goes inside |
| `wk-reply-tray` | | |
| `wk-answer-sheet` | | |

`wk-page` draws a whole report and is placed before the other `wk-` elements. `wk-reply-tray` is the box for an overall message with the button that copies the answers; place it once when a part on the page takes an answer or a message, as the last element of the page. It is drawn as a bar fixed to the bottom of the screen, and the element keeps free the room that the bar covers. `wk-answer-sheet` shows the text the button copies, folded. `scope` takes the `id` of an effort, so that the answers of a part belong to that effort. The data of each kind has the shape of the same data in the report ([the reference of the skill](https://github.com/kulikala/wakariyasu/blob/main/skills/session-status/references/status-page.md)); the choice of parts is described in [the parts of `compose-page`](https://github.com/kulikala/wakariyasu/blob/main/skills/compose-page/references/page-parts.md).

Keep the elements out of an element that a Vue app mounts: Vue's template compiler drops their JSON children.

### Components

`@wakariyasu/session-status/components` exports the same parts as Vue components, for a page of your own. Importing it draws nothing and reads no report from the document; mount the parts in your own Vue app. Every component takes `L`, the words of the page: an object from word key to text, such as the default export of `lang/en.js`. The options of the elements are props of the components in camelCase, such as `layout`, `noNote`, `columns`, `views`, `noLegend`, `noKind`, `kind`, `noCounts` and `noNotice`.

| Component | Main props | What it draws |
|---|---|---|
| `StatusPage` | `data` (the report), `L`, `today` | The whole page |
| `PageHeader` | `title`, `asOf`, `tasks`, `decisions`, `L` | The title and a bar that counts the tasks by state |
| `GoalSection`, `InstructionSection` | `text`, `L` | The goal, the latest instruction |
| `StatusSection` | `status`, `L` | The latest status |
| `Deliverables` | `items`, `L` | What the work produced, with an icon for each kind |
| `ProcessesSection` | `processes`, `scope`, `messages`, `L` | The process of each effort, with a message box on each step |
| `TasksSection` | `tasks`, `scope`, `messages`, `L`; emits `jump` with a decision's number | The task table |
| `DecisionsSection` | `decisions`, `scope`, `answer`, `L` | The decision questions, with one or several options chosen, in one list or in several lists answered together |
| `Deadlines` | `items`, `efforts`, `view`, `today`, `showEffort`, `L` | Deadlines as a board, a timeline or a list |
| `EffortsIndex`, `Effort` | `efforts`, or `effort`, `index`, `total`, `today`, `L` | The index of efforts, and one effort with its sections |
| `Custom`, `Callout` | `heading`, `icon`, `markdown`, `html`, `callout`; `tone`, `text` | A section of your own; a highlighted box |
| `DateChip`, `Tag`, `Fold` | `date`, `today`; `name`, `kind`, `hue`; `summary`, `open` | A date with its nearness, a label, a fold |
| `AnswerSheet`, `ReplyTray` | `text`, `open`, `countText`, `L`; `v-model`, `copyLabel`, `copied`, `countText`, `L`, `sendMode`, `sending`, `sent` | The answer text, and the bar at the bottom with the message box, the copy button and the send button |

Section components also take `heading`, `id` and `hideHeading`. The package also exports helpers: `renderMarkdown`, `buildAnswerText`, `copyAndRecord`, the deadline functions (`collectDeadlines`, `groupDeadlines`, `timelineRows` and others), and the store (`getStore`, `PageStore`). Their types come with the package.

## What the page saves

The answers a reader has entered and not yet sent (chosen options, messages, instructions to an effort and the message at the bottom) are kept in one store shared by the page, the elements and the components. The store saves them in the browser's `localStorage` under the report's `pageId`, else under the `pageId` given to `defineElements`, else under a default name, reads them back when the page opens and keeps the answers of items that still exist; the drafts of an item that is gone are dropped, and the tray says so. Messages that were in a copied answer text are cleared when the page opens with an updated report, because the agent has received them; a message changed after the copy stays. A browser that cannot store tells the reader that an update clears the drafts.

On a Claude artifact that declares `db`, `user` and `comments: {}`, the bar sends the answers to the owner's session instead of copying them. The page follows the protocol of [`building-reactive-artifacts`](https://github.com/kulikala/building-reactive-artifacts): it saves the answers as a request in `requests/<user id>`, sends a comment naming the request, and shows the state the session writes to `status/<user id>` (received, working, done or failed). It shows the answers as applied once the status is done and the `revision` of `reports/<pageId>` has reached the `revision` in the status, when the status gives one. When no status arrives within 90 seconds, or no session can receive comments, the bar copies the answers, which then end with the request id and where to record the result; a later status brings the send button back. A viewer who is not the owner copies the answers to send to the owner. With a database, the page also draws each report written to `reports/<pageId>`, changing only what differs, and until the database confirms the latest report it keeps saved answers to items that the built-in report lacks. The waits can be shortened for tests with `wakariyasuPage.waits` (`receiptMs`, `sendMs`, `doneShownMs`).

Where the host gives the page a database for each user, as an artifact host can, the store also saves the state there, in the document `wakariyasu-<pageId>` under `data/users/<the user's id>/`, so that the answers follow the user to another device; the newer value of each item wins. The page looks for the database through `window.claude`, and without one it works from `localStorage` alone. The host must allow each user to read and write only their own folder. `getStore({ pageId, db, storage, labels, lang, standalone })` creates the store before the first part draws; `db: null` turns the database off.

## Language files

`dist/lang/<code>.js` is a module whose default export is the words of `skills/session-status/lang/<code>/labels.json`, written when the package is built.

## Provenance

`@wakariyasu/session-status`, like the other `@wakariyasu/` packages, is published to npm from the `packages/session-status` folder of [kulikala/wakariyasu](https://github.com/kulikala/wakariyasu) by the workflow `.github/workflows/publish.yml` of that repository, through npm trusted publishing. For each version, npm records which commit and which workflow run built it, a record called provenance. The version's page on npmjs.com shows the record, and `npm audit signatures` in a project that installs the package verifies it.

## License

MIT
