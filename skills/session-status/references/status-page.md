# The status page

The status page shows a session-status report as one HTML page, in this order: the current goal, the latest instruction, the latest status, the process of each effort, the tasks with their states, and the decisions needed. On it the user chooses an option and writes a message for each decision, writes a note on any task or process step and a message for the whole report, and presses the copy button to copy all of it as one text, which they paste into the session.

You describe the report in a JSON file, and `scripts/build.py` turns it into the page. Paths that start with `scripts/` are relative to the folder of the `session-status` skill; run the commands from that folder, or give the full path of `build.py`.

## Steps

1. Compose the report as `SKILL.md` describes, including the polishing in "Check before sending".
2. Put the report into a JSON file (see "The JSON report"). Keep the file outside the user's work folders, and reuse it for the later reports of the session.
3. Build the page and hand it over (see "Build and hand over the page"). When the build writes no page and names a key, it could not settle the key's meaning without guessing; fix the JSON and build again. When it builds the page with warnings, it has read a departure from the shape below in the way it found clear; follow the warnings in the JSON of the next report.
4. Write the reply as the "Where the report goes" section of `SKILL.md` says. When the user asked for an HTML file, the reply gives the file location in place of a link.

The build needs Python 3.9 or later. Without it, write the report in the reply and tell the user that the page could not be built.

## The JSON report

The block shows the key names; the table says what each holds and which are required.

```json
{
  "schemaVersion": 2, "title": "…", "lang": "…",
  "goal": "…", "instruction": "…",
  "status": "…",
  "tasks": [ { "task": "…", "category": "…", "state": "…", "decision": …, "notes": "…" } ],
  "processes": [ { "category": "…", "steps": [ { "step": "…", "state": "…", "notes": "…", "detail": "…" } ] } ],
  "sections": [ { "after": "…", "heading": "…", "text": "…" } ],
  "decisions": [
    { "number": …, "category": "…", "question": "…", "context": "…",
      "options": [ { "letter": "…", "label": "…", "recommended": …, "text": "…" } ] }
  ]
}
```

| Key | Content |
|---|---|
| `schemaVersion` | The version of this format: `2`. It tells a stored report's format. A report without it is read as version 1. |
| `title` | Required. The page title. Name what the session works on. |
| `lang` | The language code of the page being produced (see "Words on the page"). |
| `asOf` | Deprecated: leave it out. `build.py` replaces it with the time of the build and warns. |
| `goal`, `instruction`, `status` | The text of those sections. Leave out the key of a section that the report leaves out. |
| `status` as a list | When the report has categories, give the latest status as a list of items instead, each with `kind` (`done`, `running`, `blocked` or `next`), `text` and `category`; status that belongs to no effort goes in items without `category`. The page groups the items by effort under one heading per kind, so write one point in each `text`, without a label that names its kind. |
| `category` | The effort a task, decision, status item or process belongs to: the tag of `SKILL.md`, given here instead of brackets in `task` and `question`. The page groups by the exact name. Leave it out when the report has no tags. |
| `tasks` | The rows of the task table, in order. `task` and `state` are required. `state` is one of `done`, `in_progress`, `waiting_process`, `waiting_decision`, `not_started`, `problem` and `cancelled`, which stand for the seven states in the state table of `SKILL.md`, from ✅ to ⛔ in table order. For a state you made up, give `{ "emoji": …, "label": … }`. `decision` is the number of the decision the task waits for, and goes only with `waiting_decision`. |
| `processes` | The process of each effort: its stages from start to end, with their states. See "Processes" below. |
| `sections` | Sections of your own, for what the reader needs and the fixed sections have no place for. `after` places each next to the content it belongs with: `start` for the top of the page, or `goal`, `instruction`, `status`, `processes`, `tasks` or `decisions` for after that section, also when the report leaves that section out. Sections with the same `after` keep the order of the list. `heading` and `text` are required. The user does not write on these sections. |
| `decisions` | The decision questions, in order. `number` and `question` (the question sentence) are required; `context` is the paragraph under the question. Each option has `letter` and `text` (the background-and-effects column of its row), both required, and an optional short `label` that names it. Mark at most one option `recommended`: the first, with letter A, as `asking.md` orders the options. For a question the user answers in writing, leave out `options`. |

Text fields are plain text. A blank line starts a new paragraph, lines that start with `- ` make a list, lines that start with a number and a period make a numbered list, text between `**` is shown in bold, text between backticks is shown as code, and an http or https URL becomes a link. Write the full URL of an artifact or page the user should open to decide. When you know its title, write the link as `[title](URL)`, so that the user can tell the links apart. Any other markup is shown as written.

## Processes

A process shows the stages of an effort from its start to its end, done and to come, as far as they are known, including stages after this session. The user sees where the effort stands in the whole and can comment on a stage before the work reaches it. The latest status says what just happened and what comes next, and the tasks list the work of this session; a process is not a copy of either.

Give a process whenever the work goes beyond a single request: several tasks follow one another, or a sequence of stages has become visible. Leave the key out for a one-off request, where a process would only repeat the task.

Give one entry per effort, with its `category` and its `steps` in order. Each step has these keys:

- `step` (required): the stage's name, a short label that the user takes in at a glance. What more there is to say about the stage goes in `notes` or `detail`. The page numbers the steps, so the name carries no number.
- `state` (required), as in `tasks`.
- `notes`: one short line under the name, shown as written without the text format, for what the user should see without opening the step.
- `detail`: a description of any length, in the text format of "The JSON report", shown when the user opens the step. Write what the user needs to understand the stage or to comment on it.

For a report in a language that has a language pack, also apply the section for session-status in `skills.md` of that pack (in the `lang/` folder of the `writing-rules` skill), if it has one.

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
- To update a page, rebuild it from the session's JSON file. In a new conversation, ask the user for the page's link if you do not have it.
- The page loads the code that draws it (the package `@wakariyasu/session-status`, with Vue and Lucide icons) from jsDelivr when it opens, so the user needs a network connection, and a host must allow jsDelivr. Each file it loads is an exact version. The page carries the hash of every such file, and the browser does not run a file that differs from its hash.
- Where the host refuses the clipboard, the page asks the user to select the text in the box under the decisions and copy it by hand.

The page keeps the user's unsent answers and notes in the browser under the page's `title`, and after an update restores each one where a question, task or step has exactly the same text. `build.py` writes the time of the build on the page and replaces any time given in the report. Once the user has copied their answers, the page of a later build starts without them. So keep the same `title` through the session. Nothing the user enters reaches you until they paste it into the session.

## When the answers arrive

The copied text gives, in the words of the report's language, the answers by question number with any message, the notes on process steps by effort and step number (counted from 1), the notes on tasks by row number, and the message to the agent. Treat each as the user's word on that question, step, task or report. A question marked as not answered is still open. If an answer names a letter that is not an option of its question, or the text does not match the questions you asked, ask the user what they meant. Then carry on with the work and update the page.
