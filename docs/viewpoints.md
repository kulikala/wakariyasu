# Viewpoints of the skills

Agents already have most of the knowledge the skills draw on, but at work they look at something else, and the result is not what the user expected. For one kind of work, a skill gives the agent two things:

- **Viewpoint**: what to look at.
- **Axis**: the direction in which to improve, from what the agent considers good without the skill to what the user expects.

Before writing a skill, settle its row in the table below with the plugin's author, who decides the rows. Write the contract from the row: the goal and the completion condition state the end of the axis, not its start, and the constraints hold what the agent would miss without the viewpoint. When a skill disagrees with its row, change the skill. A review of a skill against its row looks for two faults:

- **Drift**: what the skill says, or what it says first or at most length, leads the agent away from the viewpoint or the axis.
- **Excess**: the skill states what an agent with the viewpoint and the axis would do anyway. An instruction stays when it has one of the reasons in "What a rewrite removes and keeps" of the `clarify-skill` skill.

| Skill | What the agent does without the skill | Viewpoint | Axis |
|---|---|---|---|
| `writing-rules` | Writes what it did and found, in the words of its work | What the content means to someone who did not follow the work | From a report of the work to what is different for the reader and what they decide next |
| `check-terms` | Does not notice that a word is coined or translated literally, because it understands the word itself | Whether writers of the language use the word in that sense | From understandable to actually in use |
| `remove-meta-narrative` | Looks for set phrases in which a document mentions itself | Who acts in each sentence, and whom it addresses | From the document and the work behind it to what the document is about |
| `review-for-readers` | Rereads with the history in mind and finds the text clear | What someone who has only the document takes as its conclusion, and what they do next | From clear to the writer to a reader who concludes and acts as intended |
| `explain-clearly` | Adds explanation, or makes the whole shorter | Where in the reply the user stopped understanding | From changing the length to removing the cause |
| `clarify-material` | Checks that the information is there, and stops after a round or two | The story the audience builds in their heads from the material, and the action they picture | From information delivered to an audience that thinks about it and sees what to do |
| `compose-page` | Writes each page from nothing, with its own code and parts | The architecture a page is built on: the template, libraries and parts in the skill's references | From a page that merely displays to one on that architecture, where people can also choose, answer and copy |
| `clarify-page` | Adds decoration, or marks everything alike | Where a reader of the finished page gets lost, in its structure and in what it shows as a figure, a color or a mark | From content that is all there to a structure and differences between items that show at a glance |
| `clarify-ui-text` | Describes what the control does, in words that sound natural to it | Whether users already know the wording from other apps | From sounding natural to being established |
| `clarify-uiux` | Tidies the look and shortens the main operation | Whether users can start with what the platform and other apps have already taught them, and where each action belongs | From few steps to little to learn anew, with each action where its frequency and the seriousness of its effects put it |
| `session-status` | Lists its work, and searches for decisions to ask for | What the user is aiming for, and where that stands now | From a list of work to how far the goal is and the decision that moves it on |
| `summarize-session` | Records what happened, in order | That the document is read outside the session, and later | From what happened to what still holds for that reader |
| `extract-insights` | Summarizes the remarks by topic | The property, cause or premise that a remark rests on | From what was said to an understanding that serves decisions in other situations |
| `clarify-skill` | Adds steps, examples and prohibitions so that nothing is left out | How far an instruction narrows the agent's own judgment | From specific and complete to an agent that decides from the purpose |

`show-changes` has no row: it is a tool that shows a change on a page.
