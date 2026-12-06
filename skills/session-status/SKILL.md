---
name: session-status
description: Use when the user asks about the current state of the session, such as "What's the status?", "How's it going?", "What are you doing now?", "How far along are you?" or "What's left?", when the user asks for the situation to be explained plainly, and when the user asks to collect and show the status of other or recent sessions. Also use without being asked when reporting at a break in work that spans several tasks, when stopping to ask the user to decide, and when giving progress during long work. Report the situation as the current goal, the latest instruction, a task list with states, and the latest status, with numbered decision questions if the user has something to decide. Keep it to the key points, with enough background and intent to understand them. For the user, show the report by default as a page on which the user answers the decisions and copies the answers back; for another agent, write it as text. Also applies when the user says the same thing in another language.
---

# Purpose

Write the answer so that the user, after reading it, knows what they are aiming for, how far the work has progressed, and what they need to decide, if anything. Check the situation against things that can be verified, such as files, command output and task states. Write the answer to match the facts now.

When the user asks about other sessions, such as the sessions of the last few days, cover the sessions the user's request points to, by name or by a time range, and put them in one report, from what can be verified about each: its transcript, the files and repositories it changed, and the state of the processes it started. Treat each session as an effort (see "Structure of the reply"), named by the session's title, and say as of when its information holds. When the environment has its own skill or tool for an overview of its sessions or projects, follow it for what to collect, and this skill for how to report.

## How to write

Follow rule `writing-to-user.md` ("Write replies that someone who has not followed the session can understand") in the `writing-rules` skill.

## Structure of the reply

Write the reply in the language the user writes in, unless they ask for another. Before you write, take the filled skeleton for that language and write the reply into it. Use its headings, column names, state words and the "(recommended)" mark as printed; do not translate them and do not look them up elsewhere.

- If `lang/<code>/reply-template.md` exists in this skill's folder, read it. Codes with a template: the folders under `lang/` that have this file.
- For a language without one, run `python3 -B scripts/skeleton.py --init <code> -o <file>`. It writes the English words as a JSON file. Translate the values into the language, keeping the words in braces as they are. Then run `python3 -B scripts/skeleton.py --lang <code> --labels <file>` and write the reply into what it prints. The script stops with a one-line message when a key is missing, a key is unknown, or a word in braces was dropped. Use the same file for the page (see `references/status-page.md`).

The skeleton has the sections in this order. Omit a section, including its heading, if there is nothing to put in it.

1. The current goal: what the session as a whole is doing, and why.
2. The latest instruction: what you are working on for the last request, what, and why.
3. The tasks: one table row per task, with a number, the task, its state, and background and notes.
4. The latest status: where things stand now, what just finished, what is running, and what comes next.
5. The decisions needed, if the user has something to decide.

Write the decisions in the form given in `asking.md` ("How to write a decision question") in the `writing-rules` skill; the skeleton has the question form with the words of the language. Decide what to ask by following the "Ask only what the user must decide, in a form they can answer without the history" section of `writing-to-user.md`.
Put what you chose and went ahead with in the latest status, or in the background and notes of the tasks. Do not put it in the decisions.
If the request is finished, say so in the latest status, with what is ready for the user to act on, and stop. Write points of caution that the results of the work brought to light as sentences, not as questions.

If there is only one thing to decide and nothing else to report, such as task progress, the reply may consist of the decisions section alone.

When the tasks fall into more than one effort, tag every task with its effort, and every decision that belongs to one, so that the user sees which belong together; with one effort, leave the tags out. An effort is a piece of work the user would name on its own: tasks differ in effort when the request they serve, the deliverable, or the repository or project differs, even if the goal sums them up in one sentence. A tag names the effort, never a state or a kind of step such as checking or waiting for a push, which the state column carries. Spell an effort the same way everywhere. In the reply the tag goes in square brackets at the start of the task text and the question sentence; for the page, see `references/status-page.md`. Make clear for each effort what finished, what is running or stopped, and what comes next. The goal and the latest instruction stay one section each.

## Notation of the task state

Write the state column as an emoji plus the state word the skeleton prints for that emoji. The seven states below are fixed. When one applies, use its emoji with the printed word. The emoji are the same in every language.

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

For a state that fits none of the seven, you may make a new pair of an emoji and a word in the language of the reply that expresses the state. Do not use the seven emoji for any other meaning.

The emoji in the state column carry meaning, so keep them when polishing.

## Showing the report as a page

A report the user reads goes on a page by default: the user sees the state at a glance, answers the decisions, adds notes, and copies it all back into the session. Write the report in the reply instead when another agent or an automated mechanism asked, or when you can neither draw a page in the conversation nor publish one at a link. Show the page where the "Where to show the page" section of the `compose-page` skill says. When the user asked for the report elsewhere, such as in the chat or as an HTML file, make what they asked for; asking about the status in the chat is not such a request. The page holds the whole report, decisions included, in the structure, notation and polishing of this file. The reply does not repeat the report. When the page is published at a link, the reply gives the link, as rule `writing-to-user.md` says, and later reports go to the same link, so that the user keeps one link. When the page is drawn in the conversation, draw each later report there anew, in the same place as the first. Before making the page, read `references/status-page.md`.

## Check before sending

Polish the report following rule `polishing.md` ("Polish what you wrote before handing it over") in the `writing-rules` skill. Do not run an external reviewer skill on the report. Keep the table structure.
