---
name: clarify-ui
description: Make the user interface of a product (an app, a web tool, a command) easy to understand through the text it shows - labels, buttons, column names, states, messages, errors, confirmations, settings and help - by using the terms and forms people know from other products. Use when asked to make a UI, its labels or its system messages clearer or more natural, when told that a label or a message is odd, unclear or not a usual UI term, and when adding, writing or translating UI text, without being asked. For a page that people read as a document, use compose-page or clarify-page. For prose about a product, such as a README, use review-for-readers. Also applies when the user says the same thing in another language.
---

# Purpose of the skill

People read a label or a message while doing something else, one string at a time, and understand it the way they have learned to from other products. A word or a form that only this product uses makes them stop and guess. This skill makes every string say what users expect it to say, so that they know what a control does, what state things are in, and what to do next.

It covers all the text a product shows its users, wherever that text is kept: language files, code, data the screen reads, and messages an agent or a server writes for the screen. Change the layout only when wording cannot make a screen clear. Keep the keys, placeholders and identifiers that the code reads.

## Conditions for the text

- **Customary terms and forms.** Each string uses the term that the platform and widely used products show for the same thing, in the form they give that kind of element. The authority is the platform's writing guide and those products, not whether the string sounds right to you. A string translated from another language has to meet this in its own language.
- **One term for one thing.** Each thing the user handles has one term, and each term names one thing, on every screen. Names that identify the product or a feature it is known by are proper nouns and stay as they are in every language.
- **The user's side.** A string says what the user can do, what happened or will happen for them, and what they can do about it. What the product is made of and how it works inside, such as which component or model does the work, stays out, unless the user has to choose it.
- **Clear on its own.** A string names what it acts on or reports, unless the element around it already shows that. An explanation says what the label does not; when there is nothing more to say, leave it out.

## How to work

- When asked to make a UI clearer, collect all its strings before changing any, because an odd label is rarely the only one of its kind. When adding or changing a string in other work, look at the strings about the same thing and at those of the same kind of element, and match them.
- See the strings where they appear. Where you cannot, take the element and the meaning from the code that uses the string, and tell the user which strings you had to guess.
- For a whole UI, settle the terms first, as a table of the things the user handles and the term for each in every language the product ships. Look for one word used for several things and several words for one thing. Then rewrite the strings by it.
- When the user points out one string, find what is wrong with it and fix every string with the same fault, on every screen and in every language.
- For each language, follow the section for this skill in the `skills.md` of its language pack (in the `lang/` folder of the `writing-rules` skill), if it has one, and check the strings with the `check-terms` skill. The rules for the prose of documents do not apply to strings.

## When it is done

The work is done when no string that the request covers breaks the conditions, and the product as the user opens it shows the new text. Check the displayed text and not only the files you changed, because a product can read a copy of the strings, a cache or stored data, and then goes on showing the old ones. Where the product cannot be opened, finish with the files and say that the display is unchecked. A change of text calls for no check beyond the display.

In the reply, give the terms you settled and the strings whose meaning changed.
