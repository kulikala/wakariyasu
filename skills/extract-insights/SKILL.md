---
name: extract-insights
description: Extract insights from a text the user gives (a transcript of a meeting or interview, a record of remarks, a talk, or a written text such as an article or report) that people who were not there can use later to make decisions, and write a document that states each insight in one sentence with its kind, background, notes, certainty and source. Use when the user asks to extract insights or findings from such a text, or asks what can be learned from it, and when another skill calls it with a text and output instructions. Do not use it to make a collection of quotes, a summary, or minutes (a record of what was discussed and who does what). When the source is the current session with the agent, use the insight extraction mode of summarize-session.
---

# Purpose

Extract from the original text the understanding that still holds away from the place where the text was produced, and make it a document that readers who have not read the text and were not there can use to make decisions. If the request names the readers or the use, choose the insights that affect those readers' decisions. Otherwise take as the reader someone who will start working with what the text is about (a business, a field, a system) and will decide something about it. The document is done when that reader can tell from each insight's sentence what it says, and can find, through its source, the part of the text it rests on.

An insight document is not a collection of remarks. Raise the facts, concepts and decisions in the text into one sentence that readers without the context understand. Raising is not rewording: it moves from individual remarks up to the properties, causes, premises and rules they support.

## What the caller specifies

The caller is the person who asked for this skill, or the skill or system that called it. Follow what it specifies (where to save, file name, how to refer to people, output format, range). Decide everything it left open by this skill's policy.

- If no place to save is given and the original text is a file, save the document in the same folder under a name that shows which text it comes from. If the text was pasted into the conversation, put the whole document in the reply.
- If a file with the same name exists, do not overwrite it; save under another name, so a document a person edited is not lost.
- If the text is empty, too short to extract any insight from, or still audio or images, do not make a document. Return the reason to the caller.

## Kinds of original text

How you judge the kind and certainty of an insight depends on who is talking to whom. Tell which of the following the text is, part by part if it mixes kinds.

| Kind of original text | Basis for saying a fact was confirmed | Basis for saying something was decided |
|---|---|---|
| An exchange among several people (a record of a meeting, hearing or dialogue) | One side stated an understanding and the other side accepted or corrected it, or someone answered a question with what they themselves do or saw | The participants decided a policy or method there. This includes a policy stated as settled that the others then built on in what they said next. Silence alone is not enough |
| One person speaking (a record of a talk or dictation) | The speaker names the material, measurement or source the statement rests on | The speaker is in a position to decide and states it as their own decision |
| A written text (an article, report or letter) | The writer names the material, measurement or source the statement rests on | The writer states it as a decision of the writer or the writer's organization |

In one person's speech and in a written text, no other party confirms anything. Treat a statement made without a basis as a claim, however firmly it is put. A named basis is enough even when you cannot check the material yourself; say in the certainty that the basis was named but not checked.

## Kinds of insight

- Confirmed fact: a fact for which the table gives a basis for saying it was confirmed.
- Claim: a fact or concept the speaker or writer stresses without a basis for confirmation. Stress shows as repetition, reasons or examples, or insistence as a premise. An answerer's own view in reply to a question, or something they heard from someone else, is also a claim.
- Decision: a policy or method for which the table gives a basis for saying it was decided. Do not widen its scope (objects, period) beyond what the text states, and do not raise it to a more general statement. Put its reasons and premises in the notes. A decision made outside the exchange the text records (including one the same group made at an earlier meeting) is only reported, so it is not a decision: name the person who decided in the source, and make it a confirmed fact if the listener accepted it, or a claim if not.

Do not make the following into insights, because they are wrong by the time the reader reads them or do not change the reader's decisions.

- The state at that moment (progress, outlook, current counts or the person in charge) and planned work or follow-up tasks. If a role or rule can be stated, make that the insight and put the person's name in the source.
- A decision about where and how to fix a particular deliverable. Make an insight of the fact that made the fix necessary, and of the policy for how deliverables are made.
- Agreement, impressions, wishes, and the running of the meeting.
- What readers already know or what is generally known.
- Matters that cannot be raised and would remain a list of details.

## Writing an insight

An insight consists of one sentence, plus its kind, background, notes, certainty and source. Readers should understand the insight from the sentence alone when they skim, and go on to the rest when they need to. Making the sentence a heading with the rest under it is one way.

### The insight sentence

- Make the subject what the insight is about (a business, an object, data, a rule or a mechanism), not the speaker or writer. A reported-speech ending or a quote only tells readers who said it; write who said it in the source.
- Make it understandable without the context of the text: fill in demonstratives and omissions, replace names used only in that setting with words readers know, and correct misrecognized words in a transcript that the surrounding text settles.
- Raise it until it states a property, cause, premise or rule that also holds in other situations involving the same object, but keep the concrete facts (what, who, with what, when). If you raise it too far, readers cannot apply it to their own situation.
- If it does not fit in one sentence, check whether two insights are mixed, and split them, also where certainty differs. Move conditions and exceptions to the notes.

### Background, notes, certainty and source

- Background: the question or situation the insight came from, only as much as readers need. Do not reproduce the flow of the conversation.
- Notes: the range in which the insight holds and its exceptions, how it affects the reader's decisions, and any other insight it presupposes.
- Certainty: kept separate from the kind, so a confirmed fact or a claim can also be hearsay or an inference. State whether the insight was confirmed, is one side's claim, is hearsay (a judgment or remark of someone not present, passed on by the speaker or writer), or is an inference (something the agent inferred from the text). Add any reservation the speaker or writer attached. Hearsay, inference and reservations cannot be read from the kind, so write them for every insight they apply to. For an inference, add what it was inferred from.
- Source: the speaker or writer (and, for hearsay, the original person who judged), and a position in the text that lets readers go back to the remark. Use the text's own cues for position (clock time, elapsed time, headings, pages, lines); if it has none, quote a short phrase. If there are several texts, say which one.

## Structuring the document

- At the top, let readers see what setting and what text the insights come from: its name and date, and how the body refers to people if that needs explaining.
- Divide the body into sections by subject, not by the flow of the text. Make each heading say what its section contains. If an insight presupposes another, let readers read from the premise onward.
- The number of insights follows from the content. A text that mostly reports status yields few; do not add non-insights to reach a count.

## How to proceed

Read the whole original text before writing any insight sentence, because later remarks can change the meaning of earlier ones or withdraw a claim.

1. Note candidate insights with position, speaker or writer, point and kind, in a form you can look up later. Keep the notes out of the document.
2. Merge candidates that say the same thing, and split a remark that contains several points. For a withdrawn claim, take what stands at the end of the text. Drop non-insights.
3. Make sections by subject, and write each insight with its kind, background, notes, certainty and source.
4. Reread as a reader who does not know the text: each sentence stands alone, no state or plan has crept in, and each kind and certainty matches the table in "Kinds of original text".

## Finishing

If the `documents.md` of the document language's pack has a table of kinds of text, choose the kind of text from it. Language packs are in `skills/writing-rules/lang/<code>/`, and the section for this skill in the `skills.md` of that pack may add points. For finishing, follow the "When you finish writing" section of `writing-documents.md`. If the caller says it will do the finishing, leave it to the caller.

In the reply that presents the document, state where it is saved, the number of insights by kind, how you told the kind of original text, which insights are inferences, and any place where a misrecognized word could not be corrected and the meaning stayed unclear.
