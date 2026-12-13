---
name: summarize-session
description: Turn what the current session covered into a document that people or agents who were not in the session can read later and use. Use when the user says things like "Summarize this session", "Summarize what we found" or "Extract my feedback", and when the user says the same thing in another language. Infer from the request which mode the user wants and follow its policy. The modes are document output (the matters asked about), insight extraction (general insights), feedback extraction (the user's feedback with its intent, background and response policy) and log output (a record of the work). Make one document per mode that applies; if none applies, base the structure on the modes' policies. Do not use it for a short summary inside a reply. To extract insights from a text that is not the session (such as a transcript or an article), use extract-insights. For questions about how the session is going, use session-status. When the user does not understand your last reply, use explain-clearly.
---

# Purpose

Put what the session examined, learned and was told into a document that people and agents who were not in it can read and use alone. If the request names the reader or where the document will go, fit that reader. The document is done when everything in it is supported by the records of the session or marked as an estimate or inference, each state it gives holds at the end of the session (or, where the document keeps a state at a point in time, carries that time), and the reply says which records it rests on.

## Choose the mode

Infer from the request what the user wants; if its words do not settle it, infer from the conversation around it and what the session covered.

| Mode | What the user wants |
|---|---|
| Document output | The matters examined and decided in the session, structured as a document |
| Insight extraction | Understanding that holds outside the session, derived from facts confirmed in the session |
| Feedback extraction | The feedback the user gave the agent, with a response policy for each item |
| Log output | A record of the work the agent did |

- If several modes match, make a separate document for each, because each has different readers and uses.
- If none applies, build a structure that fits what the user wants, using the parts of each mode's policy that fit.
- If the request narrows the target to part of the session, narrow to that. Otherwise the target is the goal of the whole session.

## Decide whether the content changes over time

Readers read the document after the session, and a value that changes over time can be wrong by then. Decide from the request which kind the document is.

- Content that does not change over time: build it only from what holds after the session ends, such as purposes, policies, decisions with reasons, and insights. Do not write the state at that point (progress, the current value of a count or size, the published version) or a work log. Write a work log only when the user asks; then put it in a separate section or a quotation, so the reader can tell it from the content.
- Content that contains changing states: the document keeps the state or the course of the work at that point. Write the work log too, and add the time to which each state applies.

Document output, insight extraction and feedback extraction are documents whose content does not change over time (the first bullet) unless the request asks for the state to be kept. Log output is a document that contains changing states (the second bullet).

A work log states what the agent did, and how many times it tried what in which environment. Reordering such content by subject does not stop it from being a work log. The range in which an insight or decision holds (the tool it concerns, the conditions it assumes) is part of that insight or decision, not a work log.

## Records to base the document on

Base the document on records you can verify: the conversation record, changed files, commits and command output, matched against the facts at the end of the session.

- A session that continues from a summary has lost detail and wording. If you can read the original conversation record, read it; if it is large, read the user's statements together with the agent's proposal or question just before each, since an approval cannot be understood without it. Feedback extraction relies on the original record in particular, because a summary does not show whether something is feedback or an instruction, or whether feedback was repeated. If you cannot read it, use the summary, files and commits.
- Use only what is valid at the end of the session. Ignore withdrawn options, facts found wrong, and policies replaced by later instructions. Mention a withdrawal only as part of the reason for a decision, not as the order of what was tried.
- Do not write what you cannot confirm from the records. If you estimate, write it so that it is clear it is an estimate.
- The document goes outside the session, so do not copy information that its owner has not allowed to be shared externally. Write only that it exists. When you quote the user's words, hide only the part that contains it.

## Structuring the document

In every mode, let the reader tell what the document is about as soon as they start reading, with sentences about the subject itself rather than about the document. Say what the document was made from only when the reader needs it, in a section separate from the body.

- Divide the whole into chapters and sections by the axes of the content, not in time order.
- Make each heading say what is in the section, not only name a category.
- Put the overall purpose, the outline of the policy and the intent before the detail. Keep detail only when a reader outside the session would decide or act wrongly without it.
- When items multiply, group them under a higher-level policy instead of listing small items.

### Document output

Structure the material as a document. With a plain list of matters, the reader has to rebuild how they relate and which is the higher-level policy.

The target is the matter the request named, and what the session examined and decided about it.

- Raise the level of abstraction from individual tasks and statements to purposes, policies, and decisions with their reasons.
- Build a hierarchy of chapters and sections that support the document's purpose, and write how the parts relate, so the reader can read from the premises onward.
- Write what was decided separately from what was not. Undecided matters are only those raised in the session as questions and left unanswered; write what is needed to decide them, as a state of the subject.
- Add a reason to each decision, so the reader can judge by the same policy in situations the document does not cover. If the reason depends on a verification, write only what the result supports, not the procedure, the number of trials or the environment.
- Write procedures in the general form, not with the values of a specific version.

### Insight extraction

This mode works from the current session. To extract insights from a text that is not the session, use `extract-insights`, which tells claims from confirmed facts for each speaker or writer.

An insight is general understanding that holds outside the session, built by generalizing from facts so the reader does not misjudge the next time they face the same kind of environment, tool or problem. Leave the agent's work record out. Add short background only when it is needed to understand an insight.

- Combine individual facts into the properties, tendencies, causes and premises they support, and make sections with the insight as the subject. Write facts only as far as they are the basis of an insight. Drop matters that cannot be generalized.
- Organize the insights so that their relations are clear; if one presupposes another, let the reader read from the premise onward.
- For each insight, write the range in which it holds and how it affects the reader's judgment.
- Show certainty by distinguishing confirmed from inferred, and mark an inferred insight as inferred. Do not show it by how many times, by what method, or why it was not confirmed; those belong to a work log.
- Do not write the verification procedure or a list of what was not confirmed (a work log and remaining work, neither an insight) unless the user asks.

### Feedback extraction

Feedback is the user's statement that the agent's behavior or deliverable differs from what they expected. An instruction is a request for what to do from now on; it decides the content of a task, while feedback changes the policy of behavior. Do not list instructions as feedback, or a one-off request looks like a policy to keep following.

Read from the feedback what the user is aiming for, and organize it as a policy toward that aim, so the reader changes their behavior before they receive the same feedback.

- Combine repeated feedback, or feedback from the same aim, into one item raised to the shared aim. That it was repeated is itself evidence that the policy matters.
- For each combined item, write four things: the finding, the intent, the background and target, and the response policy. Do not omit any of the four.
  - The finding is what differed from the user's expectation.
  - The intent is what the user is aiming for with the feedback.
  - The background and target are the situation in which the feedback was given, and the agent behavior or deliverable it was aimed at.
  - The response policy is how the agent will behave.
- When there is a lot of feedback, group items with similar intent into chapters by the viewpoint they share, a viewpoint taken from the feedback itself.
- Quote the user's words only as evidence for the intent, keep quotations short, and do not rewrite them.
- Include the ways of working the user approved as policies to keep following.
- When feedback on the same point changed, use the policy valid at the end of the session.

### Log output

Log output records the work itself, so it may be in time order. Group a series of work into sections. For each, let the reader see first what the work was for and what the result was, in sentences fitted to that work, not the same opening for every section. Keep failed attempts and what was not understood. Write the remaining work and what is waiting for the user's decision.

## Finishing

If the `documents.md` of the document language's pack has a table of kinds of text, choose the kind of text from it; except for log output, use `article` if none fits. Language packs are in `skills/writing-rules/lang/<code>/`. For finishing, follow the "When you finish writing" section of `writing-documents.md`. Treat log output as a work log under "How the history of the work is handled depends on the kind of text" in `writing-documents.md`.

In the reply that presents the document, state the mode you chose and whether the content changes over time. If no mode applied, say so and state the structure you built. Also state the records you based it on, so the user can tell whether you read the original conversation record or took from a summary.
