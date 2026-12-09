# @wakariyasu/session-status

Draws the status page that the skill `session-status` of [wakariyasu](https://github.com/kulikala/wakariyasu) builds with `skills/session-status/scripts/build.py`. The package is an ES module that imports its dependencies and its words modules by name. The page resolves those names, for example with an import map that points each name to a file of the version in this package's `dependencies`, served from a CDN or from any other place:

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

A page that cannot use an import map provides every word in `labels` without `pack`; the package then imports no words module by name. Its other imports must then come as URLs, as in an ES module build of the package in which a CDN has replaced each name with a URL.

## What the page provides

- The names this package imports, resolved (see above): `vue`, `lucide/dist/esm/icons/`, `@wakariyasu/copy-selection`, `@wakariyasu/link-card` and `@wakariyasu/session-status/lang/`.
- `globalThis.wakariyasuPage = { lang, labels, pack }`, set by a script before the package.
  - `pack`: the code of the language pack whose words the package imports, as `@wakariyasu/session-status/lang/<pack>.js`. Absent for a language without a pack.
  - `labels`: the words to put over those of the pack (every word for a language without a pack).
- `<script type="application/json" id="data">`: the report.
- `<div id="app" lang="…"></div>`: empty; the package draws the page into it.

## Using the parts

`@wakariyasu/session-status/components` exports the parts of the page as Vue components, for a page of your own. Importing it draws nothing and reads no report from the document; mount the parts in your own Vue app. It imports `vue` and `lucide/dist/esm/icons/` by name: resolve them with the import map shown above, or let your bundler resolve them from the package's `dependencies`.

The report is the JSON that the skill's `build.py` checks; its keys are described in [the reference of the skill](https://github.com/kulikala/wakariyasu/blob/main/skills/session-status/references/status-page.md). Every component takes `L`, the words of the page: an object from word key to text, such as the default export of `@wakariyasu/session-status/lang/en.js` or `lang/ja.js`. A section whose part of the report is empty draws nothing.

| Component | Props | What it draws |
|---|---|---|
| `StatusPage` | `data` (the report), `L` | The whole page, with the user's input kept in the browser |
| `PageHeader` | `title`, `asOf`, `tasks`, `L` | The title, and a bar that counts the tasks by state |
| `GoalSection` | `text` (the report's `goal`), `L` | The current goal |
| `InstructionSection` | `text` (the report's `instruction`), `L` | The latest instruction |
| `StatusSection` | `status`, `L` | The latest status |
| `ProcessesSection` | `processes`, `L`, `notes` | The process of each effort, with a note box on each step |
| `TasksSection` | `tasks`, `L`, `notes`; emits `jump` with a decision's number | The task table, with a note box on each task |
| `DecisionsSection` | `decisions` (each with an `options` array, empty for a question without options), `L`, `answers` | The decision questions |
| `ExtraSections` | `sections`, `place` | The report's own sections (the key `sections`) placed at `place` |
| `AnswerSheet` | `text`, `failed` (true after the copy button failed), `L`; exposes `select()`, which selects the text | The text the copy button copies, for copying by hand |
| `ReplyTray` | `v-model` (the message to the agent), `decisions`, `answered` (a function that tells whether a decision is answered), `noteCount`, `progressText`, `copyLabel`, `copied`, `L`; emits `jump` with a decision's number, and `copy` when the copy button is pressed | The bar at the bottom of the page with the progress, the message box and the copy button. It shows what you pass and copies nothing itself; `StatusPage` shows how the page computes these values |

The components that take the user's input write it into an object made with Vue's `reactive()` that you create and pass in: `notes` keyed by the task's index (`TasksSection`) or by `<process index>-<step index>` (`ProcessesSection`), counting from 0, and `answers` keyed by each decision's `number`, with `{ choice, note }` filled in for every decision. `buildAnswerText({ data, decisions, answers, overall, taskNotes, processNotes, L })` returns the text the copy button copies, where `overall` is the message to the agent and `taskNotes` and `processNotes` are the two `notes` objects.

The parts are styled by the package's stylesheet. `@wakariyasu/session-status/components` exports it as `styles`, a string of CSS, together with `installStyles()`, which puts it into the document once.

## Language files

`dist/lang/<code>.js` is a module whose default export is the words of `skills/session-status/lang/<code>/labels.json`, written when the package is built.
