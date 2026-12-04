---
name: session-status
description: Use when the user asks about the current state of the session, such as "What's the status?", "How's it going?", "What are you doing now?", "How far along are you?" or "What's left?", also when the user asks for the situation to be explained plainly, and when the user says the same thing in another language. Also use without being asked when reporting at a break in work that spans several tasks, when stopping to ask the user to decide, and when giving progress during long work. Report the session's situation as the current goal, the latest instruction, a task list with states, and the latest status. Add numbered decision questions if the user has something to decide. Keep it to the key points, but give enough background and intent to understand them. For the user, show the report by default as a page on which the user answers the decisions and copies the answers to paste back; for another agent, write it as text.
---

# Purpose

Write the answer so that the user, after reading it, knows what they are aiming for, how far the work has progressed, and what they need to decide, if anything. Check the situation against things that can be verified, such as files, command output and task states. Write the answer to match the facts now.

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
If the request is finished, say so in the latest status and stop. Whether the report asks what to do with what the work produced also follows the section "Ask only what the user must decide, in a form they can answer without the history" of `writing-to-user.md`. Write points of caution that the results of the work brought to light as sentences, not as questions.

If there is only one thing to decide and nothing else to report, such as task progress, the reply may consist of the decisions section alone.

Before writing the tasks, sort them by effort. When the task section lists several tasks and they fall into more than one effort, tag every task with its effort, so that the user can see at a glance which tasks belong together; when all tasks belong to one effort, leave the tags out. An effort is a piece of work the user would name on its own. Two tasks belong to different efforts when any one of these differs: the request they serve, the deliverable they produce, or the repository or project they work on. This holds even when the goal section sums up all the work in one sentence. The tag names the effort, never a state or a kind of step such as checking or waiting for a push, because the state column already carries the state and a state tag does not tell the efforts apart. Spell the same effort the same way in every task and decision. In the reply, put the tag in square brackets at the start of the task text and of the question sentence of a decision that belongs to an effort. On the page, the `category` field carries the tag instead (see `references/status-page.md`). Write the report so that the user can also tell, for each effort, what finished, what is running or has stopped, and what comes next. The goal and the latest instruction stay one section each for the whole report, not one per effort. For the page, see `references/status-page.md`.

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

The report can be shown as a page on which the user reads it, answers the decisions, writes notes on tasks and a message to the agent, and copies all of it to paste into the session. The page shows the state at a glance and lets the user answer without retyping, so it is the default for a report the user reads. Show the report as a page when all of the following hold:

- The user asked for the report, or you report to the user on your own. When another agent or an automated mechanism asks for the status, such as another session sending a message, write the report as text in the reply, because the asker reads the reply as text and does not open a page.
- You can publish a page that the user opens from a link and that you can update in place.
- The user has not asked for the report elsewhere, such as in the chat or as an HTML file. Asking about the status in the chat is not by itself a request for the report in the chat.

Otherwise write the report in the reply, or make what the user asked for. When the page carries the report, the report on the page, decisions included, follows the structure, notation and polishing in this file, and the user answers the decisions there; the reply gives the link and does not repeat what the page shows, as rule `writing-to-user.md` says. Publish the later reports of the session to the same page, so that the user keeps one link.

The page's text follows the same rules and polishing as a reply. Before making the page, read `references/status-page.md`, which describes how to build and update it.

## Check before sending

Polish the report following rule `polishing.md` ("Polish what you wrote before handing it over") in the `writing-rules` skill. Do not run an external reviewer skill on the report. Keep the table structure.
