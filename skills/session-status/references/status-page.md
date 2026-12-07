# The status page

The status page shows a session-status report as one HTML page, in this order: the current goal, the latest instruction, the latest status, the process of each effort, the tasks with their states, and the decisions needed. Sections of your own (the key `sections`) can go between any of these. On the page the user can choose an option for each decision, write a message for each decision, a note on any task or any step of an effort's process, and a message for the whole report, and press the copy button to copy all of it as one text. The user pastes that text into the session. The text repeats each question with its number, so you can match every answer to its question without the page.

You describe the report in a JSON file, and `scripts/build.py` turns it into the page by filling `scripts/template.html`. Paths that start with `scripts/` or `references/` are relative to the folder of the `session-status` skill; run the commands below from that folder, or give the full path of `build.py`.

## Steps

1. Compose the report as `SKILL.md` describes, including the polishing in "Check before sending".
2. Put the report into a JSON file (see "The JSON report" below). Write each section and decision in full, because the user reads the report on the page. Keep the JSON file outside the user's work folders, so that it does not enter the user's work, and reuse it for the later reports of the session, with a new `asOf` each time.
3. Run `python3 -B scripts/build.py <report>.json --check`. It only validates the JSON and writes nothing: it prints `ok`, or a message naming the key that is wrong and exits with 2. Fix the JSON until it prints `ok`.
4. Build the page and hand it over (see "Build and hand over the page" below).
5. Give the link or the file location in the reply, unless the page is drawn in the conversation. The first time in a session, tell the user how to send the answers back from the page.

The page needs Python 3.9 or later to build. Where Python is not available, do not make the page; write the report in the reply only, and tell the user that the page could not be built.

## The JSON report

The file has this structure. The block shows only the key names; the table below says what each key holds and which keys are required.

```json
{
  "title": "…", "lang": "…", "asOf": "…",
  "goal": "…", "instruction": "…",
  "status": "…",
  "tasks": [ { "task": "…", "category": "…", "state": "…", "decision": …, "notes": "…" } ],
  "processes": [ { "category": "…", "steps": [ { "step": "…", "state": "…", "notes": "…" } ] } ],
  "sections": [ { "after": "…", "heading": "…", "text": "…" } ],
  "decisions": [
    { "number": …, "category": "…", "question": "…", "context": "…",
      "options": [ { "letter": "…", "label": "…", "recommended": …, "text": "…" } ] }
  ]
}
```

| Key | Content |
|---|---|
| `title` | Required. The page title, shown at the top of the page and in the browser tab. Name what the session works on. |
| `lang` | The language code of the report: the language of the page being produced. It marks the language of the page's text, and `build.py` takes the page's words from `lang/<code>/labels.json` (see "Words on the page"). |
| `asOf` | When the report was written, in the form the user reads dates. |
| `goal`, `instruction`, `status` | The text of the goal, the latest instruction and the latest status sections. Leave out the key of a section that the report leaves out; the page then leaves out the section too. |
| `status` as a list | The latest status can instead be a list of items, so that the page shows each effort's progress as steps. `kind` is `done`, `running`, `blocked` or `next`, `text` is the sentence, and `category` names the effort as in the rest of the report. Use the list when the report has categories; status that belongs to no effort goes in items without a category. |
| `category` | The effort a task, decision or status item belongs to: the tag of `SKILL.md`, given here instead of brackets in `task` and `question`. The page groups by the exact name. Leave it out when the report has no tags. |
| `tasks` | The rows of the task table, in order. `task` and `state` are required. `state` is one of `done`, `in_progress`, `waiting_process`, `waiting_decision`, `not_started`, `problem` and `cancelled`, which stand for the seven states in the state table of `SKILL.md`, from ✅ to ⛔ in table order. For a state you made up under the rules of `SKILL.md`, give `{ "emoji": …, "label": … }`. `decision` is the number of the decision the task waits for, and goes only with `waiting_decision`; the page then shows the state as a link to that decision. |
| `processes` | The stages an effort goes through from its start to its end, for each effort whose stages you know, so that the user sees where the effort stands in the whole. The latest status says what just happened and what comes next; a process shows every stage, done and to come, including stages after this session, and is not a copy of the task rows. Give one entry per effort, with the effort's `category` (the same name as in the rest of the report; leave it out when the report has no categories) and its `steps` in order. Each step has the `step` name (required), a `state` (required, as in `tasks`), and optional `notes`, a short line of plain text shown under the name. The page draws each process as a row of connected steps, and the user can write a note on any step. Leave the key out when no effort has a known process. |
| `sections` | Sections of your own, for what the reader needs and the fixed sections have no place for. Place each next to the content it belongs with. `after` places the section: `start` puts it at the top of the page, and `goal`, `instruction`, `status`, `processes`, `tasks` or `decisions` puts it after that section. A section placed after a section that the report leaves out keeps that place in the page order. Sections with the same `after` keep the order of the list. `heading` (required) is the section heading and `text` (required) its content. The user does not write on these sections. |
| `decisions` | The decision questions, in the order of the reply. `number` (required) is the number of the question in the reply. `question` (required) is the question sentence, and `context` is the paragraph under it. Each option has the answer `letter` (required), an optional short `label` that names the option, and `text` (required), which is the background-and-effects column of that row. Mark at most one option `recommended`. The reply already puts the recommended option in the first row with letter A, so keep the options in the order of the reply. For a question without options, leave out `options`; the page then shows a box for a written answer. |

Text fields are plain text. A blank line starts a new paragraph, lines that start with `- ` make a list, text between backticks is shown as code, and an http or https URL becomes a link that opens in a new tab. Write the full URL of an artifact or page the user should open to decide. When you know its title, write the link as `[title](URL)`, so that the page shows the title and the user can tell the links apart. Any other markup is shown as written.

## Words on the page

The page's fixed words (the section headings, the column names, the state words, the buttons, and the words of the copied text) come from `lang/<code>/labels.json` of this skill, where `<code>` is the report's `lang`. `lang/en/labels.json` holds the English words, and without `lang` the page is in English. Do not open `scripts/template.html` and do not fill in words yourself. The `build.py` command puts them into the page.

For a language without `lang/<code>/labels.json`, `build.py` stops and names the `--init` command to run. That command writes the English words as a JSON file. Translate the values into the language of the report and keep the words in braces as they are; the page fills them in. Then pass the file with `--labels <file>`. The script stops on an unknown key, a missing key, or a dropped word in braces, and says which. The same file prints the matching reply skeleton (`scripts/skeleton.py --lang <code> --labels <file>`), so the reply and the page use the same words.

With a language that has a pack, `--labels <file>` changes single words: the file holds only those keys.

## Build and hand over the page

Run one of these two commands:

```
python3 -B scripts/build.py <report>.json --artifact -o <page>.html   # to draw in the conversation or publish on a host such as Claude artifacts
python3 -B scripts/build.py <report>.json -o <page>.html              # to hand over an HTML file
```

- Add `--labels <file>` to either command for a language without a pack (see "Words on the page").
- Use `--artifact` when you publish the page on a host that wraps what it publishes in its own document skeleton, as Claude artifacts do. The page then leaves out its own skeleton, so the published page holds no document inside a document. Leave it out when you hand over an HTML file, which then opens in a browser as is.
- Use `--artifact` too when you draw the page in the conversation, and give the tool the built page as it is. Editing it by hand makes the page differ from the report the JSON file checked.
- Where you publish the page at a link, give the link. When the user asked for the report as an HTML file, save the file and give its location.
- To update a page published at a link, rebuild it from the session's JSON file and publish it to the page's existing link; in a new conversation, ask the user for that link if you do not have it. To update a page drawn in the conversation, rebuild it and draw it again.
- The page loads the code that draws it (the package `@wakariyasu/session-status`, with Vue and Lucide icons) from jsDelivr when it opens, so the user needs a network connection, and a host must allow jsDelivr. Each file it loads is an exact version. The page carries the hash of every such file, and the browser does not run a file that differs from its hash.
- Where the host refuses the clipboard, the page asks the user to select the text in the box under the decisions and copy it by hand.

The page keeps the user's unsent answers in the user's browser, under the page's `title` and `asOf`. A rebuilt page with the same `title` and `asOf` shows those answers again; a page with a new `asOf` starts empty. Give each new report the time it was written as `asOf`, so that answers to an older report do not appear on a newer one. Nothing the user enters reaches you until the user pastes it into the session.

## When the answers arrive

The copied text lists the answers by question number, each with any message the user added, then the notes on process steps by effort, step number (counted from 1) and step, then the notes on tasks by row number and task, then the message to the agent, in the words of the report's language. Treat each as the user's word on that question, task or report. A question marked as not answered is still open. If an answer names a letter that is not an option of its question, or the text does not match the questions you asked, ask the user what they meant instead of guessing. Then carry on with the work and update the same page.
