# The `wk-` parts

HTML elements from `@wakariyasu/session-status` (the version in this skill's `package.json`) for the sections that recur in pages for decisions and progress: what waits for the reader, what is due, what was handed over, what was decided. A part draws its section in a form that works the same on every page, and the parts collect the readers' answers for the agent without extra code. The same package draws the status page of the `session-status` skill (a page that reports an agent's work: a header with counts of tasks, then goal, status, tasks and decisions, each under a small grey heading, on a beige and blue palette). Without options the parts keep the status page's look. A page built only from parts, in that look and in the status page's order, reads as a status page, and readers then take it for a report of an agent's work. Set the page's title area, section headings, palette and order of sections from its subject and its readers, give the parts the page's colors and headings as "Fitting the parts to the page" describes, and use a part only for a section that needs it. The template `assets/single-file-page.html` loads them: `installStyles` from `components.js` runs first, so that the parts match the rest of the page and the copy button reads their text, and then `defineElements` from `elements.js` registers the elements.

## When a part fits and when it does not

Use a part when the page needs one of the things below. Parts of one kind look and behave alike across pages, so readers recognize them, and the page keeps the store of answers, the folding and the hover tint without writing them.

| Part | Use it when the page needs |
|---|---|
| `wk-header` | the title area of the status page: a title with the point in time of the content, counts of tasks, and a notice of the decisions still open. A page with its own title area writes the title by hand |
| `wk-goal`, `wk-instruction` | the goal, or the latest instruction, stated as a sentence |
| `wk-status` | the state of things sorted by done, running, next and blocked |
| `wk-deliverables` | what was produced, with where it is, so that readers can open it |
| `wk-processes` | steps of a way of working, each with its state |
| `wk-tasks` | a list of tasks with states, linked to the decisions they wait for |
| `wk-decisions` | questions the reader answers by choosing an option, with an optional note |
| `wk-deadlines` | dates laid out as a board, a timeline or a list, with how near each is |
| `wk-efforts-index`, `wk-effort` | several lines of work (each one an effort, identified by its `id`) on one page, each with its own state, instruction, deadlines and sections |
| `wk-custom` | a section that the kinds above do not cover, written as Markdown, HTML or a callout |
| `wk-callout` | one note, warning or settled point that readers must not miss |
| `wk-date-chip`, `wk-tag` | a date with its nearness, or a label, inside text or a table you write yourself |
| `wk-fold` | collapsing a region you wrote |
| `wk-reply-tray` | the way back: a box for an overall message, the count of answers, the copy button that copies the whole answer text, and a button that opens the answer sheet. Place it once when any part on the page takes an answer (`wk-decisions` with `answer`, `wk-tasks` or `wk-processes` with `messages`) |
| `wk-answer-sheet` | the full text of the answer, so that readers can check what they copy. Place it with `wk-reply-tray`, whose button opens it; the tray still copies without it |
| `wk-page` | the whole status page from one report; use it instead of the single parts when the content is a session status |

Write the page by hand, without a part, when:

- the content is not one of the kinds above, such as a comparison of numbers, a diagram or prose with its own structure; a part used for something it was not made for gives readers a wrong cue about what the section is. `wk-custom` takes the content that has no kind of its own.
- the page needs a form the parts do not draw (a chart, a map, a table with its own columns). Draw it by hand and keep its colors and the `read` class consistent with the parts around it.
- the page is for a reader who will not answer or track anything, and one paragraph says it.

When the page asks readers to decide, a part for the decisions and the tray give the agent the answer in one copy; building the same by hand loses that.

## Replacing a hand-made block on a page you revise

On a page that loads the parts (its module script imports the elements module of `@wakariyasu/session-status`, or it already contains `wk-` elements), a hand-made block that the reader uses for what a part is for takes that part, so that readers meet the same form they know from other pages. Judge by what the reader does with the block, not by how it looks:

| What the reader does with the block | Part |
|---|---|
| learns what the page is about, the point in time it describes and the counts of its items | `wk-header` |
| reads the goal or the latest instruction | `wk-goal`, `wk-instruction` |
| sees where things stand, sorted as done, running, next or blocked | `wk-status` |
| sees which step of a way of working has been reached, with each step's state | `wk-processes` |
| opens what was produced | `wk-deliverables` |
| answers a question by choosing among options | `wk-decisions` with `answer`, and one `wk-reply-tray` |
| checks the state of each work item in a list whose columns are the item, its state and notes | `wk-tasks` |
| watches how near a date is | `wk-deadlines`, `wk-date-chip` |
| tells which line of work an item belongs to | `wk-effort` and `wk-efforts-index` for a page laid out by line of work; `wk-tag` with `kind="effort"` for one item in hand-written content |
| does not miss a note, a warning or a settled point | `wk-callout` |
| opens a region only when needed | `wk-fold` |

On a page that loads no parts, keep the hand-written markup, unless readers are to answer and send the answers back: then move the page onto the template of `references/single-file-page.md`, because the parts carry the answers back and hand-written markup does not.

## Fitting the parts to the page

A part takes its colors, its heading and its form from the page, so that it reads as a section of that page.

- Headings: a section part draws a heading only when it has the attribute `heading`. Write the page's section headings yourself, in the page's style, and give the part none. With `fold` the fold's summary names the section instead.
- Colors: the parts draw with CSS custom properties, one per color role: `--color-page` (the page background), `--color-panel` (cards and tables), `--color-sunk` (table headers and recessed areas), `--color-ink` (text), `--color-muted` (secondary text), `--color-line` (borders), `--color-accent` (selected options, buttons, links), `--color-accent-soft` (the background of a selected option), `--color-accent-ink` (text on the accent), and `--color-decision` and `--color-decision-soft` (decision numbers and the notice of open decisions). Set each one the page uses in the page's own `<style>`, outside any `@layer` (the parts put their default colors in a layer, and a value outside a layer wins over one inside): the light value on `:root`, and the dark value in the page's dark blocks (`prefers-color-scheme: dark` and `[data-theme="dark"]`, as `references/single-file-page.md` shows for an artifact). The page's values then replace the parts' default colors in both appearances. A property set on `:root` only, with no dark value, keeps that light value in the dark appearance too. To color one part apart from the rest, give it `accent`.
- Words: `words` replaces words of one part, such as the names of its table columns or the words of a legend. An empty word hides the header row of the decision options.
- Layout and fields: the attributes in the table below change a part's colors, words and form, and which inputs it shows. Choose them by what the readers of the section do: compare items, scan states, or answer.

| Element | Attribute | Values and effect |
|---|---|---|
| every part except `wk-page`, `wk-tag`, `wk-fold`, `wk-reply-tray` and `wk-answer-sheet` | `accent` | one CSS color, or two separated by a space for the light and the dark appearance; sets `--color-accent`, `--color-decision` and their soft variants for this part only |
| every part except `wk-page`, `wk-tag`, `wk-fold`, `wk-reply-tray` and `wk-answer-sheet` | `words` | a JSON object whose keys are words of the language pack (`colTask`, `colState`, `colNotes`, `colNumber`, `colOption`, `colOptionDetail`, `deadlineColDate`, `deadlineColText`, `deadlineColEffort` and the others in the pack) |
| `wk-header` | `kind` | the words above the title that name the kind of page; none when absent |
| `wk-header` | `no-counts`, `no-notice` | hide the counts of tasks, or the notice of open decisions |
| `wk-decisions` | `layout` | `card` (default): each decision in a bordered card whose color shows whether it is answered. `plain`: decisions separated by rules, for a page whose sections have no frames |
| `wk-decisions` | `no-note` | decisions with options show no message field; a decision without options keeps its answer field |
| `wk-tasks` | `columns` | the columns shown, a comma-separated list of `number`, `task`, `state`, `notes`; the task column cannot be hidden and shows even when the list leaves it out. Without `notes`, the button that opens a message sits under the task |
| `wk-tasks` | `layout` | `auto` (default): a table on wide screens and cards on narrow ones. `table` or `cards`: the same form at every width |
| `wk-deadlines` | `views` | the views offered, a comma-separated list of `board`, `timeline`, `list`; with one view there is no switch |
| `wk-deadlines` | `no-legend` | the timeline shows no legend |
| `wk-status` | `layout` | `timeline` (default): the kinds one under another on a line. `grid`: one card per kind, side by side where the width allows |
| `wk-deliverables` | `layout` | `list` (default): rows in one frame. `grid`: one card per item |
| `wk-deliverables` | `no-kind` | the word for the kind does not show; the icon still tells the kinds apart |

## Writing a part

- Options are attributes in kebab-case. Lists and objects go in a child `<script type="application/json">`, read when the element connects and then removed. The name in parentheses in the table's JSON child column is also the JavaScript property of the element: setting that property gives the part the same data.
- The JSON of a part has the shape of the same data in a report of the `session-status` skill; the `references/status-page.md` of that skill lists the required and optional fields.
- Place `wk-page`, if used, before every other `wk-` part. The store is the shared state that keeps readers' answers in the browser's localStorage. Its name comes from the `pageId` of the report that `wk-page` holds, or is a default name when the page has no `wk-page`; the first element that connects creates the store, and its name cannot change afterwards.
- A part used without `wk-page` counts as placed alone, even when several are placed together. With `standalone` left at its default it shows no input field unless the page asks for it: the attribute `messages` on `wk-tasks` and `wk-processes`, or `answer` on `wk-decisions`; `defineElements({ standalone: false })` shows every input. Within `wk-page` every input shows.
- `scope` takes the `id` of an effort. It saves the answers of a part under that effort and puts them in that effort's part of the answer text; a part without `scope` belongs to the page as a whole.
- Decision numbers run through the page, across efforts.
- Saved answers are read back once when the page opens; a part added to the document after the page has opened may lose its saved answers.
- Keep Vue's mount point apart from the parts: Vue's template compiler drops the JSON children of elements it compiles. Put the parts in an element that Vue does not mount.
- Words come from `defineElements`: `lang` names a language pack of the package, and `labels` adds or replaces words. An artifact has no import map, so only `labels` works there; `references/single-file-page.md` says how to import the pack by its URL and pass it as `labels`.

## Attributes and data

Attributes common to `wk-goal`, `wk-instruction`, `wk-status`, `wk-deliverables`, `wk-processes`, `wk-tasks`, `wk-decisions`, `wk-deadlines`, `wk-efforts-index` and `wk-custom`: `heading` (the heading text; without it the part draws no heading), `heading-id` (the id of the heading, which readers can jump to), `fold` (the summary text the fold shows next to its toggle; setting it wraps the section in a fold) and `fold-open` (the fold starts open).

| Element | Attributes | JSON child |
|---|---|---|
| `wk-page` | `lang`, `today` | the whole report (`data`) |
| `wk-header` | `page-title`, `as-of` | tasks (`tasks`), used for the counts |
| `wk-goal`, `wk-instruction` | `text` | text (`text`) |
| `wk-status` | | status items (`status`) |
| `wk-deliverables` | | items (`items`) |
| `wk-processes` | `scope`, `messages` | processes (`processes`) |
| `wk-tasks` | `scope`, `messages` | tasks (`tasks`) |
| `wk-decisions` | `scope`, `answer` | decisions (`decisions`) |
| `wk-deadlines` | `today` (YYYY-MM-DD; the date on the reader's device when absent), `view` (`board`, `timeline`, `list`), `show-effort` | items (`items`) |
| `wk-efforts-index` | `today` | efforts (`efforts`); taken from the `wk-effort` elements on the page when absent |
| `wk-effort` | `index` (position of this effort, counting from 0), `total` (number of efforts; the "n / total" label shows only when it is above 1), `today` | the effort (`effort`); the child HTML after the JSON is shown below the effort's own sections |
| `wk-custom` | `markdown`, `html` | an object whose keys are the attributes, so that long Markdown goes in JSON; `markdown` as a list of strings draws a bulleted list with one item per string; also `callout`, one object with `tone` and `text` as for `wk-callout`, or a list of them |
| `wk-callout` | `tone` (`note`, `warn`, `decided`), `text` | text (`text`) |
| `wk-date-chip` | `date` (YYYY-MM-DD), `today` | |
| `wk-tag` | `name`, `kind` (`effort`: a dot and the effort's color; `plain`: a neutral label; the default is `plain`), `hue` (a number of degrees, 0 to 360, for the color of an `effort` tag; the same name always gets the same hue when absent) | |
| `wk-fold` | `summary`, `open` | none; the child HTML goes inside |
| `wk-reply-tray`, `wk-answer-sheet` | | |

`wk-date-chip` shows the date as month and day with how near it is to `today` (days over, today, tomorrow, or days ahead), tinted by whether it is past, within a week or later; a date that does not parse is shown as written.

Markdown in `wk-custom` and in decision context covers paragraphs, small headings, lists, bold, inline code, code blocks, links, tables and quotations. HTML in `wk-custom` is shown as written, so it holds only what you wrote, never text a reader typed.
