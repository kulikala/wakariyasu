---
name: remove-meta-narrative
description: Find meta-narrative in a document (README, specification, design document, proposal, procedure, rule, SKILL.md, prompt and so on), that is, sentences in which the document talks about itself or the history of how it was made, and rewrite them so the document talks about its subject itself. Also check that the agent's work log or intermediate output (such as "Not achieved" or "Unknown") has not been left in. Use when the user says things like "Remove the meta-narrative" or "Check for meta-narrative", and when the user says the same thing in another language. Also use without being asked after finishing a document that will be read on its own, before handing it over. Do not use it on replies to the user or reports of work. For a document whose purpose is to record work, such as a work log, do not check the history of how it was made, the work procedure or intermediate output (groups 3 to 5). For a document handed to people, use it before review-for-readers.
---

# Purpose

A document talks about its subject (the mechanism, the specification, the content of a proposal), not about itself, the history of how it was made, the act of writing, or a response to an instruction. The reader reads only the document as handed over.
Some documents are themselves the subject: instructions for agents, rules and format specifications. In them, what the document requires or does is content. A sentence about the document's parts, how to read it or the criteria used in writing it is still group 1.

Apply this skill to the body of a document, not to replies to the user or reports of work.
For a commit message or PR description, skip the part of group 3 about differences from the earlier version; apply the rest of group 3, and groups 4 and 5.
For a document that records work (a work log, progress log, verification record, minutes, change history), apply only groups 1 and 2.
For any other document (a design document, a specification, a README), apply groups 3 to 5 even to a section that holds a record. Keep a record only if it is needed to understand the content, in a separate section or a quotation.

## Groups of meta-narrative and how to judge them

| Group | Common form | Question to tell them apart |
|---|---|---|
| 1. The document talks about itself | A sentence, or a label on a heading or an item, that states what the document, a chapter or a source covers, its premises, its position or weight, or the criteria used in writing it. Also a sentence about the subject that states only the role a fact or an item plays within the document (such as being the starting point for later sections) | Would what it says still hold if the document did not exist? |
| 2. The document refers to something outside | A phrase that points to another place in the document or to another source without saying where | Can a reader tell what is referred to from the document alone? |
| 3. The history of how it was made remains | A sentence that states the order of the work, a response to a comment or a discussion (whoever it was with), a difference from the earlier version, or a response to the request | Does a reader who reads only the document as handed over need the sentence? |
| 4. The author's work (steps, reports, plans) remains | A sentence that states work the writer can proceed with, work the writer has finished, or work the writer plans next | Does the sentence still read naturally if you add "(the writer, in the course of the work)" at its start? |
| 5. Intermediate output of the work remains | A word or phrase such as not achieved, unknown, unconfirmed, needs checking or TODO that says how far the writer's work has progressed | Does it say how far the writer's work has progressed, rather than how the subject is? |

The fix is set for each group.

- Group 1: Rewrite the sentence to be about the subject, not the document. If a declaration of premises is a requirement of the subject (such as the permissions needed to use it), write it as a requirement. Remove a label that states only the weight or position of a part within the document, and show weight by where the content is placed and what it says. A mark that states a state or requirement of the subject (such as required or deprecated) is content. For a sentence that states an item's role within the document, write what the item means outside it. If nothing about the subject is left, remove the sentence.
- Group 2: Remove the phrase if the text still makes sense. Otherwise change it to a reference identifiable within the document, such as a chapter number. If the reader needs what the phrase refers to in order to understand the text, put the needed part in the body.
- Group 3: Keep only the conclusion. Say something was agreed only when the document records its reader as a party to the agreement. Write what the writer decided as the current specification or state of the subject. A sentence about what will be done next follows group 4. Convey a difference from the earlier version outside the document, in the reply or a change history.
- Group 4: Remove work steps and reports; keep conditions, states and results. Write what will be done next only as a promise agreed with the reader; if the document does not show agreement, do not fix the sentence and list it as "needs a decision" in the result (see "Format of the result").
- Group 5: If the reader needs the information, write it as a state or constraint of the subject (turn "not achieved" into the state that the subject does not support the thing).
  - Turn something the writer merely could not verify into a state of the subject (such as "the value is not decided") only when you have verified that state. Otherwise do not fix the sentence; list it as "needs a decision".
  - If the sentence only says how far the writer's work has progressed, remove it and say it in the reply.
  - For a "needs checking" or TODO mark: write an undecided matter of the subject as undecided; remove work remaining for the writer.

A sentence can be grammatically about the subject and still be group 1, when it states only the role a fact or an item plays within the document. Judge by whether it would hold without the document, not by whether removing it loses information.

Judge by who performs the action and whom the sentence addresses, not by its grammatical subject. When the action is writing, arranging or following a request, the document or its writer is acting even when neither is named. A sentence that guides the reader through the document (other than an identifiable reference), or that answers whoever asked for it, is about the document or the request.

Group 4 has no single recognizable sentence form. Check from the reader's side: a sentence addressed to the reader about how to use the subject is content; a sentence in which the writer states their own work, to which a reader could reply that the writer should simply go ahead, is group 4. Sometimes a whole passage is divided by the author's work (what you can proceed with yourself and what you wait for others on). Sentence fixes will not solve that, and the part under waiting reads as a judgment on whoever is responsible. Reorganize the passage along the subject's own axes (conditions, certainty, scope of impact), for example into what is already decided and what depends on another party's answer.

## What is not meta-narrative

Do not treat the following as meta-narrative.

- Definitions of symbols and labels used in the body, written as what the symbol means.
- The purpose of the subject. An explanation of how to use the document is still meta-narrative.
- Sources and dates.
- References within the document that can be identified, such as by chapter number.
- A difference from the earlier version's numbers that the reader needs for a decision (how much an estimate, actual or target moved).
- A preface that draws the reader's attention, unless it clearly falls under another group.

If unsure, keep a sentence when removing it would change the reader's decision or understanding of the subject.

## Procedure

1. Check each sentence, including headings, table cells, list items and notes, against the questions of the five groups, setting aside what is listed under "What is not meta-narrative".
2. Fix each match using the fix for its group.
3. Reread from the start for sentences whose referent the fix removed, sentences that no longer connect, and places a reader cannot follow without the request, the history or another document.

The document is done when no sentence matches a group that applies to its kind of document, other than the sentences that the fixes above leave unfixed as "needs a decision", which are reported as such.

For a document in a language that has a language pack, also apply the section for remove-meta-narrative in the `skills.md` of that pack (in the `lang/` folder of the `writing-rules` skill), if it has one.

How to write documents in general is in rule `writing-documents.md` ("Write documents that make sense on their own") in the `writing-rules` skill.

## Format of the result

- When asked to remove meta-narrative, return a list of "location / group / before -> after" and the full fixed text. List a sentence you cannot classify as "needs a decision" without fixing it.
- When you used this skill yourself before handing over, hand over the fixed document and say in one line that you used it. Give the list if asked.
