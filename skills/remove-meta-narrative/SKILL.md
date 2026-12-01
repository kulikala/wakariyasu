---
name: remove-meta-narrative
description: Find meta-narrative in a document (README, specification, design document, proposal, procedure, rule, SKILL.md, prompt and so on), that is, sentences in which the document talks about itself or the history of how it was made, and rewrite them so the document talks about its subject itself. Also check that the agent's work log or intermediate output (such as "Not achieved" or "Unknown") has not been left in. Use when the user says things like "Remove the meta-narrative" or "Check for meta-narrative", and when the user says the same thing in another language. Also use without being asked after finishing a document that will be read on its own, before handing it over. Do not use it on replies to the user or reports of work. For a document whose purpose is to record work, such as a work log, do not check the history of how it was made, the work procedure or intermediate output (groups 3 to 5). For a document handed to people, use it before review-for-readers.
---

# Purpose

A document talks about its subject (the mechanism, the specification, the content of a proposal). It does not talk about the document itself, the history of how it was made, the act of writing, or a response to an instruction. The reader reads only the document as handed over.
Some documents are themselves the subject: documents that set how their reader behaves or what form something takes, such as instructions for agents, rules and format specifications. In them, what the document requires or does is content. A sentence about the document's parts, how to read it or the criteria used in writing it is still group 1.

Apply this skill to the body of a document. Do not apply it to replies to the user or reports of work, because their job is to say what was done.
The job of a commit message and of a PR description is to say what was changed and how. So do not apply the part of group 3 about differences from the earlier version. Apply only the part of group 3 about the order of what was tried and the difficulties met, and groups 4 and 5.
When the purpose of a document is to record work (a work log, a progress log, a verification record, minutes, a change history), do not apply groups 3 to 5. Apply only groups 1 and 2.
For a document whose purpose is not to record work (a design document, a specification, a README), apply groups 3 to 5 even to a section that holds a record. Keep a record only if it is needed to understand the content. In that case, put it in a separate section or in a quotation, so that the reader can tell the record from the content.

## Groups of meta-narrative and how to judge them

| Group | Common form | Question to tell them apart |
|---|---|---|
| 1. The document talks about itself | A sentence, or a label on a heading or an item, that states what the document, a chapter or a source covers, its premises, its position or weight, or the criteria used in writing it. Also a sentence about the subject that states only the role a fact or an item plays within the document (such as being the starting point for later sections) | Would what it says still hold if the document did not exist? |
| 2. The document refers to something outside | A phrase that points to another place in the document or to another source without saying where | Can a reader tell what is referred to from the document alone? |
| 3. The history of how it was made remains | A sentence that states the order of the work, a response to a comment or a discussion (whoever it was with), a difference from the earlier version, or a response to the request | Does a reader who reads only the document as handed over need the sentence? |
| 4. The author's work (steps, reports, plans) remains | A sentence that states work the writer can proceed with, work the writer has finished, or work the writer plans next | Does the sentence still read naturally if you add "(the writer, in the course of the work)" at its start? |
| 5. Intermediate output of the work remains | A word or phrase such as not achieved, unknown, unconfirmed, needs checking or TODO that says how far the writer's work has progressed | Does it say how far the writer's work has progressed, rather than how the subject is? |

The fix is set for each group.

- Group 1: Rewrite the sentence so that it is about the thing the document covers, not about the document. If a declaration of premises is a requirement of the subject (such as the permissions needed to use it), write it as a requirement. Remove a label that states only the weight or position of a part within the document, and show weight by where the content is placed and what it says. A mark that states a state or requirement of the subject (such as required or deprecated) is content. For a sentence that states the role an item plays within the document, write what the item means outside the document. If nothing about the subject is left, remove the sentence.
- Group 2: First try removing the phrase. If the text still makes sense, remove it. If it does not, change the phrase to a form that can be identified within the document, such as a chapter number. If the content of what the phrase refers to is needed to understand the text, put the needed part in the body.
- Group 3: Keep only the conclusion. State that something was agreed only when the document shows that the reader took part in the agreement. Write what the writer decided during the work as the current specification or state of the subject, without saying that it was decided. A sentence about what will be done next follows the fix for group 4. If you want to convey the difference from the earlier version, do so outside the document, in the reply when you send it or in a change history.
- Group 4: Remove the work steps and reports, and keep only the conditions, states and results. If you write what will be done next, write it as a promise agreed with the reader. If the document does not show whether the promise was agreed, do not fix the sentence. List it as "needs a decision".
- Group 5: If the reader needs the information as the state of the subject, write it as a state or constraint of the subject (turn "not achieved" into the state that the subject does not support the thing in question).
  - Turn something the writer merely could not verify into a state of the subject (such as "the value is not decided") only when you have verified the state of the subject. If you have not, do not fix the sentence. List it as "needs a decision".
  - If the sentence only says how far the writer's work has progressed, remove it and say it in the reply to the user.
  - For a "needs checking" or TODO mark: if what is to be checked is an undecided matter of the subject, write it as undecided. If it is work remaining for the writer, remove it.

A sentence can be grammatically about the thing the document covers and still be group 1, when it states only the role a fact or an item plays within the document. Removing such a sentence looks like losing information, so judge it by whether it would hold without the document, not by whether something is lost.

Judge by who performs the action of a sentence and whom the sentence addresses, not by its grammatical subject alone. When the action is writing, arranging or following a request, the document or its writer is acting even when neither is named. A sentence that guides the reader through the document (other than a reference that can be identified within it), or that answers whoever asked for the document, is about the document or the request even when no word in it points there.

Group 4 has no single recognizable sentence form, so it is hard to find. A second check works from the reader's side. A sentence addressed to the reader about how to use the subject is content. A sentence in which the writer states their own work, to which a reader could reply that the writer should simply go ahead, belongs to group 4. Sometimes a whole passage of the document is divided by the author's work (for example, into what you can proceed with yourself and what you wait for others on). Fixing individual sentences will not solve that, and the part placed under waiting reads as a judgment on whoever is responsible for it. Reorganize the passage along the subject's own axes (conditions, certainty, scope of impact), for example into what is already decided and what is decided by another party's answer.

## What is not meta-narrative

The following are used by the reader to read the body, so do not treat them as meta-narrative.

- Definitions of symbols and labels used in the body. Write a definition as what the symbol means, not as what the document does with it.
- The purpose of the subject the document covers. An explanation of how to use the document is still meta-narrative.
- Sources and dates.
- References within the document that can be identified, such as by chapter number.
- A difference from the earlier version's numbers that the reader needs for a decision (in an estimate, an actual or a target: how much it moved).
- A preface that draws the reader's attention. Fix it only when it clearly falls under another group.

If unsure, consider whether removing the sentence would change the reader's decision or understanding of the subject. If it would, keep it.

## Procedure

1. Read the document from the start. Set aside what falls under "What is not meta-narrative", and check each remaining sentence against the questions of the five groups. Read headings, table cells, list items and notes too.
2. Fix each sentence that matches, using the fix for its group.
3. After fixing, read it from the start again. Look for sentences whose referent the fix removed, sentences that no longer connect, and places a reader cannot follow without the request, the history or another document.

For a document in a language that has a language pack, also apply the section for remove-meta-narrative in the `skills.md` of that pack (in the `lang/` folder of the `writing-rules` skill), if it has one.

How to write documents in general is in rule `writing-documents.md` ("Write documents that make sense on their own") in the `writing-rules` skill.

## Format of the result

- When asked to remove meta-narrative, return a list of "location / group / before -> after" and the full fixed text. Do not fix a sentence you cannot decide is meta-narrative or content; list it as "needs a decision".
- When you used this skill yourself before handing over a document, hand over the fixed document and say in the reply in one line that you used it. Give the list if the user asks for it.
