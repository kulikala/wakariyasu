---
name: remove-meta-narrative
description: Find meta-narrative in a document (README, specification, design document, proposal, procedure, rule, SKILL.md, prompt and so on), that is, the writer's side left in the text readers get (the work done, the instructions received, the writer's own understanding, words and sentences that rest on what only the writer knows, the document's structure and history), and rewrite it as what readers take from the subject. Use when the user says things like "Remove the meta-narrative" or "Check for meta-narrative", and when the user says the same thing in another language. Also use without being asked after finishing a document that will be read on its own, before handing it over. Do not use it on replies to the user or reports of work. In a document whose purpose is to record work, such as a work log, check only what it says about itself and what rests on things its readers cannot know. For a document handed to people, use it before review-for-readers.
---

# Purpose

Meta-narrative is the writer's side of a document, left in the text its readers get: the work the writer did or plans, the instructions the writer was given, what the writer understood or judged along the way, words and sentences that rest on a premise only the writer knows, and the document's own structure and history. The writer is whoever made the document, a person or an agent.

Readers have only the document as handed over, and come for what its subject means to them. Rewrite each piece of meta-narrative into what readers are to take from the subject at that place: how it stands, what that means for them, or what they are asked to do. When nothing is left for them, remove it.

## What the skill applies to

Apply this skill to the body of a document, not to replies to the user or reports of work. In the text an app shows its users, a note on how the app works inside is meta-narrative unless users need it to act.
In instructions for agents, rules and format specifications, what the document requires or does is content. A sentence about the document's parts or the criteria used in writing it, which changes nothing that its readers do, is still meta-narrative.
In a commit message or PR description, the difference from the earlier version is content.
In a document that records work (a work log, progress log, verification record, minutes, change history), the work, its history and its results are content: only groups 1 and 2 apply.
For any other document, apply groups 3 to 5 even to a section that holds a record. Keep a record only if it is needed to understand the content, in a separate section or a quotation.

## Groups of meta-narrative and how to judge them

The groups are the forms in which the writer's side usually remains. They help you find it and do not limit it: a sentence that fits the definition is meta-narrative even when it fits no group, and is rewritten as the purpose says.

| Group | Common form | Question to tell them apart |
|---|---|---|
| 1. The document talks about itself | A sentence, or a label on a heading or an item, that states what the document, a chapter or a source covers, its premises, its position or weight, or the criteria used in writing it. Also a sentence about the subject that states only the role a fact or an item plays within the document | Would what it says still hold if the document did not exist? |
| 2. The text rests on a premise only the writer knows | A phrase that points to another place in the document or to another source without saying where; a demonstrative, a count of items or a name whose referent the text does not give. Also a sentence worded in answer to something the text does not state, such as an objection, an alternative or an earlier state; a word of addition, contrast or exception whose other side is missing is a sign of it | Can a reader tell from the document alone what is referred to, and why the sentence is worded as it is? |
| 3. The history of how it was made, or the instructions for it, remain | A sentence that states the order of the work, a response to a comment or a discussion (whoever it was with), a difference from the earlier version, a response to the request, or an instruction or a condition of the request restated as content | Does a reader who reads only the document as handed over need the sentence? |
| 4. The writer's work (steps, reports, plans) remains | A sentence that states work the writer has finished, could do now or plans to do | Does the sentence still read naturally if you add "(the writer, in the course of the work)" at its start? |
| 5. Intermediate output of the work remains | A word or phrase such as not achieved, unknown, unconfirmed, needs checking or TODO that says how far the writer's work has progressed | Does it say how far the writer's work has progressed, rather than how the subject is? |
| 6. The writer's own understanding remains | A sentence that states how the writer grasped, sorted or settled the matter, or that explains the subject by something only the writer has in view | Is it something readers want to know about the subject, or of use only to the writer? |

- Group 1: Rewrite the sentence to be about the subject, not the document. If a declaration of premises is a requirement of the subject, write it as a requirement. Remove a label that states only the weight or position of a part within the document, and show weight by where the content is placed and what it says. A mark that states a state or requirement of the subject (such as required or deprecated) is content. For a sentence that states an item's role within the document, write what the item means outside it. If nothing about the subject is left, remove the sentence.
- Group 2: Remove the phrase if the text still makes sense. Otherwise name what it refers to, or change it to a reference identifiable within the document, such as a chapter number. If the reader needs the referred-to content to understand the text, put it in the body. When a sentence rests on an unstated premise, state the premise if readers need it to understand the subject or to act; otherwise rewrite the sentence so that it says what it means without the premise. When you cannot find out what a phrase refers to or rests on, list it as "needs a decision".
- Group 3: Keep only the conclusion. Follow an instruction without stating it, and write a condition from the request only where readers need it to understand the subject. Say something was agreed only when the document records its reader as a party to the agreement. Write what the writer decided as the current specification or state of the subject. Convey a difference from the earlier version outside the document, in the reply or a change history.
- Group 4: Remove work steps and reports; keep conditions, states and results. Write what will be done next only as a promise agreed with the reader; if the document does not show agreement, do not fix the sentence and list it as "needs a decision" in the result (see "Format of the result").
- Group 5: If the reader needs the information, write it as a state or constraint of the subject (turn "not achieved" into the state that the subject does not support the thing).
  - Turn something the writer merely could not verify into a state of the subject (such as "the value is not decided") only when you have verified that state. Otherwise do not fix the sentence; list it as "needs a decision".
  - If the sentence only says how far the writer's work has progressed, remove it and say it in the reply.
  - For a "needs checking" or TODO mark: write an undecided matter of the subject as undecided; remove work remaining for the writer.
- Group 6: State what the sentence lets readers conclude about the subject, in the words they use for it.

Judge by who performs the action and whom the sentence addresses, not by the grammar of the sentence. When the action is writing, arranging or following a request, the document or its writer is acting even when neither is named. A sentence that guides the reader through the document (other than an identifiable reference), or that answers whoever asked for it, is about the document or the request. A sentence that states only the role a fact plays within the document is group 1 even though it names the fact; judge it by whether it would hold without the document, not by whether removing it loses information.

Group 4 has no single recognizable sentence form. Check from the reader's side: a sentence addressed to the reader about how to use the subject is content; a sentence in which the writer states their own work, to which a reader could reply that the writer should simply go ahead, is group 4. Sometimes a whole passage is divided by the writer's work (what the writer can proceed with, and what waits for others). Fixing its sentences will not solve that, and the part that waits for others reads as a judgment on them. Reorganize the passage along the subject's own axes (conditions, certainty, scope of impact), for example into what is already decided and what depends on another party's answer.

## What is not meta-narrative

The following are content, even where they match a group.

- A method or a way of working that is itself what readers are to learn.
- Work that the document proposes to its readers or asks them to approve.
- A claim, a recommendation or an assessment that readers are to weigh, with its reasons and how certain it is.
- Definitions of symbols and labels used in the body, written as what the symbol means.
- The purpose of the subject.
- Sources and dates.
- References within the document that can be identified, such as by chapter number.
- A difference from the earlier version's numbers that the reader needs for a decision.
- A remark that draws the reader's attention to something about the subject.

If unsure, keep a sentence when removing it would change the reader's decision or understanding of the subject.

## When the document is done

Reading the document from the start after the last fix shows that:

- No sentence, heading, table cell, list item or note is meta-narrative of a kind that applies to the document, except what is left unfixed as "needs a decision" and reported as such.
- The fixes left no word without its referent and no sentence that does not connect, and a reader can follow the document without the request, the history, another document or a premise that only the writer knows.

For a document in a language that has a language pack, also apply the section for remove-meta-narrative in the `skills.md` of that pack (in the `lang/` folder of the `writing-rules` skill), if it has one.

## Format of the result

- When asked to remove meta-narrative, return a list of "location / group / before -> after" and the full fixed text. List a sentence that you cannot tell from content as "needs a decision" without fixing it.
- When you used this skill yourself before handing over, hand over the fixed document, say in one line that you used it, and list what needs a decision. Give the rest of the list if asked.
