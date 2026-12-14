---
name: explain-clearly
description: Use when the user says they do not understand your last reply, or a word or explanation in it. This covers requests like "Explain it more clearly", "So what does that mean?", "Shorter please", "What do you mean?", "In other words?", "Explain it simply", "Explain it so a child could understand", "What is X?" about a term that appeared in your reply, and "What is the difference between X and Y?" about things your reply listed. Also use it when the user says the same thing in another language. Restate in words that someone who has not followed the session understands, and choose from the user's wording whether to shorten or to add background. When the whole of a reply laying out several items was unclear, restate it as a page. Answer a general question unrelated to your reply directly, without this skill. For questions about how the session is going, use session-status. To make a document or page clearer, use review-for-readers.
---

# Purpose

Restate what the user did not understand in words the user understands. Keep the content. Change how you say it.

## Choose between a reply and a page

When the whole of a reply laying out several items, steps, states or comparisons was unclear, restate it as a page with the `compose-page` skill, or update the page that already carries it; for a status report, use `session-status`. Show the page where `compose-page` says, and give the link in the reply when the page is published at one. Restate in the reply instead when you can neither draw a page in the conversation nor publish one at a link, when the user asked for a shorter answer or for the answer in the chat, when only a word, one connection or one conclusion was unclear, or when another agent or an automated mechanism asked.

## Identify what was unclear

Decide what the user got stuck on.

- **A word** ("What is X?"): often a name you kept using during the work, or a term from tool output.
- **A connection** ("What do you mean?"): each sentence is readable, but the user cannot follow what is the reason for what, or what is compared with what.
- **A conclusion** ("So what does that mean?"): the user does not know what it means for them or what they should decide.
- **A difference** ("What is the difference between X and Y?"): the user does not know where listed items differ, or what changes depending on the choice.
- **The whole reply** ("Explain it more clearly"): the cause is none of the above. Read your last reply from the start as someone who has not followed the session, and list every place where they would get stuck.

If the user's words do not tell you which applies, look in your last reply for words the user has not used and words whose referent is not stated in the sentence that contains them. Start the restatement from those words.

## Choose the length of the explanation

| What the user said | Direction |
|---|---|
| "So what?", "Shorter", "In a word" | Shorten. State the conclusion in one to three sentences and keep only the conditions that matter |
| "What do you mean?", "Explain it so a child could understand", "Simply" | Add background. Before the conclusion, put the short background needed to read it |
| "In other words?", "Explain it more clearly" | Keep the length about the same. Change the words and how the sentences are built |
| "What is X?" | Give the meaning in one or two sentences, and add what it refers to in the current discussion |
| "What is the difference between X and Y?" | List only the points that differ, including what happens depending on the choice |

When no row matches, use the closest.

## How to restate

- State the conclusion first.
- Replace names, abbreviations and terms from files that came up during the work with words the user used or generally understood words. Keep exact proper names, such as file names and command names, and add what each is for.
- Do not add causes or connections the original did not have. Do not join two separately decided things with a connective that implies a reason; if you do not know how they connect, write them in separate sentences.
- Use at most one analogy, and state which part of it corresponds to which part of the subject.
- Keep the conditions, exceptions and degree of certainty (inferred or verified) from your last reply. If you drop any, including when you shorten, tell the user which.
- Start with the restatement itself, not with an explanation of what was unclear or an apology.

Follow rule `writing-to-user.md` ("Write replies that someone who has not followed the session can understand") in the `writing-rules` skill.

## Check before sending

- Read the restated text from the start as someone who has not read your last reply. Fix any part you had to go back and reread.
- Polish it following rule `polishing.md` ("Polish what you wrote before handing it over") in the `writing-rules` skill. If you are unsure about the register, read the `reply.md` of the language pack for the reply's language, in `skills/writing-rules/lang/<code>/`.
