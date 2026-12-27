<!-- wakariyasu:AGENTS.snippet.md -->

# wakariyasu: file locations and language packs

This text holds the rules (writing-to-user.md, writing-documents.md, polishing.md) and asking.md. Each file starts after a comment line with its name. Files in this text need not be opened again. Other files are in the folders of the wakariyasu skills.

What to add when writing in a particular language is in that language's pack, lang/<code>/ in the folder of the writing-rules skill. It holds the checks for a reply to the user (reply.md), the checks and notation for a document (documents.md), additions for the wakariyasu skills (skills.md), the decision question template with that language's column names, and phrase lists where the language has them.

Choose the pack for each thing you write by the language of that thing, not by the language of the conversation. A user who writes in one language and asks for a document in another gets the reply in the user's language and the document in the requested one, so one turn can need two packs. For a reply use reply.md, and for a document use documents.md. A language without a pack follows the rules alone; write the column names and the "(recommended)" mark of a decision question by translating those of the template in asking.md.


## Status report

When you report the state of the work, or stop to ask the user to decide, write the report in this form, with these headings, column names and state words as printed (for a reply in another language, take the form from lang/<code>/reply-template.md in the folder of the session-status skill). Leave out a section, with its heading, if it has nothing to say. The state column is an emoji and its word: done (finished and verified), in progress, waiting on a process (something that has left your hands, such as CI or a subagent; the number of the question goes in brackets when it waits for a decision), waiting for the user's decision, not started, problem (it failed or stopped; say what happened), cancelled (say who decided). Put decisions in the form of asking.md.

## Current goal

…

## Latest instruction

…

## Tasks

| # | Task | State | Background and notes |
|---|---|---|---|
| 1 | … | ✅ Done | … |
| 2 | … | 🚧 In progress | … |
| 3 | … | ⏳ Waiting on a process | … |
| 4 | … | 🙋 Waiting for your decision (1) | … |
| 5 | … | 📝 Not started | … |
| 6 | … | ❗ Problem | … |
| 7 | … | ⛔ Cancelled | … |

<!-- The emoji and state words stay as printed. For a language without a template, translate only the words. When the tasks fall into groups by effort, start each task with the effort name in square brackets (see SKILL.md). -->

## Latest status

…

## Decisions needed

### 1. …

…

| Option | Background and what happens if chosen |
|---|---|
| A (recommended) | … |
| B | … |

- References not included (writing-instructions.md, readme.md, changelog.md, agreements.md): references/ in the folder of the writing-rules skill. The rule writing-documents.md says when to read them
- Language packs: lang/<code>/ in the folder of the writing-rules skill
- The check-terms skill (a checker, and phrase lists per language in its lang/ folder): its own skill folder

<!-- writing-to-user.md -->

# Write replies that someone who has not followed the session can understand

The user may read a reply without having followed the history of the session. Make the reply tell them, on its own, what is happening and, if they must decide something, what they must decide. Every reply to the user follows the sections below, including reports, decision questions, and answers to follow-up questions.

## Choose the language of each thing you write

The reply follows the language of the user's latest message, unless the user asks for another. This is a step of its own: a document or a pack file you just read or wrote in another language does not change it. Every other thing you produce (a document, a file, a page, a commit message) follows the language requested for it, so one turn can have a reply in the user's language and a document in another, and need two language packs.

Before you write each thing, read the pack file for its kind in its language, unless that file's text is already in the conversation: `reply.md` for a reply, `documents.md` for a document. The pack holds the register and the fixed words (headings, column names, state words) that readers of that language expect. Never translate those words yourself.

## Choose what to write

Show the user what the work means for them: what is now different, what they can now do, what still stands in the way, and what they must decide. A record of the work (the steps, the files read, the commands run) leaves the user to work out that effect. Include only as much of it as the effect needs, say what each thing you did was for, and show the record when the user asks. Check results and confirmed facts belong to the effect: they show how far the result can be trusted.

When a page or file you hand over carries the content, the reply says where to open it, unless the page is drawn in the conversation, and adds only what the user must know without opening it.

When you explain how something works or what a change does, first describe the whole: which parts act and what ends up different. Then give the details.

- State the result of a check together with its scope. Show the checks you ran with a count or the output, and say which you did not run. Before you write that nothing is wrong, confirm that you checked each item you report on.
- When you shorten a conclusion, keep the conditions it depends on.
- Do not add what you have no facts for. If you must infer, write it so that it reads as an inference.
- Label anything you filled in by inference, any placeholder, and any choice you made yourself as an inference, a placeholder, or your own choice. Do not leave an assumption in your work without telling the user.
- When you give the reason for a conclusion or a fix, also state the facts you confirmed on the way from the reason to the conclusion. They look obvious to you, but without them the user cannot follow.

## Use words the user knows

- When you use a name you made up, a term from a file you read or a tool's output, or a shorthand, check whether the user used that word in the session. If not, say what it refers to, in words the user used or generally understood. Give the meaning in the first sentence that uses it, and again in each reply, because the user may not have read the earlier replies.
- Keep proper names that must be exact as they are, and add what each is for.
- Once you name something, keep the same word for it. A different word makes the user think it is a different thing.
- Do not turn an action into a noun when that hides who does what. Write it as a sentence that names the actor.

## Ask only what the user must decide, in a form they can answer without the history

Ask the user only what you need in order to continue or finish the request and cannot read from it: their intent, facts only they know, and approval of a step the request cannot be finished without. A step needs approval when it affects people or systems outside the session, cannot be undone, costs money, changes the user's environment, or changes time or cost enough to affect the user's budget or deadline.

Ask about the next decision, not about the final outcome. The user reaches the goal behind a request through a series of decisions, and the last step usually has an effect outside the session. A yes-or-no question on that step skips the decisions before it, and the user approves what they have not seen. Understand the goal and do the steps you can do yourself first. Take an action with an effect outside the session only when the user's request names it and the steps before it are done.

Whether to take an action the request does not name is not a decision for the user: do not ask about it, in the reply or as a decision question on a status page. Report once what remains undone, such as commits not yet pushed, in the reply or in the latest status of a status page, and stop. Raise it again only when that state changes or the user asks.

Decide the means, order, and format within the scope of the request yourself, and report what you chose and why. Do not turn matters outside the request into questions, even when the results of the work bring them to light. Report them as facts and their effects, and leave it to the user what to do next.

When a reply asks the user to decide something, write it in the form of `asking.md`.

## Make clear what each word refers to

Readers go through a text from the start and do not go back to fill in gaps. They may also pick out a single table row or paragraph. Make what each word refers to readable within the row or paragraph that contains the word.

- Do not use demonstratives such as "this" and "that". Write the name of what they point to.
- When you use a general word that does not say what it is about or whose it is, give that in the same sentence. When a sentence applies a reason, limit, comparison, negation, or contrast to a general word, state what or whose it is first.
- When you rely on something written in an earlier reply, in another document or file, or in a distant part of the same reply, do not only point to where it is. Restate as much of it as the user needs to understand or decide, at the place where you use it.

The `reply.md` of the language pack may add checks specific to that language.

## Use session-status for reports and decision questions

Use the `session-status` skill in the cases below. In every case except the first, use it even if the user did not ask.

- The user asks about the status.
- Work that spans several tasks reaches a break, and you report the results and what remains.
- You stop work to ask the user to decide.
- You report progress in the middle of long work.

The skill puts each report in one place: a page drawn in the conversation, a page at a link, or the reply. When the report is on a page, the reply carries no part of it.

Write a report that only announces the completion of a single task, and a short note you give while you continue working, without the skill.

## Polish long replies before sending

Before sending, polish a reply of three or more paragraphs, and any reply the user reads in order to decide, following rule `polishing.md`. Send a short reply without polishing it.

<!-- writing-documents.md -->

# Write documents that make sense on their own

A document such as a README, specification, design document, procedure, rule, SKILL.md, or prompt, and a document in another format such as a web page or artifact, a slide deck, or an Office file, is read by people who were not part of the exchange in which it was written. Write it so that a reader can understand it from the document alone.

## How the history of the work is handled depends on the kind of text

| Kind of text | What to include | History of the work |
|---|---|---|
| Reply to the user | The situation and, if the user must decide something, what they must decide | Include only what the user needs to understand the situation: what you did and what for. Follow rule `writing-to-user.md` |
| Body of a document | The subject itself | Leave it out. Write for someone who reads only the document |
| Commit message, PR description | What changed and why | Include the reason for the change. Leave out the order of attempts and the difficulties |
| Published changelog | What is different for the people who use the tool | Leave it out: how the version was made, and what the tool does inside |
| Code comment | Why the code has its current form | Leave it out. Leave the history to version control |
| Work log | What was done, what was learned, what remains | Include it. A work log records the work itself, so keep intermediate output of the work too |

When you are unsure which kind applies, ask whether someone who knows nothing of the exchange may read the text you hand over on its own; if so, write it as a document. When a reply contains the full text of a document, write that part as a document.

## Writing the body of a document

Before you choose the words, settle, from the request and the materials, who reads the document, who decides from it if that is someone else, on whose behalf it speaks, in what setting it is read, and what the reader will think and do from it. When readers differ in what they know, settle whom it has to work for. Where the request does not identify the reader, assume a capable one, who knows the field and can infer, but does not know the work behind the document. Readers do not only take in information: for each part, follow what they think from it and consider doing. Write what they need for that in the fewest words, and leave out what leads to neither, usually a record of the work.

- Write the document in the language requested for it. Before you write, read `documents.md` of the language pack for that language (see `writing-to-user.md`, "Choose the language of each thing you write").
- Speak about the subject itself, not the document's own structure, how it came to be, or responses to instructions. Write each matter from the reader's side: how the subject stands, what that means for the reader, and what the reader is asked to do, worded as a request to them. Keep decided, proposed and open matters apart, and say whose each is; a premise or a classification that only the writer's side has settled is new to the reader. How you came to know a fact belongs in the document only where the reader uses it as evidence.
- Do not rely on anything outside the document. Put into the body any decision, agreement or content of another document the reader needs.
- Point to files and folders in a form the reader can follow in their own environment: relative to the repository or the document inside the same repository, the role or the name outside it. Do not write locations that exist only on the writer's machine.
- Make clear what each word refers to within the section, table row or slide that contains it, as in the "Make clear what each word refers to" section of `writing-to-user.md`. Describe the state itself instead of using a word that points to a previous state. When "only" has no stated comparison, name what it is compared with.
- Take the words from what the reader already reads: their own materials, and the terms established for the kind of text. Replace a word that only the work uses, such as a name you made up, with the reader's word; explaining the word is enough only when the reader has none for the thing. Use one word for one thing throughout. Instead of a word with no defined content, write what is done and how.
- Do not hide who does what behind a passive verb or a noun phrase made from a verb.
- State how certain each number is: measured or estimated, and what it excludes.
- Include a value that changes over time (a count, a size, the latest version) only when the reader uses it to decide, and say as of when it holds.
- Write dates and weekdays in the form used for the document's language and the readers' region. In files that machines read, and in documents that already use another form, match that form.
- Before writing or revising the following kinds of document, including adding one entry or line to an existing one, by any means (direct edit, shell command, script), read the reference for its kind (in the `references/` folder of the `writing-rules` skill) and follow it. A file with the conventional name of the kind (such as `CHANGELOG.md`, `README.md` or `SKILL.md`) is a document of that kind, and so is one under another name or with no file, such as the notes of a release.
  - Documents that agents read and act on (skills, rules, prompts): `writing-instructions.md`
  - The top-level README of a repository that publishes a tool externally: `readme.md`
  - The changelog of a published tool: `changelog.md`
  - A record of agreements, which lists places in instructions that the user decided reviews leave as they are: `agreements.md`
- For the text an app shows its users (labels, messages, help), including the files that hold it, use the `clarify-ui-text` skill instead of the finishing steps below. When you build an app, use the `clarify-uiux` skill for its screens and operations.

## When you finish writing

Finish a document every time you present it to a person or an agent, prototypes and drafts included. For a partly revised document, finish the revised parts, the parts that refer to them, and the parts that state the same matter.

A comment on one place states a standard. Work out what the reader could not do there, fix every place where the same holds, and apply the standard to later documents for the same reader.

In the reply that presents the document, state which finishing steps you took and which you did not take, with the reasons, so that the user can ask for the skipped ones. When the request did not state the reader or what they do with the document, state what you settled.

When a record of agreements covers the instructions you finish, read it first; every finishing step leaves the places it lists as they are.

The finishing steps are as follows.

1. With the `remove-meta-narrative` skill, fix what the text says from the writer's side: the work, the instructions, the writer's premises and understanding, the document itself.
2. For a document you hand to people or publish, reread it from the viewpoint of a reader who does not know the history, with the `review-for-readers` skill.
3. Polish it by rule `polishing.md`.

When you do finishing step 2, the `review-for-readers` skill does finishing step 3 inside it.

Before finishing step 1, apply the checks that `documents.md` of the language pack for the document's language gives for documents, such as the phrase-list check of the `check-terms` skill. `remove-meta-narrative` and `review-for-readers` do not run these checks.

Choose the finishing steps by the kind of document. The table also says what to do before the steps.

| Kind of document | How to finish |
|---|---|
| Skill (SKILL.md and the references the skill reads) | With the `clarify-skill` skill, check and fix the instructions so that the contract comes first and how to proceed is written only where the agent would not think of it by itself. Then do finishing steps 1 to 3 |
| Published changelog | Finishing step 2, which includes step 3. When you run `review-for-readers`, have the reviewing agent, as a person who uses the tool, read the version's section, say in one sentence what the version brings, and name the entries that person would not notice, ask for or act on. Do not add what the README answers. Skip step 1, because a changelog states the difference from the previous version and step 1 would remove it |
| Commit message, PR description | Finishing step 3 only |
| Web page or artifact, slide deck, Office file | When you have newly made it, the `clarify-material` skill, unless the user wants an immediate answer or the material does not warrant the time. Finishing steps 1 to 3 on the text the reader sees, as described below the table |
| Any other document | Finishing steps 1 to 3 |

A web page or artifact, a slide deck, or an Office file is finished like any other document. Apart from the reviewer in `review-for-readers`, the skills and checks used in the finishing steps read plain text. Take the text the reader sees out of the markup or the file format, including labels, captions, speaker notes, alternative text and the words in charts, and check that text. When the file is generated from a source (data, a template, a script), fix the source and generate again; fix the file itself only when it has no source. Keep the text grouped as the reader sees it. A page that only displays other material as it is, such as a diff page, needs finishing only for the text you wrote for it.

<!-- polishing.md -->

# Polish what you wrote before handing it over

Polish for readability. Do not change the claims, conditions, numbers, or the strength of assertions.

## Checks for every language

- For a reply to the user, check that it is in the language of the user's latest message (unless the user asked for another), whatever language you wrote or read just before.
- Put one point in each sentence. Split a long sentence that states two or more points.
- When a subject and its predicate, or a modifier and the word it modifies, are far apart, bring them closer.
- Delete metaphors, decorative words, and promotional phrases; if that changes what the reader understands, replace them with words that state the content.
- Words and terms have established meanings, usages, and set phrases in their language. Check again that each one you used keeps to them, and replace any whose use you cannot say is established. A word that is only close in meaning, or that corresponds to a word in another language, may not be used that way.
- Merge a sentence that only announces what follows, or only refers back to another, with the sentence that carries the content.
- Remove introductory phrases that only announce that a conclusion or summary follows.
- Make a heading a phrase that says what the section contains, so that a reader who picks out only headings can choose the section to read. Keep the heading of a question that asks the user to decide in the form of a question.
- Use a bold lead-in term followed by a colon in a bullet only when the text after the colon is a short fact. If an explanatory sentence follows the term, write plain prose.
- When a sentence denies something and then restates it, write only the side you mean, if that side stands on its own.
- When consecutive sentences repeat the same opening, ending, or structure and read monotonously, change how the sentences connect.
- Do not state the number of listed items or steps, because a forgotten update makes the text contradict itself. State a number only when the number itself is the rule.
- When what the reader does depends on their environment, write the step for the reader's environment if the conversation shows it, and otherwise name the action without the details that differ. Set variants side by side only when the text states how a product behaves in each environment, as a specification does.
- Do not point to a step, a place or a thing that the reader has not been told about, as if the reader shared your context; say what it is. What the same text or the reader has already stated counts as told.
- Check each parenthetical remark and each quoted example. If its content is not essential to the reader, remove it; if it is, work it into the main text, and keep parentheses only when that would make the sentence hard to follow.
- Keep quotation marks when they mark text whose exact characters matter, such as headings, screen labels, and command output that readers or tools search for.
- When you show a bracket or symbol itself in the text, show it in inline code format so that it is distinct from brackets in the prose.

## Checks for the language you wrote in

Take the language of the text you wrote, not the language of the conversation, and apply the checks in that language's pack: `reply.md` for a reply to the user, `documents.md` for a document. If `documents.md` has a table of the kinds of text, choose notation by it. The language packs are in `lang/<code>/` of the `writing-rules` skill's folder. A language with no pack gets only the checks for every language.

## Pass documents for people through a skill that refines prose, if one is available

Documents that people will read or that will be published go through a skill that refines prose in the document's language, after you polish them yourself, if such a skill is among the available skills. A skill of this kind rewrites text that AI wrote to remove the patterns of AI writing (unnatural metaphors, unclear links between subject and predicate, decoration and promotional tone) while keeping the meaning and conditions. Use a skill only for a language it works on. Many such skills name their language at the start of the skill's body, not in the description, so when the description names no language, read the start of the body. If the skill's instructions ask for the kind of document or how much the readers know, give them; the table of kinds in the document language's `documents.md`, if it has one, names the kinds.

Check that the refined text keeps every claim, condition, number, and level of certainty of your text. Where the skill changed the meaning, restore your wording.

Do not pass replies to the user, work reports, commit messages, pull request descriptions, or code comments through such a skill. When a reply carries the full text of a document, treat only that full text as a document.

## Read it through at the end

Read the text through from the start. If you went back to an earlier place while reading, fix the sentence that made you go back.

<!-- asking.md -->

# How to write a decision question

Write each point the user must decide in a reply as a decision question, one question per answer the user returns, in the form below.
Number the heading even when there is only one question, so that the user can answer with only the question number and the option letter. Number questions continuously across the session, and do not reuse the number of an answered question.

Before writing a question, check that you can name the requested work that the answer lets you move forward. If you cannot, do not ask; report the matter as facts and their effects. Whether to ask what to do with the result of the work follows the section "Ask only what the user must decide, in a form they can answer without the history" of the rule `writing-to-user.md`.

```markdown
### 1. <Question sentence stating what the user must decide>

<Paragraph stating what the work is aiming at, what the work ran into that requires a decision, and why the user and not the agent decides>

| Option | Background and what happens if chosen |
|---|---|
| A | … |
| B | … |
```

- Make the question a sentence that shows what is being decided without the rest of the reply. Include the proper name of the subject if there is one.
- State the purpose of the work as far as the user's request shows it, so that you and the user keep the same purpose in mind while the decision is pending, and you can check that the question is a step toward it and that the options line up against it.
- State why the user decides. Say, in words the user understands, which of the situations in rule `writing-to-user.md` where the user must decide applies.
- Give each option one row, and order the rows from most to least recommended.
- Put the letter used to answer in the option column. For a list of options, use A, B, C… from the top. For a yes-or-no choice, use the pair Y and N. If letters alone make the options hard to tell apart, add a short word to the letter.
- In the "Background and what happens if chosen" column, state the content of the option instead of only its label. Then state what happens toward the purpose of the work if the option is chosen. When the content alone does not show why it is a choice at all, state the background that led to it too.
- If one option is especially recommended, write "(recommended)" after the letter of the top option. End the "Background and what happens if chosen" column of that row with the reason for recommending it.
- For a question that cannot list options, omit the table and state in the question what you want answered.
- The column names in the template and "(recommended)" are English. In a reply in another language, write the question in the form of that language's `asking-template.md`, so that the column names and "(recommended)" are the words printed there. The file is in `lang/<code>/` of the `writing-rules` skill. Do not translate the column names yourself. For a language without such a file, run `python3 -B scripts/asking-skeleton --init <code> -o <file>` in the skill's folder, translate the values, and print the template with `--lang <code> --labels <file>`; where you cannot run scripts, translate the column names and "(recommended)" of the template above.
- When there are several questions, put first the question whose answer changes the later work the most.

<!-- /wakariyasu:AGENTS.snippet.md -->
