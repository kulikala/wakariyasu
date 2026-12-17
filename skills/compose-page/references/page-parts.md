# The `wk-` parts

HTML elements from `@wakariyasu/session-status` (the version in this skill's `package.json`) for the sections that recur in pages for decisions and progress: what waits for the reader, what is due, what was handed over, what was decided. The same package draws the status page of the `session-status` skill, and without options the parts keep that page's look (small grey headings on a beige and blue palette). A page built only from parts in that look reads as a report of an agent's work, so fit the parts to the page as "Fitting the parts to the page" describes, and use a part only for a section that needs it. The template `assets/single-file-page.html` loads them: `installStyles` from `components.js` first, then `defineElements` from `elements.js`.

## When a part fits and when it does not

Use a part when the page needs one of the things below.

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
| `wk-reply-tray` | the way back: a box for an overall message, the count of answers, the copy button that copies the whole answer text, and a button that opens the answer sheet. Place it once when any part on the page takes an answer or a message (`wk-decisions` with `answer`, or a part with `messages`) |
| `wk-answer-sheet` | the full text of the answer, so that readers can check what they copy. Place it with `wk-reply-tray`, whose button opens it; the tray still copies without it |
| `wk-page` | the whole status page from one report; use it instead of the single parts when the content is a session status |

Write the page by hand, without a part, when:

- the content is not one of the kinds above, such as a comparison of numbers, a diagram or prose with its own structure (`wk-custom` takes content that has no kind of its own).
- the page needs a form the parts do not draw (a chart, a map, a table with its own columns). Keep its colors and the `read` class consistent with the parts around it.
- the page is for a reader who will not answer or track anything, and one paragraph says it.

## Replacing a hand-made block on a page you revise

On a page that loads the parts (its module script imports the elements module of `@wakariyasu/session-status`, or it already contains `wk-` elements), a hand-made block that the reader uses for what a part is for takes that part. Judge by what the reader does with the block, not by how it looks, and match it with the table in "When a part fits and when it does not". A question answered by choosing among options takes `wk-decisions` with `answer` and one `wk-reply-tray`; a list takes `wk-tasks` only when its columns are the item, its state and notes; the line of work of one item inside hand-written content takes `wk-tag` with `kind="effort"`.

On a page that loads no parts, keep the hand-written markup, unless readers are to answer and send the answers back: then move the page onto the template of `references/single-file-page.md`, because the parts carry the answers back and hand-written markup does not.

## Fitting the parts to the page

- Headings: a section part draws a heading only when it has the attribute `heading`. Write the page's section headings yourself, in the page's style, and give the part none. With `fold` the fold's summary names the section instead.
- Colors: the parts draw with CSS custom properties, one per color role: `--color-page` (the page background), `--color-panel` (cards and tables), `--color-sunk` (table headers and recessed areas), `--color-ink` (text), `--color-muted` (secondary text), `--color-line` (borders), `--color-accent` (selected options, buttons, links), `--color-accent-soft` (the background of a selected option), `--color-accent-ink` (text on the accent), and `--color-decision` and `--color-decision-soft` (decision numbers and the notice of open decisions). Set each one the page uses in the page's own `<style>`, outside any `@layer` (the parts' defaults sit in a layer, and an unlayered value wins): the light value on `:root`, and the dark value in the page's dark blocks (`prefers-color-scheme: dark` and `[data-theme="dark"]`, as `references/single-file-page.md` shows). A property with no dark value keeps its light value in the dark appearance. To color one part apart from the rest, give it `accent`.
- Styles: the `wk-` elements draw their content in the page's own document, without a shadow DOM, so that the copy button and the link cards the template installs (`installCopySelection` and `installLinkCard`) reach them and their colors follow the page's custom properties. The parts reset the browser's default styles only inside elements with the attribute `data-wk`, which every `wk-` element adds to itself, so the page keeps its own lists, headings, buttons and body colors. A rule of the page, on the other hand, that targets an element by its tag (`a`, `table`, `button`) and is written outside any `@layer` overrides the parts' own styles for the elements inside the parts, because the parts' styles sit in layers. Write such rules inside a layer, as the template `assets/single-file-page.html` does with `@layer base`, or scope them to a class or an element of the page that holds no part.
- Words: `words` replaces words of one part, such as the names of its table columns or the words of a legend. An empty word hides the header row of the decision options.
- Layout and fields: the attributes in the table below change a part's colors, words, form and inputs. Choose them by what the readers of the section do.

| Element | Attribute | Values and effect |
|---|---|---|
| every part except `wk-page`, `wk-tag`, `wk-fold`, `wk-reply-tray` and `wk-answer-sheet` | `accent` | one CSS color, or two separated by a space for the light and the dark appearance; sets `--color-accent`, `--color-decision` and their soft variants for this part only |
| the same parts as `accent` | `words` | a JSON object whose keys are words of the language pack (`colTask`, `colState`, `colNotes`, `colNumber`, `colOption`, `colOptionDetail`, `deadlineColDate`, `deadlineColText`, `deadlineColEffort` and the others in the pack) |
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
- A part used without `wk-page` counts as placed alone, even when several are placed together. A part placed alone shows an input field only when the page gives it the attribute for one:
  - `messages` on `wk-tasks`, `wk-processes`, `wk-status`, `wk-deliverables` and `wk-deadlines`: a message field on each item;
  - `messages` on `wk-goal`, `wk-instruction`, and on a `wk-custom` with a `heading`: one message field for the whole section;
  - `answer` on `wk-decisions`: the answer fields.

  With `defineElements({ standalone: false })`, or inside `wk-page`, every part shows all its fields without `messages` or `answer`.
- `scope` takes the `id` of an effort. It saves the answers of a part under that effort and puts them in that effort's part of the answer text; a part without `scope` belongs to the page as a whole.
- Decision numbers run through the page, across efforts.
- Saved answers are read back once when the page opens; a part added afterwards may lose its saved answers.
- Keep Vue's mount point apart from the parts: Vue's template compiler drops the JSON children of elements it compiles. Put the parts in an element that Vue does not mount.
- Words come from `defineElements`: `lang` names a language pack of the package, and `labels` adds or replaces words. An artifact has no import map, so only `labels` works there; `references/single-file-page.md` says how to import the pack by its URL and pass it as `labels`.

## Attributes and data

Attributes common to `wk-goal`, `wk-instruction`, `wk-status`, `wk-deliverables`, `wk-processes`, `wk-tasks`, `wk-decisions`, `wk-deadlines`, `wk-efforts-index` and `wk-custom`: `heading` (see "Fitting the parts to the page"), `heading-id` (the id of the heading, which readers can jump to), `fold` (the summary text the fold shows next to its toggle; setting it wraps the section in a fold) and `fold-open` (the fold starts open).

| Element | Attributes | JSON child |
|---|---|---|
| `wk-page` | `lang`, `today` | the whole report (`data`) |
| `wk-header` | `page-title`, `as-of` | tasks (`tasks`), used for the counts |
| `wk-goal`, `wk-instruction` | `text`, `scope`, `messages` | text (`text`) |
| `wk-status` | `scope`, `messages` | status items (`status`) |
| `wk-deliverables` | `scope`, `messages` | items (`items`) |
| `wk-processes` | `scope`, `messages` | processes (`processes`) |
| `wk-tasks` | `scope`, `messages` | tasks (`tasks`) |
| `wk-decisions` | `scope`, `answer` | decisions (`decisions`) |
| `wk-deadlines` | `today` (YYYY-MM-DD; the date on the reader's device when absent), `view` (`board`, `timeline`, `list`), `show-effort`, `scope`, `messages` | items (`items`); each item's `text` is its title and `notes` its explanation |
| `wk-efforts-index` | `today` | efforts (`efforts`); taken from the `wk-effort` elements on the page when absent |
| `wk-effort` | `index` (position of this effort, counting from 0), `total` (number of efforts; the "n / total" label shows only when it is above 1), `today` | the effort (`effort`); the child HTML after the JSON is shown below the effort's own sections |
| `wk-custom` | `markdown`, `html`, `scope`, `messages` | an object whose keys are the attributes, so that long Markdown goes in JSON; `markdown` as a list of strings draws a bulleted list with one item per string; also `callout`, one object with `tone` and `text` as for `wk-callout`, or a list of them |
| `wk-callout` | `tone` (`note`, `warn`, `decided`), `text` | text (`text`) |
| `wk-date-chip` | `date` (YYYY-MM-DD), `today` | |
| `wk-tag` | `name`, `kind` (`effort`: a dot and the effort's color; `plain`: a neutral label; the default is `plain`), `hue` (a number of degrees, 0 to 360, for the color of an `effort` tag; the same name always gets the same hue when absent) | |
| `wk-fold` | `summary`, `open` | none; the child HTML goes inside |
| `wk-reply-tray`, `wk-answer-sheet` | | |

`wk-date-chip` shows the date as month and day with how near it is to `today` (days over, today, tomorrow, or days ahead), tinted by whether it is past, within a week or later; a date that does not parse is shown as written.

Markdown in `wk-custom` and in decision context covers paragraphs, small headings, lists, bold, inline code, code blocks, links, tables and quotations. HTML in `wk-custom` is shown as written, so it holds only what you wrote, never text a reader typed.
