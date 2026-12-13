# Rewriting a skill and checking the rewrite

A rewrite goes in this order: cut and keep, compare the result with the previous version, have readers without the history read it, then recheck checkpoints 15 and 17 and run the checks the repository provides for skills. A new skill has no previous version, so the comparison and the triage of reader findings apply only when an existing skill is rewritten.

## What to cut and what to keep

Apply the fixes of checkpoints 3, 4, 8, 10 and 16; what may be deleted outright is limited by "Preserving the rules" in SKILL.md. When the request is to shorten, apply these fixes to every sentence: an editor who keeps whatever looks useful cuts almost nothing.

Keep the constraints in the record of agreed constraints (see the purpose section of SKILL.md), the facts the agent cannot know (checkpoints 3 and 9), and the names referred to from elsewhere (checkpoint 15, "Handling terms" in SKILL.md). Also keep the following.

- A rule that comes from a known pitfall or a decision. Where the repository keeps a history, the evidence is the change that first introduced the rule, in whatever wording: it names an observed failure or a user's correction. A change that only split, moved, translated or released the text is no evidence either way.
- Text that a tool writes or fills. Change it in the template or script that produces it, or leave it.
- The conditions and exceptions attached to a rule you keep. They are part of the rule, and a cut easily keeps the main sentence and drops them.

## Comparing with the previous version

Give both versions to an agent other than the editor, and have it list the rules, conditions and exceptions that are in the previous version and nowhere in the new one, checking the destinations of moved text. The editor rereads the new version with the previous one in mind and does not see what is missing. If you cannot start another agent, do the comparison yourself and say so in your report. For each listed item, restore it or justify its deletion by the criteria in "Preserving the rules" in SKILL.md.

## Readers without the history

Readers without the history read the rewritten skill in finishing step 2 of rule `writing-documents.md` in the `writing-rules` skill, with the `review-for-readers` skill; do not add a separate reading. Hand the reader the rewritten files, not the previous version or the reasons for the rewrite, and describe the reader as an agent that loads the skill without the context in which it was written.

When the rewrite has a stated scope, such as shortening, compare each finding with the previous version. Fix with the smallest edit what the rewrite caused (a sentence cut short, a word whose referent was removed, a lost condition, a contradiction), without putting back a reason the rewrite removed. A finding that was already in the previous version is outside the rewrite; return the count of such findings to the caller, unless the request asks for them to be fixed. Without a stated scope, handle the findings as `review-for-readers` says.

## Delegating several skills

- Apply checkpoints 6 and 7 to your own delegation. Hand over shared items (listed under checkpoint 7), including the criteria for what to cut and keep, once. Do not hand over what the reviewer should find independently, such as the cuts you expect.
- If you delegate rewriting, split the files each agent is responsible for, because writes to the same file would collide.
- Choose the number, kind, and model of reviewers by the criteria in checkpoint 6.
