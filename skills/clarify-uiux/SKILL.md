---
name: clarify-uiux
description: Build or improve the UI/UX of an app so that its users can use it without getting lost, because its screens, controls, operations and responses are ones they already know how to use. Use without being asked when you build a new app or a web tool, and use when asked to improve the UI/UX or the usability of one, or told that a screen is confusing, that an operation takes too many steps, or that users get lost or do not know whether something worked. Not for a change of the color theme or the brand. For the wording alone, and for text added in other work, use clarify-ui-text. For a page that people read as a document, use compose-page or clarify-page. Also applies when the user says the same thing in another language.
---

# Purpose of the skill

When users have already been taught a UI/UX, they can start using it at once, with nothing feeling strange. This skill gives an app, new or existing, screens and operations of that kind, so that on every screen they can tell what they can do, what state things are in, what their last action did and what to do next. Being taught a UI/UX does not make it a clear one: people trained on a hard-to-use app for their work can stop noticing that it is hard to use, so their being used to something is not by itself a reason to keep it.

It covers what is on each screen and how it is arranged, the flow of an operation from screen to screen, and how the app responds to an action, including when the action fails. The wording follows the `clarify-ui-text` skill. The color theme, the typefaces and the brand of the app are not part of this skill, except that text is legible on its background, and that a color used for a meaning, such as an error, is the one that users have learned for that meaning.

## Conditions for the app

- **Users can start at once.** For each purpose, the screen, the controls, the flow and the response are ones they know from the platform and widely used apps, wherever such ones serve the purpose, and behave as they do there. A familiar look with another behavior misleads the users.
- **An operation asks only for what its result needs.** Users are not made to see, decide or enter anything that does not serve what they came to do.
- **Actions used often and actions with serious effects are in separate places.** The ones used often are where users reach them first. The ones whose effects are hard to undo or reach other people are apart from them, so that users do not take one for the other.
- **Users can tell when something went wrong, and can go back.** The result of an action shows on the screen, and so does its failure. After a mistake users can return to where they were; where they cannot, the app tells them before they act.

## What is measured

How long people take and how satisfied they are cannot be measured without people, and people who are used to an app no longer notice what is hard in it. The measures are therefore what can be counted or seen in the app itself, for each screen that the work builds or changes:

| Measure | What it shows |
|---|---|
| The operations on the screen that someone new to the app has to learn, because the platform and widely used apps do not have them | How far users are from starting at once |
| The user scenarios that the screen serves, counted apart when users come to them at different times | How much of the screen users do not need at the moment they are using it |
| The blocks into which the operations are separated by meaning | Whether operations that belong together stand together, and apart from the others |
| The steps and the inputs of each operation, from start to end | What the operation asks of its users |
| Where the actions used often are, and where the ones with serious effects are | Whether users can take one for the other |
| What the screen shows after an action, a failure and a mistake | Whether users can tell what happened and go back |
| The legibility of the text, the size of the controls and the time until the app responds | Whether users can read, press and go on |

A count has no fixed limit: it shows where the screen asks too much, and whether a change made it better. In an existing app, take the same measures before and after the change. A change that leaves users with more to learn, or with more steps or inputs for the same result, needs a reason that serves those users.

## Constraints

- **In an app that already has users, the person who asked for the work chooses the design**, because its users have learned the app as it is. That person sees the proposed screens and chooses before a change to the arrangement of a screen, to the flow or to how a control behaves goes into the app. Until then that change stops at the proposal, which gives the measures that can be taken on the proposed screens and what the present users would have to learn again. Wording, and feedback that was missing and can be added without rearranging the screen, need no choice. An app that has no users yet needs none either, unless that person asked to choose.
- **Trying an operation changes nothing real.** Go through it only where no real data, people or payments are affected. Where that is not possible, the trial ends before the step that would affect them, and the report says so.
- The screens are built from the app's own design system and components, where it has them. In an existing app, what it can do, its data and its permissions stay as they are.
- In an existing app, the request sets which operations are improved. A fault found in another operation is reported; a fault in the wording is fixed wherever it occurs, as `clarify-ui-text` says.

## When it is done

The work is done when the conditions for the app hold on each screen that the work built or changed, judged with the measures, and someone who has never used the app, and has had no explanation of it, can carry out each operation that the work built or changed, in the running app, from start to end without guessing. This is shown by a separate agent in the role of such a user, told what that user wants to get done but not how: what it did, and where it stopped or guessed. An agent knows more apps than most people do, so a place where it stopped or guessed is a fault, while its success does not prove that people will succeed. An operation whose change waits for a choice is gone through once the change is in the app. Operations that the work did not touch are not gone through.

When fixing and trying again no longer brings improvement, or the effort allowed for the work is spent, stop. Where the app cannot be run, the work ends without the trial, and the report says so.

To the person who asked for the work, report what users can now do without guessing, where they still have to guess, what the measures show, before and after in an existing app, which proposals are waiting for a choice, and whether the operations were gone through in the running app, by an agent or by people.
