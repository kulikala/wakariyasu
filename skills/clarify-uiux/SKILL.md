---
name: clarify-uiux
description: Build or improve the UI/UX of an app so that its users can use it without getting lost, because its screens, controls, operations and responses are ones they already know how to use. Use without being asked when you build a new app or a web tool, and use when asked to improve the UI/UX or the usability of one, or told that a screen is confusing, that an operation takes too many steps, or that users get lost or do not know whether something worked. Not for a change of the color theme or the brand. For the wording alone, and for text added in other work, use clarify-ui-text. For a page that people read as a document, use compose-page or clarify-page. Also applies when the user says the same thing in another language.
---

# Purpose of the skill

Good UI/UX is the UI/UX that its users have already learned. People use without getting lost what they already know how to use. This skill makes an app, new or existing, out of what its users know, so that on every screen they can tell what they can do, what state things are in, what their last action did and what to do next.

It covers what is on each screen and how it is arranged, the flow of an operation from screen to screen, and how the app responds to an action, including when the action fails. The wording follows the `clarify-ui-text` skill. The color theme, the typefaces and the brand of the app are not part of this skill, except that a color used for a meaning, such as an error, is the one that users have learned for that meaning.

## Conditions for the app

- **Everything works the way its users have learned.** For each purpose, the screen, the controls, the flow and the response are the ones that the platform and widely used apps have for that purpose, and they behave as they do there. A familiar look with another behavior misleads the users.
- **The measure is what these users have learned.** The authority is the platform's design guide, the apps they use for the same kind of work and, in an existing app, the rest of that app, not whether the design seems natural to you.
- **An operation asks only for what its users expect.** Its steps and inputs are the ones that the result they came for needs.
- **A way of operating that they have to learn is the last resort.** It is used only where nothing they know serves the purpose, and it is made of parts they know.

## Constraints

- **In an app that already has users, the person who asked for the work chooses the design**, because its users have learned the app as it is. That person sees the proposed screens and chooses before a change to the arrangement of a screen or to the flow goes into the app, and until then the work stops at the proposal. Wording, and feedback that was missing and can be added without rearranging the screen, need no choice. An app that has no users yet needs none either, unless that person asked to choose.
- **Trying an operation changes nothing real.** Go through it only where no real data, people or payments are affected. Where that is not possible, the trial ends before the step that would affect them, and the report says so.
- The app's own design system and components come before the conditions above. In an existing app, what it can do, its data and its permissions stay as they are.
- In an existing app, the request sets which operations are improved. The same fault in another operation is reported; a fault in the wording is fixed wherever it occurs, as `clarify-ui-text` says.

## When it is done

The work is done when someone who has never used the app, but knows what its users know, can carry out each operation that the work built or changed, in the running app, from start to end without guessing. What shows it is a separate agent in the role of such a user, told what that user wants to get done but not how: what it did, and where it stopped or guessed. Operations that the work did not touch are not gone through.

When fixing and trying again no longer brings improvement, or the effort allowed for the work is spent, stop. Where the app cannot be run, the work ends with the files.

To the person who asked for the work, report what users can now do without guessing, where they still have to guess, which proposals are waiting for a choice, and whether the operations were gone through in the running app.
