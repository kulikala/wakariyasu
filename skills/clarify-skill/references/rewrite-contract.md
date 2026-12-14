# What a rewrite of a skill guarantees

The caller uses a rewritten skill in place of the previous version without rereading that version. The rewrite is ready to return when every condition under "What holds" is met and the evidence under "Evidence to return" shows how each was checked. How you meet and check them is yours to choose. A new skill has no previous version, so for it only the conditions that do not refer to a previous version apply.

## What holds

- The skill's contract is unchanged, except where the request changes it: the goal, every constraint together with its conditions and exceptions, and the completion condition direct the same behavior as before. The constraints in the record of constraints agreed with the user (`references/agreed-constraints.md` of the `writing-rules` skill), and each rule that came from an observed failure or a person's correction, are among them.
- Nothing leaves unannounced. Each rule moved is listed with its destination, and each deletion with the criterion in "Preserving the rules" in SKILL.md that it meets.
- A part of the contract the previous version lacked is asked of the caller, not written by the rewrite.
- Under a request limited in scope, such as shortening, a fault that was already in the previous version is counted, not fixed; without such a limit, it is fixed.
- An agent that loads the new version without the history or the previous version can act on it: no sentence is cut short, no word points to something removed, and no two sentences contradict. Where the rewrite caused such a fault, the fix does not put back a sentence of reasoning that the rewrite removed as needless.
- Text that a tool writes or fills is unchanged, or changed in the template or script that produces it.
- The skill loads, its reference links connect (checkpoints 15 and 17), and the checks the repository provides for skills pass.

## What is known to go wrong

- A cut keeps the main sentence and drops the condition or exception attached to it.
- Whoever made the rewrite reads the new version with the previous one in mind, and sees neither what is missing nor what the text no longer says. A check made without that memory is stronger evidence.
- An editor who keeps every sentence it is unsure about removes almost nothing. The test is whether behavior would change without the sentence (checkpoint 4).
- Where the repository keeps a history, the change that first introduced a rule, in whatever wording, shows whether it came from a failure or a correction. A change that only split, moved, translated or released the text shows nothing either way.
- A reader without the history also raises faults that were there before the rewrite. Only the previous version tells the two apart.
- When several agents rewrite, checkpoints 6 and 7 apply to your own delegation: the cuts you expect are withheld, and two agents writing the same file overwrite each other.

## Evidence to return

- Each rule moved, with its destination, and each rule, condition or exception deleted, with its criterion.
- For each item under "What holds", how it was checked, whether the check was independent of whoever made the rewrite, and what was not checked.
- The count of faults that predate the rewrite and were left.
