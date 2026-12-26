---
name: clarify-ui-text
description: Make the text an app shows its users (labels, buttons, column names, states, messages, errors, confirmations, settings and help) easy to understand, by using the terms and forms they already know from other apps. An app here includes a web tool and a command. Use without being asked when you build an app and when you add, write or translate UI text, and use when asked to make UI labels or system messages clearer or more natural, or told that a label or a message is odd, unclear or not a usual UI term. For the screens, the operations and the responses of an app, use clarify-uiux. For a page that people read as a document, use compose-page or clarify-page. For prose about an app, such as a README, use review-for-readers. Also applies when the user says the same thing in another language.
---

# Purpose of the skill

Users understand the text of an app by the terms and forms they have already learned from other apps. This skill makes every string an app shows use those, so that its users know what a control does, what state things are in, and what to do next, without guessing.

It covers all the text an app shows its users, wherever that text is kept: language files, code, data the screen reads, and the instructions by which an agent or a server writes messages for the screen.

## Conditions for the text

- **Customary terms and forms.** Each string uses the term that the platform and widely used apps show for the same thing, in the form they use for that kind of element. The authority is the platform's writing guide and those apps, not whether the string sounds right to you. A string translated from another language has to meet this in its own language.
- **One term for one thing.** Each thing the users handle has one term, and each term names one thing, on every screen. Names that identify the app or a feature it is known by are proper nouns and stay as they are in every language.
- **The users' side.** A string says what the users can do, what happened or will happen for them, and what they can do about it. What the app is made of and how it works inside, such as which component or model does the work, stays out, unless they need it to choose or to act.
- **The object is named.** A button says what it acts on, and a message says what it is about. Where the screen around the string already shows that, the string does not repeat it.
- **A description adds to its label.** The text beside a label says something that the label does not. Where there is nothing to add, there is no such text.

## Constraints

- An odd string is rarely the only one of its kind. A request to make the text of a UI clearer covers all its strings, and a string or a screen that the request names stands for every string with the same fault, on every screen and in every language. A string added or changed in other work matches the strings about the same thing and those of the same kind of element.
- **A change of text is on the screen at once.** Someone who points out a string wants to see the new one on the screen right away. Change only the strings, do only what the app needs to show them, and run no checks of the rest of the app. Where the person or the project asks for a build or tests at every change of the source, do those too.
- The layout and the flow stay as they are. Where wording cannot make a screen clear, report it.
- Each language follows the section for this skill in the `skills.md` of its language pack (in the `lang/` folder of the `writing-rules` skill), if it has one, and the phrase lists of the `check-terms` skill. The rules for the prose of documents do not apply to strings.

## When it is done

The work is done when no string that the request covers breaks the conditions, and the app is seen to show the new text. A string that someone pointed out is seen on its own screen; for the others, one screen for each place where the text is kept is enough. The changed files alone do not show it, because an app can read a copy of the strings, a cache or stored data, and go on showing the old ones. Where the app cannot be opened, the work ends with the files.

To the person who asked for the work, report the terms you settled, the strings whose meaning changed, and whether you saw the new text on the screen.
