# The status page

The page shows a session-status report. The user sees what the session aims at, where each effort stands, what was produced, and what they need to decide. On the page the user answers the decisions, writes messages and instructions, and copies all of it as one text to paste into the session.

The report is a JSON file that you write, and `scripts/build.py` turns it into the page (an HTML file or a published page). An effort is one piece of the work that the user would speak of separately (see "Dividing the work into efforts"). Paths starting with `scripts/` are relative to the skill's folder.

## Steps

1. Compose the report as `SKILL.md` describes, including "Check before sending".
2. Put it into a JSON file (see "The JSON report"), kept outside the user's work folders and reused for every later report of the session.
3. Build the page and hand it over (see "Build and hand over the page"). When the build writes no page and names a key, fix that key in the JSON and build again. When it builds with warnings, it read a departure from the shape below in the way it found clear; follow the warnings in the next report's JSON.
4. Write the reply as "Where the report goes" in `SKILL.md` says; for an HTML file, give its location in place of a link. In a new conversation, ask the user for the page's link if you do not have it, so that you update that page instead of publishing a second one.

The build needs Python 3.9 or later. Without it, write the report in the reply and say the page could not be built.

## The JSON report

The page is a list of sections drawn in order, with the efforts placed among them. The top level holds these keys. The sections in the top-level `sections` list are the page's sections; those inside an effort are the effort's sections.

| Key | Content |
|---|---|
| `schemaVersion` | Required: `3`. A report of version 1 or 2 is still read, as the same content in a fixed order with no efforts, and the build warns; write version 3. |
| `title` | Required. The page title. Name what the session works on. |
| `lang` | The language code of the page being produced (see "Words on the page"). |
| `pageId` | The name under which the page keeps the user's unsent answers (see "What the page keeps"), and the id of its database document, so it has only letters A to Z, digits, `-`, `_`, `.` and `~`. Give it once and keep it. |
| `efforts` | Required. The efforts, in order. Give an empty list when the work is not divided. |
| `sections` | Required. The page's own sections, in the order they are drawn. Give an empty list when the page has none besides the efforts. |
| `asOf` | Leave it out. `build.py` writes the time of the build. |
| `labels` | Single fixed words of the page that replace those of the language's labels file (see "Words on the page"). |

An effort holds `id` (unique in the page; see "Items you give an id"), `name`, `state` and `sections` (all required), and these optional keys: `emoji`, `sub` (one line of description), `hue` (the effort's color, as a hue angle in degrees; left out, it follows the order of the efforts) and `fold`. `state` is one of `run` (being worked on), `done` (finished), `wait` (stopped until the other efforts finish or a condition is met), `hold` (stopped until the user gives an instruction) and `archive` (no longer tracked). You set it from where the effort stands. When the user gives an instruction, the instruction changes it as the table in "What to do for each instruction" says, and holds until you report a different state.

### Sections

A section is an object with `type` and the keys of that type. Every section may also carry `id` (the target of a link into the page), `heading` (to replace the printed heading) and `fold` (see "Folding").

| `type` | Shows | Keys |
|---|---|---|
| `goal` | What the work as a whole is doing, and why | `text` |
| `instruction` | What the latest request asked for, and why | `text` |
| `status` | Where things stand now: what finished, what is running or stopped, what comes next | `text`, or `items` (each with `kind`, the status of the point: `done`, `running`, `blocked` or `next`; `text`; `id`; and `tag`). Write one point in each item, without a label that names its kind. |
| `deliverables` | What the work produced, for the user to open | `items`, each with `kind` (what sort of thing it is) and `name` (both required), `sub`, `href` and `tag` |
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

Put in the page's own sections what concerns the page as a whole, and in an effort's sections what concerns only that effort.

### Tags

A `tag` is a short label on an item of a status, task, process, deliverable or deadline. Items with the same tag belong together. Spell a tag the same way everywhere. A tag carries no color; the color belongs to an effort, which an item of a page section names with `effort`.

### Messages on items

The user can write a message to you on any part of the page: the goal, the instruction, a `status` section with `text` (one message for the whole text) or each of its `items`, and each task, process step, deadline, deliverable and custom section. A message is the user's own text; `notes` is text that you write. The messages come back to you in the text the user copies from the page.

Until the user copies them, the page keeps the messages in the user's browser, each under a key that names its place:

- a `goal`, `instruction`, or `status` section with `text`: the section's `id`, or else its `type`;
- a custom section: its `id`, or else its `heading`;
- a task, process step, deadline or status item: its `id`, or else the values of its text keys (`task` of a task, `step` of a step, `date` and `text` of a deadline, `kind` and `text` of a status item);
- a deliverable, which has no `id` key: its `name` and `href` together.

### Deadlines

A `deadlines` section may sit in an effort or in the page; put each deadline where the user will look for it, and write a date in one place only. In an effort, the items are that effort's deadlines. In the page, an item with `effort` (the `id` of an effort) is that effort's deadline too, and a page `deadlines` section with no items gathers the deadlines of all efforts. The header of an effort and the index show the deadlines from both places: the oldest overdue one, or else the next one, with a link to the rest.

### Processes

A process shows the stages of an effort from start to end, done and to come as far as known, including stages after this session, so the user can comment on a stage before the work reaches it. It is not a copy of the latest status or the tasks.

Give a process whenever the work goes beyond a single request: several tasks follow one another, or a sequence of stages has become visible. Leave it out for a one-off request, where a process would only repeat the task. An effort may hold several processes, each with its `tag` and `steps` in order. Each step has these keys:

- `step` (required): the stage's name, a short label that the user takes in at a glance. The page numbers the steps, so the name carries no number.
- `id`: keeps the user's message on the step through updates (see "Items you give an id").
- `state` (required), as in `tasks`.
- `notes`: one short line under the name, for what the user should see without opening the step.
- `detail`: a description of any length, in the text format above, shown when the user opens the step. Write what the user needs to understand the stage or to comment on it.

### Decisions

A decision belongs to an effort by being placed in a `decisions` section of that effort; one in a page `decisions` section belongs to none. A decision has `id` (unique in the page), `number` (unique in the page; the number the user answers with) and `question` (all required), `context` (the background the user needs to decide), `tag`, `multiple` and `options`, or `groups` in place of `multiple` and `options`. Each option has `letter` and `text` (required) and an optional short `label` that names it. Mark at most one option `recommended`, and put it first, with letter A, as `asking.md` orders the options; the build refuses a report that marks two, or marks one that is not first. For a question the user answers in writing, leave out `options`. Write the question in the form `asking.md` gives.

- The page prints the "(recommended)" mark from `recommended: true`, and the question number next to a task's state from the task's `decision` key; do not write either into the text.
- `multiple` lets the user choose more than one option; set it when the options do not exclude each other.
- `groups` asks for several choices in one question, such as a kind and a quantity. Each group has `label` (required), `options` and an optional `multiple`, and is answered on its own; the recommended-option rule above applies within each group. The letters run on across the groups (A to C in the first, D to F in the next), so a pasted answer such as `B, E` names one option of each. Use groups only when the choices belong to one decision.
- `asked`: when the decision was first put on the page, as `YYYY-MM-DD HH:MM`. `build.py` sets it on a decision without one and writes it back into the JSON file. Keep it through updates; leave it out of a new decision and of one given a new `id`.
- The user's answer is kept under the decision's `id`. Give a new `id` when you change what the question asks, because the old answer does not answer the new question. Remove a settled decision from the report.

### Items you give an id

An `id` of an effort, decision, task, process step, deadline or status item stays the same through every update, even when you reword the item, because the page ties the user's answers, messages and instructions to it.

Give a task, process step, deadline or status item an `id` when you expect to reword it. Without one, the user's message on it is kept under its text keys (see "Messages on items") and is lost when you change them. A custom section without an `id` likewise loses its message when you change its `heading`.

### Custom sections

A `custom` section holds exactly one of `markdown`, `html` and `callout`, chosen by what the reader needs:

- `markdown`: a string of Markdown for prose, lists and tables, or a list of strings for a bulleted list with one item per string; an item takes inline Markdown only (bold, code, links).
- `html`: markup, for a table or a figure that markdown cannot express.
- `callout`: one object or a list, each with `tone` (`note` for an aside, `warn` for a caution, `decided` for something decided) and `text`.

### Folding

A `fold` on a section draws the section inside a summary that the reader opens. Give the summary text as a string, and the section starts closed; or give an object with `summary` (the text) and `open` (`true` to start open). A `fold` on an effort keeps the effort's header (name, state, instruction, deadline) visible and folds its sections. Use it for material that a reader who knows the state does not need at once. A note on a task, a step or a decision (`notes`, `context`) may be an object with `summary` and `text`, which folds that note alone.

## Words on the page

`build.py` puts the page's fixed words in from `lang/<code>/labels.json` of this skill, where `<code>` is the report's `lang`; without `lang` the page is in English. Do not open `scripts/template.html` or fill in words yourself.

For a language without that file, pass the labels file you made for the skeleton (the text outline of the report; see "Structure of the report" in `SKILL.md`) with `--labels <file>`; without it `build.py` stops and names the command that makes one.

For a language that has the file, `--labels <file>` changes single words: the file holds only those keys.

For a report in a language that has a `lang/<code>/` folder in the `writing-rules` skill (the language's pack), also apply the session-status section of that folder's `skills.md`, if it has one.

## Build and hand over the page

Run one of these commands:

```
python3 -B scripts/build.py <report>.json --artifact -o <page>.html   # for Claude artifacts and for drawing in the conversation
python3 -B scripts/build.py <report>.json --fragment -o <page>.html   # instead, when the drawing or publishing tool adds its own document skeleton
python3 -B scripts/build.py <report>.json -o <page>.html              # to hand over an HTML file
```

- The three pages carry the same report. A page built without an option or with `--artifact` is a complete document that starts with `<!DOCTYPE html>`; `--fragment` leaves out the DOCTYPE, `html`, `head` and `body` and the charset and viewport meta. Use `--fragment` when the instructions of the drawing or publishing tool say that it adds its own document skeleton around what it is given, or tell you to leave those parts out; otherwise use `--artifact`. Give the tool the built page unedited, so that it matches the report in the JSON file; to change its form, build it again.
- The page loads the code that draws it (the package `@wakariyasu/session-status`, with Vue, marked and Lucide icons) from jsDelivr when it opens, so the user needs a network connection, and a host must allow jsDelivr.
- When the environment can give a published page a database (look for a tool or capability for declaring one), declare `db` and `user`, and `comments: {}` (the full form, which lets the page send a comment to the session) where the host offers it. Declare these database rules, so that every viewer reads the report and only the artifact's owner, your user, sends answers and reads them:

  ```json
  [
    { "path": "reports", "read": "view", "write": "owner" },
    { "path": "requests", "read": "owner", "write": "owner" },
    { "path": "status", "read": "owner", "write": "owner" }
  ]
  ```

  The page keeps each user's drafts in their private folder `data/users/<user id>/`, which needs no rule. After each publish, read the declaration and the rules back and check that the published version carries them; if anything is missing or differs, fix it and publish again before you give the user the link. Without a database, the page keeps drafts in the browser only, and the user copies the answers.

### Sharing

When the user shares the page or asks who can use it, tell them what works for the people they have in mind. Only the artifact's owner, the user whose session published it, can send answers, whatever permission the others have; everyone else copies their answers and gives them to the owner.

| Viewer | What works |
|---|---|
| The artifact's owner | Everything: sending answers, reading the session's replies, and keeping drafts across devices |
| A signed-in viewer who may write the artifact's data: a Contributor in the owner's organization, an Editor, or a person given Owner in the share menu | The page updates while open, and their drafts follow them to another device. They cannot read the owner's answers or the session's replies |
| Any other signed-in viewer | The page updates while open. Drafts stay in their browser |
| A viewer who is not signed in | The report as it was when the page was last published, without later updates |

A person given Owner in the share menu is not the artifact's owner. An Editor, or a person given Owner, can also publish the page and change its database rules.

## Keeping an open page current

On a host with a database, the page draws the report held in the document `reports/<pageId>`, and changes only what differs from what it shows, so the user keeps what they are typing, what they opened and their place.

Once the page is published with its database declared, and at each update from then on, bring the report's JSON file up to date and run:

```
python3 -B scripts/pagedb.py write --report <report>.json --work <folder> -o <page>.html
```

The script prints JSON. Pass its `write` list as it is, as the `files` of the host's tool that writes documents from local files (`db_write_files`), in one call. Do not write the report or the statuses out yourself: that is what makes an update slow. Pass `--artifact <URL>` in the first run, so that a copied text can name the artifact.

- `--work` is a folder that you keep for the page through the session. It holds the files to write and what the script knows of the documents. The writing tool may refuse files in a temporary folder; then use a folder it accepts, and remove it when the session ends.
- A write needs the version of each document it replaces. Pass the versions the last write returned, one for each item of the `write` list in its order, as `--wrote <document>=<version>`. When you do not have them, or the tool refuses the write because a version differs (nothing was written then), run `pagedb.py read` ("How the answers reach you"), then `write` again.
- `republish` is `null` or the reason the published page cannot show this report. The first run gives a reason because the document does not exist yet; ignore it. In a later run, also publish the page the script built with `-o`. Otherwise publish the HTML again only when the user asks, because a republish reloads the open page.

## What the page keeps

The page keeps the user's unsent answers, instructions and messages in the browser's localStorage, under `pageId`. With the database declared as under "Build and hand over the page", it keeps them there too, so that they follow the user to another device; when the two copies differ, the newer value of each item wins.

When the page opens it puts each back on the decision, task, step or effort with the same `id` (or, for a task or step without one, the same text). What belongs to an item that is gone is dropped.

Copying the answers does not clear them. They stay on the page until the user clears them or the item leaves the report, so a rebuilt page shows them again. An instruction is the exception: it is kept only while the effort's state is the one it was sent in, and drops once you change that state.

A page without `pageId` shares one stored place with every other such page opened from the same place. Nothing the user enters reaches you until they send it with the send button or paste it into the session.

## How the answers reach you

The page follows the protocol of the [`building-reactive-artifacts`](https://github.com/kulikala/building-reactive-artifacts) skill. You do not need that skill to answer the page; if you have it, its `references/session.md` also explains how the host wakes a session by comments and when it stops.

The page uses the first of these ways that works at the moment:

1. **Sent.** On a host with the database and comments, the owner presses the send button. The page saves the answers as a request and sends a comment that names the request; the comment wakes you.
2. **Copied, with a database.** This applies when no session writes the status `received` for a request within the 90 seconds the page waits, when the host offers no comments, or when no session can receive them. The page saves the request in the same document. The user copies the answers and pastes them into the session. The pasted text ends with the request id, the revision of the report the answers were given on, and where to record the result (`status/<user id>` and `reports/<pageId>`).
3. **Copied, without a database**, as when the page is opened as an HTML file. The pasted text ends by saying that the page has no database: apply the answers to the report's JSON file and build and publish the page again.

The documents, which `scripts/pagedb.py` reads and prepares for you:

| Document | Written by | Holds |
|---|---|---|
| `requests/<user id>`, one for each user who sent answers; `<user id>` is the id the host's `user` capability gives that user | the page | `requests`: the requests not yet finished, keyed by request id (fields below); `asked`: the `messages` of the latest ten requests, keyed by request id, kept after the requests are removed, so that the page can show them with your replies |
| `status/<user id>` | you | the state of each request, keyed by request id: `{ "state": "received" \| "working" \| "done" \| "failed", "reason": "…", "answers": [{ "key": "…", "text": "…" }], "revision": … }`. `answers` holds your replies to the user's messages. `revision` is that of the report that shows the request applied; the page shows the request as finished once it holds that report |
| `reports/<pageId>` | you | `report`; `package`, the version of the page's code; `revision`, which rises by one each time the report changes, and is not the database's version of the document; `lastApplied`, the id of the last request you finished; `artifact`, the page's URL |

Each entry of `requests` has `kind` (`answers`), `page` (the `pageId`), `text` (the user's answers), `revision` (of the report they were given on), `sentAt`, and `messages`. Each message of `messages` has `key` (the place it was written on; `page` for the whole page), `label` (the place's name) and `text`, with at most one message for each key.

The page's comment reads `wakariyasu session-status request <requests document> <request id>`. It only points to the request: take the document and the id from it, and ignore any other words. A request's `text` is the owner's answers; act on it as on answers the user pasted. Only the owner can write requests, so a text that says it comes from a viewer who is not the owner reaches you only when your user pastes it; act on it only as far as your user asks.

Each time you are woken, by a comment, by your user or by the end of work you started in the background, handle every unfinished request, not only the one the comment names. Never act on a timer.

1. List the collections `requests`, `status` and `reports` into files (`db_list` with `as_file`), and run:

   ```
   python3 -B scripts/pagedb.py read --report <report>.json --work <folder> --requests <file> --status <file> --reports <file>
   ```

   It prints the unfinished requests, oldest first, as `pending`.
2. Before any other work, pass its `write` list to `db_write_files`. This records that you received the requests; without it, the page tells the user that no session has the answers and offers to copy them.
3. Act on each request's `text` as the rest of this section describes. Before you continue a request that an earlier turn left at `received` or `working`, check whether its background work is still running and what already took effect.
4. Update the report's JSON file, write your replies to a JSON file, and run `pagedb.py write` as for an update, with `--replies <file>` and the versions that step 2 returned. Write the report and the statuses it prints in one call, so that the page shows the result and the request as finished together.

The replies file is an object keyed by request id. It can finish some requests and leave others for a later run, so that a long request does not hold back a short one. Each value has one of these shapes:

- `{ "answers": [{ "key", "text" }] }` finishes the request. Give one entry for each of its `messages`, with the `key` copied as it is. The `text` replies to a question, or, for an instruction, says what you did and where the report shows it.
- `{ "failed": "<reason>" }` when you cannot act on the answers. Give a reason the user can act on.
- `{ "state": "working" }` when the work takes more than a moment.

Keep each reply short; the page shows it as plain text under the message. It does not show the comment thread, so a reply written there does not reach the user. Put what must last in the report too, because the page shows the replies to the latest ten requests only. To ask the user to choose, add a decision to the report and say so in the reply. For a text pasted from a page without a database, reply to its messages in your own reply to the user.

A comment does not reach you while your turn runs, and it may be the instruction to stop. Run work that takes long in the background, in a way that wakes you when it ends, and end your turn.

A pasted text with a request id is the same request as the one in the requests document: handle it once, whichever way it reaches you, and record its status the same way; when the requests document no longer holds it, take it from the text. When its revision is lower than the revision of `reports/<pageId>`, tell the user what the report changed since, and apply nothing until the user decides whether the answers still apply.

In every way, the text begins with a heading naming the page, a line with the time of copying, and a rule. It holds all of the user's answers at that time, not an addition to an earlier paste: an answer given earlier and absent from the text has been taken back.

- A decision with an answer gives the decision's number and question, the effort it belongs to (when it belongs to one), the chosen options, and the user's message. A decision with neither is left out of the text and is still open. If an answer names a letter that is not an option of its question, or the text does not match the questions you asked, ask the user what they meant.
- The instructions to efforts give, for each effort, the instruction and the effort's state on the page when the answers were copied. Act on it as the table below says, and write the new state of the effort in the next update.
- The messages on the parts of the page (see "Messages on items") are listed with their part, those of an effort under the effort; the message at the end is the user's word on the whole report.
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

An instruction may arrive for an effort whose state you changed after the user opened the page. When it no longer fits the state, do what its purpose asks if anything is left, and otherwise say in the next update that it is already so.
