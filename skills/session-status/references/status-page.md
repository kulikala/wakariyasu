# The status page

The page shows a session-status report. The reader sees what the session aims at, where each effort stands, what was produced, and what they need to decide. On the page the user answers the decisions, writes notes, messages and instructions, and copies all of it as one text to paste into the session.

You describe the report in a JSON file, and `scripts/build.py` turns it into the page. Paths starting with `scripts/` are relative to the skill's folder.

## Steps

1. Compose the report as `SKILL.md` describes, including "Check before sending".
2. Put it into a JSON file (see "The JSON report"), kept outside the user's work folders and reused for every later report of the session.
3. Build the page and hand it over (see "Build and hand over the page"). When the build writes no page and names a key, fix that key in the JSON and build again. When it builds with warnings, it read a departure from the shape below in the way it found clear; follow the warnings in the next report's JSON.
4. Write the reply as "Where the report goes" in `SKILL.md` says; for an HTML file, give its location in place of a link. In a new conversation, ask the user for the page's link if you do not have it, so that you update that page instead of publishing a second one.

The build needs Python 3.9 or later. Without it, write the report in the reply and say the page could not be built.

## The JSON report

The page is a list of sections drawn in order, with the efforts placed among them. The top level holds these keys. The sections of the top-level `sections` list are the page sections; those inside an effort are the effort's sections.

| Key | Content |
|---|---|
| `schemaVersion` | Required: `3`. A report of version 1 or 2 is still read, as the same content in a fixed order with no efforts, and the build warns; write version 3. |
| `title` | Required. The page title. Name what the session works on. |
| `lang` | The language code of the page being produced (see "Words on the page"). |
| `pageId` | The name under which the page keeps the user's unsent answers (see "What the page keeps"). Give it once and keep it. |
| `efforts` | Required. The efforts, in order. Give an empty list when the work is not divided. |
| `sections` | Required. The page's own sections, in the order they are drawn. Give an empty list when the page has none besides the efforts. |
| `asOf` | Leave it out. `build.py` writes the time of the build. |
| `labels` | Single words of the page that replace the pack's (see "Words on the page"). |

An effort holds `id` (required; unique in the page; the same through every update, even when the name or description changes, because the page ties the user's instructions and answers to it), `name`, `state` and `sections` (all required), and these optional keys: `emoji`, `sub` (one line of description), `hue` (the color of the effort, a number of degrees; left out, it follows the order of the efforts) and `fold`. `state` is one of `run` (being worked on), `done` (finished), `wait` (stopped until the other efforts finish or a condition is met), `hold` (stopped until the user gives an instruction) and `archive` (no longer tracked). You set it from where the effort stands. When the user gives an instruction, the instruction changes it as the table in "What to do for each instruction" says, and holds until you report a different state.

### Sections

A section is an object with `type` and the keys of that type. Every section may also carry `id` (the target of a link into the page), `heading` (to replace the printed heading) and `fold` (see "Folding"). The page draws the sections in the order of the list, and the sections of an effort in the order of its list.

| `type` | Shows | Keys |
|---|---|---|
| `goal` | What the work as a whole is doing, and why | `text` |
| `instruction` | What the latest request asked for, and why | `text` |
| `status` | Where things stand now: what finished, what is running or stopped, what comes next | `text`, or `items` (each with `kind`, the status of the point: `done`, `running`, `blocked` or `next`; `text`; `id`; and `tag`). Write one point in each item, without a label that names its kind. |
| `deliverables` | What the work produced, for the user to open | `items`, each with `kind` (the sort of thing it is, such as an artifact, a file or a pull request) and `name` (both required), `sub`, `href` and `tag` |
| `processes` | The stages of the work from start to end, with their states | `processes`, each with `tag` and `steps` (see "Processes") |
| `tasks` | The work, with a state for each task | `tasks`, each with `task` and `state` (required), `id`, `tag`, `decision` (the number of a decision in the page that it waits for; only with `waiting_decision`) and `notes` |
| `decisions` | What the user must decide | `decisions` (see "Decisions") |
| `deadlines` | Dates the user or the work is bound to | `items`, each with `date` (a day, year-month-day) and `text` (required), `notes`, `id`, `tag` and, in a page section only, `effort`. `text` is the title, a few words that name what is due; `notes` holds the explanation, drawn under the title |
| `custom` | What the reader needs and no other type has a place for | `heading` (required), and one of `markdown`, `html`, `callout` |
| `effortsIndex` | One row for each effort: state, the tasks by state, the next deadline, and the number of decisions waiting. The page computes the values. | none; page sections only |
| `efforts` | The place where the efforts are drawn, in the order of `efforts` | none; page sections only |

`state` of a task or a step is one of `done`, `in_progress`, `waiting_process`, `waiting_decision`, `not_started`, `problem` and `cancelled`, which stand for the seven states in the state table of `SKILL.md`, from ✅ to ⛔ in table order. For a state you made up, give `{ "emoji": …, "label": … }`.

A page holds at most one `efforts` section and one `effortsIndex` section. A page with efforts must hold an `efforts` section. Sections listed before it are drawn above the efforts, and those after it below.

Text fields are plain text. A blank line starts a new paragraph, lines that start with `- ` make a list, lines that start with a number and a period make a numbered list, text between `**` is shown in bold, text between backticks is shown as code, and an http or https URL becomes a link. Write the full URL of an artifact or page the user should open to decide. When you know its title, write the link as `[title](URL)`, so that the user can tell the links apart. Any other markup is shown as written.

### Dividing the work into efforts

Divide when the user would speak of the pieces separately: the request they serve, the deliverable, or the repository or project differs. Do not divide a single piece of work; one effort, or no effort with the sections on the page, is right when the work is one thing.

Put in the page's own sections what concerns the page as a whole (an overview, the efforts' index, decisions that belong to no effort, deadlines to see in one list) and in an effort's sections what concerns only it.

### Tags

A `tag` is a short label on an item of a status, task, process, deliverable or deadline, showing which items belong together: a stream of work inside an effort, a kind of deliverable, a project. Spell a tag the same way everywhere. A tag carries no color; the color belongs to an effort, which an item of a page section names with `effort`.

### Messages on items

The user can write a message to you on any part of the page: the goal, the instruction, a `status` section with `text` (one message for the whole text) or each of its `items`, and each task, process step, deadline, deliverable and custom section. The messages come back to you in the text the user copies from the page.

Until the user copies them, the page keeps the messages in the user's browser, each under a key that names its place:

- a `goal`, `instruction`, or `status` section with `text`: the section's `id`, or else its `type`;
- a custom section: its `id`, or else its `heading`;
- a task, process step, deadline or status item: its `id`, or else the values of its text keys (`task` of a task, `step` of a step, `date` and `text` of a deadline, `kind` and `text` of a status item);
- a deliverable, which has no `id` key: its `name` and `href` together.

### Deadlines

A `deadlines` section may sit in an effort or in the page; put each deadline where its reader will look, and write a date in one place only. In an effort, the items are that effort's deadlines. In the page, an item with `effort` (the `id` of an effort) is that effort's deadline too, and a page `deadlines` section with no items gathers the deadlines of all efforts. The header of an effort and the index show the deadlines from both places: the oldest overdue one, or else the next one, with a link to the rest.

### Processes

A process shows the stages of an effort from start to end, done and to come as far as known, including stages after this session, so the user can comment on a stage before the work reaches it. It is not a copy of the latest status or the tasks.

Give a process whenever the work goes beyond a single request: several tasks follow one another, or a sequence of stages has become visible. Leave it out for a one-off request, where a process would only repeat the task. An effort may hold several processes, each with its `tag` and `steps` in order. Each step has these keys:

- `step` (required): the stage's name, a short label that the user takes in at a glance. The page numbers the steps, so the name carries no number.
- `id`: keeps the user's message on the step through updates (see "Items you give an id").
- `state` (required), as in `tasks`.
- `notes`: one short line under the name, for what the user should see without opening the step.
- `detail`: a description of any length, in the text format above, shown when the user opens the step. Write what the user needs to understand the stage or to comment on it.

### Decisions

A decision belongs to an effort by being placed in a `decisions` section of that effort; one in a page `decisions` section belongs to none. A decision has `id` (unique in the page), `number` (unique in the page; the number the user answers with) and `question` (all required), `context`, `tag`, `multiple` and `options`, or `groups` in place of `multiple` and `options`. Each option has `letter` and `text` (required) and an optional short `label` that names it. Mark at most one option `recommended`, and put it first, with letter A, as `asking.md` orders the options; the build refuses a report that marks two, or marks one that is not first. For a question the user answers in writing, leave out `options`. Write the question in the form `asking.md` gives.

- The page prints the "(recommended)" mark from `recommended: true`, and the question number next to a task's state from the task's `decision` key; do not write either into the text.
- `multiple` lets the user choose more than one option; set it when the options do not exclude each other.
- `groups` asks for several choices in one question, such as a kind and a quantity. Each group has `label` (required), `options` and an optional `multiple`, and is answered on its own; its recommended option, if any, comes first in the group. The letters run on across the groups (A to C in the first, D to F in the next), so a pasted answer such as `B, E` names one option of each. Use groups only when the choices belong to one decision.
- The user's answer is kept under the decision's `id`. Keep the `id` through every update; give a new `id` when you change what the question asks, because the old answer does not answer the new question. Remove a settled decision from the report.

### Items you give an id

Give a task, process step, deadline or status item an `id` when you expect to reword it. Without one, the user's message on it is kept under its text keys (see "Messages on items") and is lost when you change them. A custom section without an `id` likewise loses its message when you change its `heading`.

### Custom sections

A `custom` section holds exactly one of `markdown`, `html` and `callout`, chosen by what the reader needs:

- `markdown`: a string of Markdown for prose, lists and tables, or a list of strings for a bulleted list with one item per string; an item takes inline Markdown only (bold, code, links).
- `html`: markup, for a table or a figure that markdown cannot express.
- `callout`: one object or a list, each with `tone` (`note` for an aside, `warn` for a caution, `decided` for something decided) and `text`.

### Folding

A `fold` on a section draws the section inside a summary that the reader opens. Give the summary text as a string, and the section starts closed; or give an object with `summary` (the text) and `open` (`true` to start open). The page shows the summary in place of the section's heading. A `fold` on an effort keeps the effort's header (name, state, instruction, deadline) visible and folds its sections. Use it for material that a reader who knows the state does not need at once, such as long background or a completed stage. A note on a task, a step or a decision (`notes`, `context`) may be an object with `summary` and `text`, which folds that note alone.

## Words on the page

`build.py` puts the page's fixed words in from `lang/<code>/labels.json` of this skill, where `<code>` is the report's `lang`; without `lang` the page is in English. Do not open `scripts/template.html` or fill in words yourself.

For a language without that file, pass the labels file you made for the skeleton ("Structure of the report" in `SKILL.md`) with `--labels <file>`; without it `build.py` stops and names the command that makes one.

With a language that has a pack, `--labels <file>` changes single words: the file holds only those keys.

For a report in a language that has a language pack, also apply the section for session-status in `skills.md` of that pack (in the `lang/` folder of the `writing-rules` skill), if it has one.

## Build and hand over the page

Run one of these commands:

```
python3 -B scripts/build.py <report>.json --artifact -o <page>.html   # for Claude artifacts and for drawing in the conversation
python3 -B scripts/build.py <report>.json --fragment -o <page>.html   # instead, when the drawing or publishing tool adds its own document skeleton
python3 -B scripts/build.py <report>.json -o <page>.html              # to hand over an HTML file
```

- The three pages carry the same report. A page built without an option or with `--artifact` is a complete document that starts with `<!DOCTYPE html>`; `--fragment` leaves out the DOCTYPE, `html`, `head` and `body` and the charset and viewport meta. `--artifact` and `--fragment` load the code without an import map, because the host runs scripts of its own before the page's, those scripts can start loading modules, and Firefox before version 162 refuses an import map once a module load has started. Use `--fragment` when the instructions of the drawing or publishing tool say that it adds its own document skeleton around what it is given, or tell you to leave those parts out; otherwise use `--artifact`. Give the tool the built page unedited, so that it matches the report in the JSON file; to change its form, build it again.
- The page loads the code that draws it (the package `@wakariyasu/session-status`, with Vue, marked and Lucide icons) from jsDelivr when it opens, so the user needs a network connection, and a host must allow jsDelivr. Each file it loads is an exact version. The page carries the hash of every such file, and the browser does not run a file that differs from its hash.
- When the environment offers a way to give a published page a database of its own for each user (Claude artifacts can; look for a tool or capability for declaring one), publish the page with that database declared, under rules that let each user read and write only the folder `data/users/<their own user id>/`. The page saves its drafts in one document in that folder, named after `pageId`. After each publish, read the declaration and the rules back and check that the published version carries both; if either is missing or differs, fix it and publish again before you give the user the link. Without them, as where the environment offers no such database, the page silently keeps drafts in the browser only.

## What the page keeps

The page keeps the user's unsent answers, instructions and notes in the browser's localStorage, under `pageId`; with the per-user database declared as described under "Build and hand over the page", it keeps them there too, so that they follow the user to another device; when the two copies differ, the newer value of each item wins. When the page opens it puts each back on the decision, task, step or effort with the same `id` (or, for a task or step without one, the same text). What belongs to an item that is gone is dropped, and the page tells the user when a written answer was dropped.

Copying the answers does not clear them. They stay on the page until the user clears them or the item leaves the report, so a rebuilt page shows them again. An instruction is the exception: it is kept only while the effort's state is the one it was sent in, and drops once you change that state.

A page without `pageId` shares one stored place with every other such page opened from the same place. Nothing the user enters reaches you until they paste it into the session.

## When the answers arrive

The user pastes a text that begins with a heading naming the page, a line with the time of copying, and a rule. It holds all of the user's answers at that time, not an addition to an earlier paste: an answer given earlier and absent from the text has been taken back.

- A decision with an answer gives the decision's number and question, the effort it belongs to (when it belongs to one), the chosen options, and the user's message. A decision with neither is left out of the text and is still open. If an answer names a letter that is not an option of its question, or the text does not match the questions you asked, ask the user what they meant.
- The instructions to efforts give, for each effort, the instruction and the effort's state on the page when the answers were copied. Act on it as the table below says, and write the new state of the effort in the next update.
- The messages on the parts of the page (the goal, the instruction, status, tasks, process steps, deadlines, deliverables and custom sections) are listed with their part, those of an effort under the effort; the message at the end is the user's word on the whole report.
- A line that cancels an instruction (an instruction cancelled, with the effort's state when the answers were copied) tells you the user withdrew an instruction they sent before. Do not carry it out. If you changed the effort's state after that, as the instruction asks, you have already carried it out; leave the work as it is, and say so in the next update. An instruction that leaves the state unchanged (report status) cannot be told this way, so treat it as carried out only if you did it.

### What to do for each instruction

The instruction acts on one effort; the other efforts go on. An instruction not in the list, written by the user in the other instruction, is carried out as written; when you can read which listed instruction it matches, change the state as that instruction does.

| Instruction | What you do | State afterwards |
|---|---|---|
| Report status | Keep working, and write where the effort stands: what is finished, what is half done, what is awaited. Put it in the effort's `status` section, in more detail than usual. | unchanged |
| Top priority | Work on this effort before the others, and let the others move behind it without stopping them. List this effort first. | `run` |
| Put off | Stop at a good break and take up the other efforts. When they are done, resume this one without waiting for an instruction. State "the other efforts" as what the effort waits for, in the effort's `sub` and its `status` section. | `wait` |
| Wait | Stop at a good break and wait for an instruction to resume, or for the condition the user wrote in the other instruction. Resume when the condition is met. State what you wait for, in the effort's `sub` and its `status` section. | `wait` |
| Stop at the next break | Finish the current task, then stop. Resume only when the user gives an instruction. | `hold` |
| Stop now | Stop even in the middle of work. Leave unfinished changes as they are, and write on the page what was left half done. Resume only when the user gives an instruction. | `hold` |
| Resume | Continue from where the work stopped. | `run` |
| Resume, for a finished effort | Take up the finished effort again. What to do comes from the other instruction; when none is written, ask the user. | `run` |
| Keep as done | Start no new work and end with the present result. Mark the tasks that remain as cancelled, with the reason that the user's instruction ended the effort. | `done` |
| Archive and stop tracking | Stop the work and take the effort off the page's list. Remove the effort from `efforts` in the next update (the page does not hide an archived effort by itself); the answers and instruction saved for it are then dropped. | `archive` |

An instruction may arrive for an effort whose state you changed after the user opened the page. When it no longer fits the state (for example, resume for an effort already running), do what its purpose asks if anything is left, and otherwise say in the next update that it is already so.
