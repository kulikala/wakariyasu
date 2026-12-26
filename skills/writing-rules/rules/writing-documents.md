# Write documents that make sense on their own

A document such as a README, specification, design document, procedure, rule, SKILL.md, or prompt, and a document in another format such as a web page or artifact, a slide deck, or an Office file, is read by people who were not part of the exchange in which it was written. Write it so that a reader can understand it from the document alone.

## How the history of the work is handled depends on the kind of text

| Kind of text | What to include | History of the work |
|---|---|---|
| Reply to the user | The situation and, if the user must decide something, what they must decide | Include only what the user needs to understand the situation: what you did and what for. Follow rule `writing-to-user.md` |
| Body of a document | The subject itself | Leave it out. Write for someone who reads only the document |
| Commit message, PR description | What changed and why | Include the reason for the change. Leave out the order of attempts and the difficulties |
| Published changelog | The changes in the new version that reach the people who use it | Leave it out, including how the version was made. When the tool is a set of skills or rules that direct an agent's work, also leave out the steps the agent takes |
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
- For the text a product shows its users (labels, messages, help), including the files that hold it, use the `clarify-ui` skill instead of the finishing steps below.

## When you finish writing

Finish a document every time you present it to a person or an agent, prototypes and drafts included. For a partly revised document, finish the revised parts, the parts that refer to them, and the parts that state the same matter.

A comment on one place states a standard. Work out what the reader could not do there, fix every place where the same holds, and apply the standard to later documents for the same reader.

In the reply that presents the document, state which finishing steps you took and which you did not take, with the reasons, so that the user can ask for the skipped ones. When the request did not state the reader or what they do with the document, state what you settled.

When a record of agreements covers the instructions you finish, read it first; every finishing step leaves the places it lists as they are.

The finishing steps are as follows.

1. With the `remove-meta-narrative` skill, find and fix sentences that talk about the history of the work or the document itself, and intermediate output of the work.
2. For a document you hand to people or publish, reread it from the viewpoint of a reader who does not know the history, with the `review-for-readers` skill.
3. Polish it by rule `polishing.md`.

When you do finishing step 2, the `review-for-readers` skill does finishing step 3 inside it.

Before finishing step 1, apply the checks that `documents.md` of the language pack for the document's language gives for documents, such as the phrase-list check of the `check-terms` skill. `remove-meta-narrative` and `review-for-readers` do not run these checks.

Choose the finishing steps by the kind of document. The table also says what to do before the steps.

| Kind of document | How to finish |
|---|---|
| Skill (SKILL.md and the references the skill reads) | With the `clarify-skill` skill, check and fix the instructions so that an agent reading the skill can decide from the skill's purpose. Then do finishing steps 1 to 3 |
| Published changelog | Finishing step 2, which includes step 3. When you run `review-for-readers`, tell the reviewing agent that the reader is a person who uses the tool and decides whether to update. Have the reviewing agent raise only two kinds of entry: those from which that person cannot tell what changes or what to do, and those that describe the steps an agent takes instead of what the user gets. Do not add what the README answers: details, and, under the one-line section of a first version, what the tool does. Skip step 1, because a changelog states the difference from the previous version and step 1 would remove it |
| Commit message, PR description | Finishing step 3 only |
| Web page or artifact, slide deck, Office file | Finishing steps 1 to 3 on the text the reader sees, as described below the table |
| Any other document | Finishing steps 1 to 3 |

A web page or artifact, a slide deck, or an Office file is finished like any other document. Apart from the reviewer in `review-for-readers`, the skills and checks used in the finishing steps read plain text. Take the text the reader sees out of the markup or the file format, including labels, captions, speaker notes, alternative text and the words in charts, and check that text. When the file is generated from a source (data, a template, a script), fix the source and generate again; fix the file itself only when it has no source. Keep the text grouped as the reader sees it. A page that only displays other material as it is, such as a diff page, needs finishing only for the text you wrote for it.
