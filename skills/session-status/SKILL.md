---
name: session-status
description: Use when the user asks about the current state of the session, such as "What's the status?", "How's it going?", "What are you doing now?", "How far along are you?" or "What's left?", when the user asks for the situation to be explained plainly, and when the user asks to collect and show the status of other or recent sessions. Also use without being asked when reporting at a break in work that spans several tasks, when stopping to ask the user to decide, and when giving progress during long work. Report the situation as the current goal, the latest instruction, a task list with states, and the latest status, with numbered decision questions if the user has something to decide. Keep it to the key points, with enough background and intent to understand them. For the user, show the report by default as a page on which the user answers the decisions and copies the answers back; for another agent, write it as text. Also applies when the user says the same thing in another language.
---

# Purpose

The user, after reading the report, knows what they are aiming for, how far the work has progressed, and what they need to decide, if anything. Take the situation from what can be verified now, such as files, command output and task states.

When the user asks about other sessions, cover the sessions the request points to, by name or by a time range, in one report, from what can be verified about each: its transcript, the files and repositories it changed, and the state of the processes it started. Treat each session as an effort (a piece of work the user would name on its own; see "Structure of the report"), named by the session's title, and say as of when its information holds, in the effort's `sub` or its `status` section (the page's own time is the time of the build). When the environment has its own skill or tool for an overview of its sessions or projects, follow it for what to collect, and this skill for how to report.

## How to write

Follow rule `writing-to-user.md` ("Write replies that someone who has not followed the session can understand") in the `writing-rules` skill.

## Where the report goes

Decide where the report goes before you write it, and put it in exactly one place: a page drawn in the conversation, a page published at a link, or text in the reply. The user then reads each report once, and two copies cannot drift apart.

A report the user reads goes on a page by default, where the user answers the decisions and sends notes back. Write the report in the reply instead when another agent or an automated mechanism asked, or when you can neither draw a page in the conversation nor publish one at a link. Show the page where the "Where to show the page" section of the `compose-page` skill says. When the user asked for the report elsewhere, such as in the chat or as an HTML file, make what they asked for; asking about the status in the chat is not such a request.

When the report is on a page, the page holds the whole report, decisions included, and the reply holds no part of it: neither a summary of a section nor a decision question. Beside a page published at a link, the reply gives only the link and, in the first report of the session, how to send the answers back from the page.

A session keeps one link. Once it has a page there, update that page at every break in the work (a task or a stage finishes, something starts or stops, an answer arrives, a decision appears or is settled) and whenever anything else the report shows changes, without waiting for a request, so that the link always shows where the session stands. Rebuild from the session's JSON file and publish to the same link, so that the user's unsent answers stay where they are. An update made only because the status changed needs no reply; when the user asks for a report, or you report for one of the reasons in rule `writing-to-user.md`, the reply gives the link as above.

A page drawn in the conversation needs no reply text; draw each later report there anew, in the same place as the first. Before making the page, read `references/status-page.md`.

## Structure of the report

Write the report in the language the user writes in, unless they ask for another. Before you write, take the filled skeleton for that language and write the report into it. Use its headings, column names, state words and the "(recommended)" mark as printed; do not translate them and do not look them up elsewhere.

- If `lang/<code>/reply-template.md` exists in this skill's folder, read it.
- For a language without one, run `python3 -B scripts/skeleton.py --init <code> -o <file>`. It writes the English words as a JSON file. Translate the values into the language, keeping the words in braces as they are. Then run `python3 -B scripts/skeleton.py --lang <code> --labels <file>` and write the report into what it prints. The script stops and names the problem when a key is missing or unknown or a word in braces was dropped. Use the same file for the page (see `references/status-page.md`).

The skeleton has the sections in this order. Omit a section, including its heading, if there is nothing to put in it.

1. The current goal: what the session as a whole is doing, and why.
2. The latest instruction: what the last request asked for, and why.
3. The tasks: one table row per task.
4. The latest status: where things stand now, what just finished, what is running, and what comes next.
5. The decisions needed.

Write the decisions in the form given in `asking.md` ("How to write a decision question") in the `writing-rules` skill; the skeleton has the question form with the words of the language. Decide what to ask by following the "Ask only what the user must decide, in a form they can answer without the history" section of `writing-to-user.md`.
What you chose and went ahead with goes in the latest status or in a task's background and notes, not in the decisions.
If the request is finished, say so in the latest status, with what is ready for the user to act on, and stop. Write points of caution that the results of the work brought to light as sentences, not as questions.

If there is only one thing to decide and nothing else to report, the report may consist of the decisions section alone.

On the page, the report is a JSON file of efforts and sections (`references/status-page.md`), and the sections are drawn in the order you give them; the five sections above are the order of a report written as text, which has only those five: put what the work produced in the latest status, and the stages of the work in the tasks or the latest status. Unless the work calls for another order, put the page's sections in this order: the current goal, the latest instruction, the latest status, the deliverables, the processes, the tasks, the decisions, so that the reader meets the aim and the present state before the work and what is asked of them. Put a section only where it has something to show.

When the work falls into more than one effort, give each effort its own entry in `efforts`, with the sections that belong to it inside. Put in the page's own sections only what concerns the whole page, such as an overview of the efforts and the decisions that belong to none. The page then shows where each effort stands and lets the reader open one effort at a time. An effort keeps the same `id` through every update, and the numbers of the decisions run through the whole page, so that an answer sent back names one decision.

Give the page a `pageId` once and keep it through the session, in the session's JSON file, which you keep at a path you can find again (a scratch folder outside the user's work folders, noted in your working notes). `build.py` does not make a `pageId`; if the file is lost, a new `pageId` starts the page without the answers saved under the old one. The page keeps the user's unsent answers in the browser under that name, so a page built under another name starts without them.

In a report written as text, tag every task with the effort or kind it belongs to, and every decision that belongs to one, so that the user sees which belong together; with one effort and one kind, leave the tags out. On the page, the efforts themselves group the items, so a tag there names a stream of work or a kind inside an effort (see `references/status-page.md`). An effort is a piece of work the user would name on its own: tasks differ in effort when the request they serve, the deliverable, or the repository or project differs, even if the goal sums them up in one sentence. A tag never names a state or a kind of step such as checking or waiting for a push, which the state column carries. Spell an effort the same way everywhere. In a report written as text, the tag goes in square brackets at the start of the task text and the question sentence; for the page, see `references/status-page.md`. Make clear for each effort what finished, what is running or stopped, and what comes next. In a report written as text, the goal and the latest instruction stay one section each.

## Notation of the task state

Write the state column as an emoji plus the state word the skeleton prints for it. The seven states below are fixed, and their emoji are the same in every language.

| Emoji | When to use |
|---|---|
| ✅ | Finished, and the result is verified |
| 🚧 | You are working on it now |
| ⏳ | You are waiting for something that has left your hands to finish, such as a background process, a subagent or CI |
| 🙋 | You cannot proceed until the user decides. Add the number of the question in the decisions, written as the skeleton prints it |
| 📝 | The work is decided but not begun |
| ❗ | It failed, or the result differs from what was expected and work has stopped. Write what happened in the background and notes |
| ⛔ | It was decided not to do it. Write who decided in the background and notes |

If the user has asked you not to use emoji, write only the state word.

For a state that fits none of the seven, you may make a new pair of an emoji and a word in the language of the report. Do not use the seven emoji for any other meaning.

## Check before sending

Polish the report following rule `polishing.md` ("Polish what you wrote before handing it over") in the `writing-rules` skill. Do not run an external reviewer skill on the report. Keep the table structure and the state emoji, which carry meaning.
