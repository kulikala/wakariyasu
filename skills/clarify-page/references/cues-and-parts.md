# Cues and the `wk-` parts

An effort is a line of work identified by an `id`, and a page may show several. `wk-effort` and `wk-efforts-index` lay out each effort's own state, instruction, deadlines and sections; `wk-tag` with `kind="effort"` only marks an item with the color of its effort, inside content the page writes itself.

The `wk-` parts are listed with their attributes in `references/page-parts.md` of the `compose-page` skill. This table says which part carries which cue, so that a hand-made cue on an existing page can be replaced by it. A part brings the policy with it: parts of one kind look and behave alike on every page, so readers recognize them.

| The reader needs to tell | Hand-made version on the page | Part |
|---|---|---|
| Which section is which, and the page's point in time | a title line with dates and counts written by hand | `wk-header` |
| The goal, or the latest instruction | a bold paragraph or a quote | `wk-goal`, `wk-instruction` |
| Where things stand, sorted as done, running, next or blocked | colored lines or a list with words in color | `wk-status` |
| What was produced and where to open it | a list of links | `wk-deliverables` |
| Which questions wait for the reader and what the options are | a numbered list with options in prose | `wk-decisions` with `answer`, and one `wk-reply-tray` on the page |
| The state of each piece of work in a list of work items whose columns are the item, its state and notes | a table with colored cells | `wk-tasks` |
| How near a date is | dates written in text, or a colored date | `wk-deadlines`, `wk-date-chip` |
| Which line of work an item belongs to, when the whole page is laid out by line of work | a color or a prefix in the title | `wk-effort`, `wk-efforts-index` |
| Which line of work a single item belongs to, inside content written by hand | a colored dot or prefix | `wk-tag` with `kind="effort"` |
| A kind or a neutral label | a colored word | `wk-tag` with `kind="plain"` |
| A note, a warning or a settled point that must not be missed | a colored box written by hand | `wk-callout` with the `tone` that fits (`note`, `warn` or `decided`) |
| A region that only some readers open | a hand-made toggle | `wk-fold` |
| A section of another kind, on a page that uses parts | a framed block | `wk-custom` |

Parts do not cover icons or the choice of heading words; those follow the policy in `SKILL.md`. A figure the parts do not draw (a chart, a map) stays hand-made, and so does a table with further columns that the reader compares; both take the colors and shapes of a part shown on the same page for the same things.
