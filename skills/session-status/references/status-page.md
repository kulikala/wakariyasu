# The status page

The status page shows a session-status report as one HTML page. The reader sees what the session aims at, where each effort stands, what was produced, and what they need to decide. On the page the user chooses an option and writes a message for each decision, writes a note on any task or process step, gives an instruction to an effort, writes a message for the whole report, and copies all of it as one text, which they paste into the session.

You describe the report in a JSON file, and `scripts/build.py` turns it into the page. Paths that start with `scripts/` are relative to the folder of the `session-status` skill; run the commands from that folder, or give the full path of `build.py`.

## Steps

1. Compose the report as `SKILL.md` describes, including the polishing in "Check before sending".
2. Put the report into a JSON file (see "The JSON report"). Keep the file outside the user's work folders, and reuse it for every later report of the session.
3. Build the page and hand it over (see "Build and hand over the page"). When the build writes no page and names a key, it could not settle the key's meaning without guessing; fix the JSON and build again. When it builds the page with warnings, it has read a departure from the shape below in the way it found clear; follow the warnings in the JSON of the next report.
4. Write the reply as the "Where the report goes" section of `SKILL.md` says. When the user asked for an HTML file, the reply gives the file location in place of a link.

The build needs Python 3.9 or later. Without it, write the report in the reply and tell the user that the page could not be built.

## The JSON report

The page is a list of sections drawn in order, with the efforts placed among them. The top level holds these keys. The sections of the top-level `sections` list are the page sections; those inside an effort are the effort's sections.

| Key | Content |
|---|---|
| `schemaVersion` | Required: `3`. A report of version 1 or 2 is still read, as the same content in a fixed order with no efforts, and the build warns; write version 3. |
| `title` | Required. The page title. Name what the session works on. |
| `lang` | The language code of the page being produced (see "Words on the page"). |
| `pageId` | The name under which the page keeps the user's unsent answers (see "What the page keeps"). Give it once and keep it. |
| `efforts` | The efforts, in order. Give an empty list when the work is not divided. |
| `sections` | The page's own sections, in the order they are drawn. |
| `asOf` | Leave it out. `build.py` writes the time of the build. |
| `labels` | Single words of the page that replace the pack's (see "Words on the page"). |

An effort is a piece of work the user would name on its own. It holds `id` (required; unique in the page; the same through every update), `name` and `sections` (required), and these optional keys: `emoji`, `sub` (one line of description), `state` (`run`: being worked on; `done`: finished; `wait`: stopped until the other efforts finish or a condition is met; `hold`: stopped until the user gives an instruction; `archive`: no longer tracked; you set it from where the effort stands; when the user gives an instruction, the instruction changes it as the table in "What to do for each instruction" says, and the user's instruction holds until you report a different state), `hue` (the color of the effort, a number of degrees; left out, it follows the order of the efforts) and `fold`. A page with one effort may give it as the single entry of `efforts`, or give no effort and put its sections on the page itself; the second is simpler when the work is one thing.

### Sections

A section is an object with `type` and the keys of that type. Every section may also carry `id` (the target of a link into the page), `heading` (to replace the printed heading) and `fold` (see "Folding"). The page draws the sections in the order of the list, and the sections of an effort in the order of its list.

| `type` | Shows | Keys |
|---|---|---|
| `goal` | What the work as a whole is doing, and why | `text` |
| `instruction` | What the latest request asked for, and why | `text` |
| `status` | Where things stand now: what finished, what is running or stopped, what comes next | `text`, or `items` (each with `kind`, the status of the point: `done`, `running`, `blocked` or `next`; `text`; and `tag`). Write one point in each item, without a label that names its kind. |
| `deliverables` | What the work produced, for the user to open | `items`, each with `kind` (the sort of thing it is, such as an artifact, a file or a pull request), `name`, `sub`, `href` and `tag` |
| `processes` | The stages of the work from start to end, with their states | `processes`, each with `tag` and `steps` (see "Processes") |
| `tasks` | The work, with a state for each task | `tasks`, each with `task` and `state` (required), `id`, `tag`, `decision` (the number of the decision it waits for; only with `waiting_decision`) and `notes` |
| `decisions` | What the user must decide | `decisions` (see "Decisions") |
| `deadlines` | Dates the user or the work is bound to | `items`, each with `date` (a day, year-month-day), `text`, `tag` and, in a page section only, `effort` |
| `custom` | What the reader needs and no other type has a place for | `heading` (required), `icon`, and one of `markdown`, `html`, `callout` |
| `effortsIndex` | One row for each effort: state, the tasks by state, the next deadline, and the number of decisions waiting. The page computes the values. | none; page sections only |
| `efforts` | The place where the efforts are drawn, in the order of `efforts` | none; page sections only |

`state` of a task or a step is one of `done`, `in_progress`, `waiting_process`, `waiting_decision`, `not_started`, `problem` and `cancelled`, which stand for the seven states in the state table of `SKILL.md`, from ✅ to ⛔ in table order. For a state you made up, give `{ "emoji": …, "label": … }`.

A section type that the page needs once is placed once: a page holds at most one `efforts` and one `effortsIndex` section, and a page with efforts holds an `efforts` section, because the efforts are drawn where it stands. Put sections before it for what the reader should meet first, and sections after it for what concerns the page after the efforts.

Text fields are plain text. A blank line starts a new paragraph, lines that start with `- ` make a list, lines that start with a number and a period make a numbered list, text between `**` is shown in bold, text between backticks is shown as code, and an http or https URL becomes a link. Write the full URL of an artifact or page the user should open to decide. When you know its title, write the link as `[title](URL)`, so that the user can tell the links apart. Any other markup is shown as written.

### Dividing the work into efforts

Divide when the user would speak of the pieces separately: the request they serve, the deliverable, or the repository or project differs. The reader then finds each effort's goal, state and decisions in one place, and can open one at a time. Do not divide a single piece of work to fill the shape; one effort, or no effort with the sections on the page, is right when the work is one thing.

Put in the page's own sections what concerns the page as a whole: an overview, the efforts' index, decisions that belong to no effort, and deadlines the reader should see in one list. Put in an effort's sections what concerns only it. An effort keeps its `id` after its name or description changes, because the page ties the user's instructions and answers to it.

### Tags

A `tag` is a short label on an item of a status, task, process, deliverable or deadline, for the reader to see which items belong together. Decide by what the reader would group by: a stream of work inside an effort, a kind of deliverable, a project. Spell a tag the same way everywhere. A tag carries no color; the color belongs to an effort, which an item of a page section names with `effort`. A state or a kind of step (checking, waiting for a push) is not a tag, because the state column carries it.
### Deadlines

A `deadlines` section may sit in an effort or in the page, and you decide where from what the reader needs. In an effort, the items are that effort's deadlines. In the page, an item with `effort` (the `id` of an effort) is that effort's deadline too, and a page `deadlines` section with no items gathers the deadlines of all efforts. The header of an effort and the index show the deadlines from both places: the oldest overdue one, or else the next one, with a link to the rest. Put a deadline where its reader will look, and do not write the same date in two places.

### Processes

A process shows the stages of an effort from its start to its end, done and to come, as far as they are known, including stages after this session. The user sees where the effort stands in the whole and can comment on a stage before the work reaches it. The latest status says what just happened and what comes next, and the tasks list the work of this session; a process is not a copy of either.

Give a process whenever the work goes beyond a single request: several tasks follow one another, or a sequence of stages has become visible. Leave it out for a one-off request, where a process would only repeat the task. An effort may hold several processes, each with its `tag` and `steps` in order. Each step has these keys:

- `step` (required): the stage's name, a short label that the user takes in at a glance. The page numbers the steps, so the name carries no number.
- `id`: keeps the user's note on the step through updates (see "Items you give an id").
- `state`, as in `tasks`.
- `notes`: one short line under the name, for what the user should see without opening the step.
- `detail`: a description of any length, in the text format above, shown when the user opens the step. Write what the user needs to understand the stage or to comment on it.

For a report in a language that has a language pack, also apply the section for session-status in `skills.md` of that pack (in the `lang/` folder of the `writing-rules` skill), if it has one.

### Decisions

A decision belongs to an effort by being placed in a `decisions` section of that effort; one in a page `decisions` section belongs to none. A decision has `id`, `number`, `question` (required), `context`, `tag`, `multiple` and `options`, or `groups` in place of `multiple` and `options`. Each option has `letter` and `text` (required) and an optional short `label` that names it. Mark at most one option `recommended`, and put it first, with letter A, as `asking.md` orders the options; the build refuses a report that marks two, or marks one that is not first. For a question the user answers in writing, leave out `options`. Write the question in the form `asking.md` gives.

- The page prints the "(recommended)" mark from `recommended: true`, and the question number next to a task's state from the task's `decision` key; do not write either into the text.
- `multiple` lets the user choose more than one option. Set it when the options do not exclude each other.
- `groups` asks for several choices in one question, such as a kind and a quantity, so that the user answers the combination at once. Each group has `label` (required, the name of what it chooses), `options` and an optional `multiple`, and is answered on its own; its recommended option, if any, comes first in the group. The letters run on across the groups of a question (A to C in the first group, D to F in the next), so that a pasted answer such as `B, E` names one option of each group. Use groups only when the choices belong to one decision; ask separate questions when each can be decided on its own.
- The numbers run through the whole page, across efforts, so that a pasted answer names one decision.
- The user's answer is kept under the decision's `id`. Keep the `id` of a decision through every update, so that a half-written answer stays with it. When you change what a question asks, give it a new `id`, because an answer written to the old question does not answer the new one. A decision that is settled is removed from the report; its stored answer is dropped by the page.

### Items you give an id

A task and a process step may carry an `id`, which keeps the user's note on the item through updates even after you reword it. Without an `id` the page keys the note by the text of the item, and a note is lost when the text changes. Give an `id` to items that you expect to reword.

### Custom sections

A `custom` section holds exactly one of `markdown`, `html` and `callout`, chosen by what the reader needs:

- `markdown`: a string of Markdown for prose, lists and tables, or a list of strings for a bulleted list with one item per string; an item takes inline Markdown only (bold, code, links).
- `html`: markup, for a table or a figure that markdown cannot express.
- `callout`: one object or a list, each with `tone` (`note` for an aside, `warn` for a caution, `decided` for something decided) and `text`.

Give a `custom` section a `fold` to keep material the reader opens only when they need it out of the way.

### Folding

A `fold` on a section draws the section inside a summary that the reader opens. Give a string for a summary that starts closed, or an object with `summary` and `open`. The summary stands for the section's heading. A `fold` on an effort keeps the effort's header (name, state, instruction, deadline) visible and folds its sections. Use it for material that a reader who knows the state does not need at once, such as long background or a completed stage. A note on a task, a step or a decision (`notes`, `context`) may be an object with `summary` and `text`, which folds that note alone.

## Words on the page

`build.py` puts the page's fixed words in from `lang/<code>/labels.json` of this skill, where `<code>` is the report's `lang`; without `lang` the page is in English. Do not open `scripts/template.html` or fill in words yourself.

For a language without `lang/<code>/labels.json`, pass the labels file you made for the skeleton ("Structure of the report" in `SKILL.md`) with `--labels <file>`, so that the reply and the page use the same words. Without it `build.py` stops and names the command that makes one.

With a language that has a pack, `--labels <file>` changes single words: the file holds only those keys.

## Build and hand over the page

Run one of these two commands:

```
python3 -B scripts/build.py <report>.json --artifact -o <page>.html   # to draw in the conversation or publish on a host such as Claude artifacts
python3 -B scripts/build.py <report>.json -o <page>.html              # to hand over an HTML file
```

- `--artifact` leaves out the page's own document skeleton, for a host or a drawing tool that wraps the page in its own, as Claude artifacts do; without it the file opens in a browser as is. Give the tool the built page unedited, so that it matches the report in the JSON file.
- To update a page, rebuild it from the session's JSON file and hand it over to the same link. In a new conversation, ask the user for the page's link if you do not have it.
- The page loads the code that draws it (the package `@wakariyasu/session-status`, with Vue, marked and Lucide icons) from jsDelivr when it opens, so the user needs a network connection, and a host must allow jsDelivr. Each file it loads is an exact version. The page carries the hash of every such file, and the browser does not run a file that differs from its hash.
- Where the host refuses the clipboard, the page asks the user to select the text in the box under the decisions and copy it by hand.
- When the environment offers a way to give a published page a database of its own for each user (Claude artifacts can; look for a tool or capability for declaring one), publish the page with that database declared, under rules that let each user read and write only the folder `data/users/<their own user id>/`. The page saves its drafts in one document in that folder, named after `pageId`. After each publish, read the declaration and the rules back with the environment's tools and check that the published version carries both as intended; when either is missing or differs, fix it and publish again before you give the user the page's link, because without them the page silently keeps drafts in the browser only. Where the environment offers no such database, publish the page without one: it then keeps drafts in the browser only.

## What the page keeps

The page keeps the user's unsent answers, instructions and notes in the browser's localStorage, under `pageId`; with the per-user database declared as described under "Build and hand over the page", it keeps them there too, so that they follow the user to another device; when the two copies differ, the newer value of each item wins. When the page opens it reads them back once and puts each where the item still exists: a decision, task, step or effort with the same `id` (or, for a task or step without one, the same text). What belongs to an item that is gone, such as a decision you settled and removed, is dropped, and the page tells the user when a written answer was dropped. When the browser cannot store, the page tells the user that an update clears their unsent answers.

Copying the answers does not clear them. They stay on the page until the user clears them or the item leaves the report, so a rebuilt page shows them again. An instruction is the exception: it is kept only while the effort's state is the one it was sent in, and drops once you change that state.

So keep the same `pageId` through the session. A page without `pageId` shares one stored place with every other such page opened from the same place. Nothing the user enters reaches you until they paste it into the session.

## When the answers arrive

The user pastes a text that begins with a heading naming the page, a line with the time of copying, and a rule. It holds, in the words of the report's language, the whole of the user's answers at that time: take it as the present state of every answer, not as an addition to an earlier paste. An answer given earlier and absent from the text has been taken back or was never given.

- A decision with an answer gives the decision's number and question, the effort it belongs to (when it belongs to one), the chosen options, and the user's message. A decision with neither is left out of the text and is still open. If an answer names a letter that is not an option of its question, or the text does not match the questions you asked, ask the user what they meant.
- The instructions to efforts give, for each effort, the instruction and the effort's state on the page when the answers were copied. Act on it as the table below says, and write the new state of the effort in the next update.
- The messages on tasks and process steps are listed under each effort, with the item they were written on. Treat each as the user's word on that item.
- The message at the end is the user's word on the whole report.
- A line that cancels an instruction (an instruction cancelled, with the effort's state when the answers were copied) tells you the user withdrew an instruction they sent before. Do not carry it out. If you changed the effort's state after that, as the instruction asks, you have already carried it out; leave the work as it is, and say so in the next update. An instruction that leaves the state unchanged (report status) cannot be told this way, so treat it as carried out only if you did it.

After reading the paste, carry on with the work and update the page.

### What to do for each instruction

The instruction acts on one effort; the other efforts go on. The user can choose only the instructions that suit the effort's state. An instruction not in the list, written by the user in the other instruction, is carried out as written; when you can read which listed instruction it matches, change the state as that instruction does.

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

A page that follows more than one effort may also receive an instruction for an effort whose state you changed after the user opened the page. When the instruction no longer fits the state (for example, resume for an effort that is already running), do what its purpose asks if there is still something to do, and otherwise say in the next update that it is already so.
