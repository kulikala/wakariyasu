---
name: clarify-uiux
description: Build or improve the UI/UX of an app so that its users can use it without getting lost, because its screens, controls, operations and responses are ones they already know how to use. Use without being asked when you build a new app or a web tool, and use when asked to improve the UI/UX or the usability of one, or told that a screen is confusing or cluttered, that an operation takes too many steps, or that users get lost or do not know whether something worked. Not for a change of the color theme or the brand. For the wording alone, and for text added in other work, use clarify-ui-text. For a page that people read as a document, use compose-page or clarify-page. Also applies when the user says the same thing in another language.
---

# Purpose of the skill

When users have already been taught a UI/UX, they can start using it at once, with nothing feeling strange. This skill gives an app, new or existing, screens and operations of that kind, so that on every screen they can tell what they can do, what state things are in, what their last action did and what to do next. That users are used to something is not by itself a reason to keep it, because people can also be trained on what is hard to use.

It covers what is on each screen and how it is arranged, the flow of an operation from screen to screen, and how the app responds to an action, including when the action fails. The wording follows the `clarify-ui-text` skill. The color theme, the typefaces and the brand of the app are not part of this skill, except that text is legible on its background, and that a color used for a meaning, such as an error, is the one that users have learned for that meaning.

## Conditions for the app

- **Users can start at once.** For each purpose, the screen, the controls, the flow and the response are ones they know from the platform and widely used apps, wherever such ones serve the purpose, and behave as they do there.
- **What users came for leads the screen.** On each screen, what users decide on or act on there meets the eye first and has the largest share of the room, and among items of one kind the ones that need attention stand out. Anything else on the screen, decoration included, takes attention and room from that, however helpful it is by itself, and is there only when users need it to decide, to act or to tell what state things are in.
- **An operation asks only for what its result needs.** Users are not made to decide or enter anything that does not serve what they came to do.
- **Each action is in the place that suits it.** An action used often is where users can take it at once, in few steps. An action with serious effects is where users need several steps to reach it, such as in a three-dot menu or deep in a detail screen. An action that is both is where widely used apps have it.
- **Users can tell when something went wrong, and can go back.** The result of an action shows on the screen, and so does its failure. After a mistake users can return to where they were; where they cannot, the app tells them before they act.
- **The layout holds at every width the app can be shown at, down to 320 px.** Nothing is cut off or overlaps, the screen as a whole does not scroll sideways, and users can do the same operations at each width. A block wider than the screen, such as a table or a list of tabs, scrolls sideways within itself.

## What is measured

For each screen that the work builds or changes, measure what can be counted or seen in the app itself:

| Measure | What it shows |
|---|---|
| The operations on the screen that someone new to the app has to learn, because the platform and widely used apps do not have them | How far users are from starting at once |
| The user scenarios that the screen serves, counted apart when users come to them at different times | How much of the screen users do not need at the moment they are using it |
| What the eye meets first, how much of the screen it has, and what is shown that users do not need there | Whether what users came for leads the screen |
| The blocks into which the operations are separated by meaning | Whether operations that belong together stand together, and apart from the others |
| The steps and the inputs of each operation, from start to end | What the operation asks of its users |
| The steps it takes to reach the actions used often, and the ones with serious effects | Whether each is in the place that suits it |
| What the screen shows after an action, a failure and a mistake | Whether users can tell what happened and go back |
| The legibility of the text, the size of the controls and the time until the app responds | Whether users can read, press and go on |
| What is cut off, overlaps or makes the whole screen scroll sideways at each width, down to 320 px | Whether users can use the screen on a small display |

No count has a fixed limit. In an existing app, take the same measures before and after the change. A change that leaves users with more to learn, or with more steps or inputs for the same result, needs a reason that serves those users. More steps to reach an action with serious effects need no such reason.

## Constraints

- **In an app that already has users, the person who asked for the work chooses the design**, because its users have learned the app as it is. That person sees the proposed screens and chooses before a change to the arrangement of a screen, to the flow or to how a control behaves goes into the app. Until then that change stops at the proposal, which gives the measures that can be taken on the proposed screens and what the present users would have to learn again. Wording, and feedback that was missing and can be added without rearranging the screen, need no choice. An app that has no users yet needs none either, unless that person asked to choose.
- **Trying an operation changes nothing real.** Go through it only where no real data, people or payments are affected. Where that is not possible, the trial ends before the step that would affect them, and the report says so.
- The screens are built from the app's own design system and components, where it has them. In an existing app, what it can do, its data and its permissions stay as they are.
- In an existing app, the request sets which operations are improved. A fault found in another operation is reported; a fault in the wording is fixed wherever it occurs, as `clarify-ui-text` says.

## When it is done

The work is done when the conditions for the app hold on each screen that the work built or changed, judged with the measures, and someone who has never used the app, and has had no explanation of it, can carry out each operation that the work built or changed, in the running app, from start to end without guessing. This is shown by a separate agent in the role of such a user, told what that user wants to get done but not how: what it did, and where it stopped or guessed. A change that waits for a choice is done as a proposal, and its operation is gone through once the change is in the app.

When fixing and trying again no longer brings improvement, or the effort allowed for the work is spent, stop. Where the app cannot be run, the work ends without the trial, and the report says so.

To the person who asked for the work, report what users can now do without guessing, where they still have to guess, what the measures show, before and after in an existing app, which proposals are waiting for a choice, and whether the operations were gone through in the running app, by an agent or by people.
